import { describe, monitor, peer, send, signal } from "./pairing.js";

export function externalCamera({ onStream, onStop, onFlip, onShutter }) {
  const trigger = document.getElementById("external");
  const dialog = document.createElement("dialog");
  dialog.className = "pair-dialog";
  dialog.setAttribute("aria-labelledby", "pair-title");
  dialog.innerHTML = `
  <div class="dialog-head"><h2 id="pair-title">Use a phone camera</h2>
    <button class="round" aria-label="Close pairing">×</button></div>
  <div class="pair-content">
    <p>Scan with your phone’s camera, then tap <strong>Connect camera</strong>. Keep both screens open.</p>
    <img alt="Pairing QR code" hidden>
    <strong role="status"></strong>
    <div class="pair-actions"><button class="key smallkey" id="copyPair" hidden>Copy link</button>
    <button class="key smallkey" id="newPair" hidden>New code</button></div>
    <small>One phone per code. Use the same Wi-Fi for the best connection.</small>
  </div>`;
  document.body.append(dialog);
  const qr = dialog.querySelector("img"),
    status = dialog.querySelector('[role="status"]'),
    copy = dialog.querySelector("#copyPair"),
    retry = dialog.querySelector("#newPair");
  let current = null;
  function close() {
    const session = current;
    current = null;
    if (session) {
      clearTimeout(session.deadline);
      clearInterval(session.clock);
      send(session.channel, "stop");
      session.pc.close();
      if (session.receiver) signal("close", session.receiver).catch(() => {});
    }
    trigger.classList.remove("paired");
    trigger.textContent = "External camera";
    qr.hidden = copy.hidden = retry.hidden = true;
    qr.removeAttribute("src");
    dialog.close();
  }
  function fail(session, message) {
    if (current !== session) return;
    const live = session.live;
    close();
    if (live) {
      onStop();
      return;
    }
    status.textContent = message;
    retry.hidden = false;
    dialog.showModal();
  }
  async function begin() {
    close();
    dialog.showModal();
    status.textContent = "Preparing a private code…";
    if (!window.RTCPeerConnection) {
      status.textContent = "Try a browser that supports live video calls.";
      return;
    }
    const pc = peer(),
      channel = pc.createDataChannel("camera");
    const session = { pc, channel, live: false };
    current = session;
    const lost = () =>
      fail(session, "Phone disconnected. Scan a new code to try again.");
    monitor(pc, channel, lost);
    pc.addTransceiver("video", { direction: "recvonly" });
    pc.ontrack = (event) => {
      session.stream = new MediaStream([event.track]);
      event.track.onended = lost;
    };
    channel.onmessage = ({ data }) => {
      if (current !== session) return;
      if (data === "stop") lost();
      if (data === "front" || data === "rear") onFlip(data === "front");
      if (data === "shutter" && session.live) onShutter();
    };
    channel.onopen = async () => {
      if (current !== session) return;
      try {
        clearTimeout(session.deadline);
        session.live = true;
        dialog.close();
        trigger.textContent = "Disconnect phone";
        trigger.classList.add("paired");
        await onStream(session.stream);
        if (current === session) send(channel, "ready");
      } catch {
        lost();
      }
    };
    try {
      const offer = await describe(pc);
      if (current !== session) return;
      const data = await signal("create", null, offer);
      if (current !== session) {
        signal("close", data.receiver).catch(() => {});
        return;
      }
      session.receiver = data.receiver;
      qr.src = data.qr;
      qr.hidden = copy.hidden = false;
      copy.textContent = "Copy link";
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(data.link);
          copy.textContent = "Copied!";
        } catch {
          prompt("Copy this phone link", data.link);
        }
      };
      const expires = Date.now() + 180000;
      const update = () => {
        const seconds = Math.ceil((expires - Date.now()) / 1000);
        if (seconds <= 0) {
          fail(session, "Code expired. Generate a new one.");
          return;
        }
        status.textContent =
          "Expires in " +
          Math.floor(seconds / 60) +
          ":" +
          String(seconds % 60).padStart(2, "0");
      };
      update();
      session.clock = setInterval(update, 1000);
      while (current === session) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        if (current !== session) return;
        const { answer } = await signal("wait", session.receiver);
        if (current !== session) return;
        if (!answer) continue;
        clearInterval(session.clock);
        qr.hidden = copy.hidden = true;
        status.textContent = "Connecting to phone…";
        session.deadline = setTimeout(
          () =>
            fail(
              session,
              "Connection failed. Join the same Wi-Fi, then scan a new code.",
            ),
          22000,
        );
        await pc.setRemoteDescription({ type: "answer", sdp: answer });
        signal("close", session.receiver).catch(() => {});
        session.receiver = null;
        break;
      }
    } catch (error) {
      fail(
        session,
        error.message.includes("code")
          ? error.message
          : "Couldn’t pair. Check your connection and try again.",
      );
    }
  }
  dialog.querySelector(".round").onclick = close;
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  retry.onclick = begin;
  trigger.onclick = () => {
    if (current?.live) {
      close();
      onStop();
    } else begin();
  };
  window.addEventListener("pagehide", close);
  return {
    close,
    get active() {
      return !!current?.live;
    },
    send: (message) => send(current?.channel, message),
  };
}
