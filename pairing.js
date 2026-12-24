export async function signal(action, key, sdp) {
  const res = await fetch("/api/pair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, key, sdp }),
    cache: "no-store",
    keepalive: action === "close",
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Pairing failed.");
  return result;
}
export function peer() {
  return new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });
}

// Exchange complete descriptions so a pair only needs two signaling messages.
export async function describe(pc) {
  await pc.setLocalDescription();
  if (pc.iceGatheringState !== "complete") {
    await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        pc.removeEventListener("icegatheringstatechange", check);
        resolve();
      };
      const check = () => {
        if (pc.iceGatheringState === "complete") finish();
      };
      const timer = setTimeout(finish, 3000);
      pc.addEventListener("icegatheringstatechange", check);
      check();
    });
  }
  return pc.localDescription.sdp;
}

export function monitor(pc, channel, ended) {
  let timeout;
  const check = () => {
    clearTimeout(timeout);
    if (pc.connectionState === "failed" || pc.iceConnectionState === "failed")
      ended();
    else if (
      pc.connectionState === "disconnected" ||
      pc.iceConnectionState === "disconnected"
    )
      timeout = setTimeout(ended, 6000);
  };
  pc.onconnectionstatechange = pc.oniceconnectionstatechange = check;
  channel.onclose = ended;
}
export function send(channel, message) {
  if (channel?.readyState === "open") channel.send(message);
}
