import { describe, monitor, peer, send, signal } from "./pairing.js";
import { cameraOptions, fitCamera } from "./camera-view.js";
import { countBeat, shutter } from "./effects.js";
const $ = (id) => document.getElementById(id);
const preview = $("preview"),
  state = $("state"),
  intro = state.textContent.trim();
let key;
fitCamera(preview);
let pc,
  channel,
  track,
  sender,
  deadline,
  session = 0,
  front = false;
function end(message, retry = false) {
  session++;
  clearTimeout(deadline);
  send(channel, "stop");
  pc?.close();
  track?.stop();
  pc = channel = sender = track = null;
  preview.srcObject = null;
  preview.hidden =
    $("disconnect").hidden =
    $("snap").hidden =
    $("flip").hidden =
      true;
  $("connect").hidden = !retry;
  $("connect").disabled = false;
  $("countdown").textContent = "";
  state.textContent = message;
}
async function camera(selfie, token) {
  const stream = await navigator.mediaDevices.getUserMedia(
    cameraOptions(selfie ? "user" : "environment"),
  );
  const next = stream.getVideoTracks()[0];
  if (token !== session) {
    next.stop();
    return;
  }
  track = next;
  track.onended = () => {
    if (track === next) end("Camera stopped. Scan a new code to reconnect.");
  };
  front = track.getSettings().facingMode
    ? track.getSettings().facingMode === "user"
    : selfie;
  preview.style.transform = front ? "scaleX(-1)" : "";
  preview.hidden = false;
  preview.srcObject = stream;
  await preview.play();
}
function controls(data) {
  if (data === "stop") {
    end("Disconnected. Scan a new code to use this phone again.");
    return;
  }
  if (data === "ready" || data === "retake") {
    send(channel, front ? "front" : "rear");
    $("flip").hidden = $("snap").hidden = false;
    $("flip").disabled = $("snap").disabled = false;
    $("snap").textContent = data === "retake" ? "Retake" : "Take photo";
    $("countdown").textContent = "";
    state.textContent =
      data === "retake"
        ? "Review your photo in the booth, or take another."
        : "Live · Keep this page open. Use either screen to take photos.";
  } else if (data === "busy") {
    $("snap").disabled = $("flip").disabled = true;
    state.textContent = "Taking photos…";
  } else if (data === "snap") {
    $("countdown").textContent = "";
    shutter(preview.parentElement);
  } else if (/^[0-5]$/.test(data))
    countBeat($("countdown"), data === "0" ? "" : data);
}
$("connect").onclick = async () => {
  const token = ++session;
  $("connect").disabled = true;
  $("disconnect").hidden = false;
  state.textContent = "Checking your code…";
  let used = false;
  try {
    const { offer } = await signal("offer", key);
    if (token !== session) return;
    state.textContent = "Allow camera access to start.";
    await camera(false, token);
    if (token !== session) return;
    state.textContent = "Connecting to Pocket Booth…";
    pc = peer();
    const connection = pc;
    const lost = () => {
      if (token === session)
        end("Connection lost. Scan a new code on the same Wi-Fi.");
    };
    deadline = setTimeout(lost, 30000);
    pc.ondatachannel = (event) => {
      if (token !== session) return;
      channel = event.channel;
      monitor(connection, channel, lost);
      channel.onmessage = (event) => {
        if (token !== session) return;
        if (event.data === "ready") clearTimeout(deadline);
        controls(event.data);
      };
    };
    await connection.setRemoteDescription({ type: "offer", sdp: offer });
    if (token !== session) return;
    sender = connection.addTrack(track, preview.srcObject);
    const answer = await describe(connection);
    if (token !== session) return;
    used = true;
    await signal("answer", key, answer);
    if (token === session) $("connect").hidden = true;
  } catch (error) {
    if (token !== session) return;
    const expired = error.message.includes("expired");
    const denied = error.name === "NotAllowedError";
    end(
      expired
        ? error.message
        : denied
          ? "Allow camera access in your browser and try again."
          : used
            ? "Pairing failed. Scan a new code."
            : "Couldn’t connect. Check your camera and network.",
      !used && !expired,
    );
  }
};
$("flip").onclick = async () => {
  const token = session;
  $("flip").disabled = $("snap").disabled = true;
  const old = front;
  track.stop();
  try {
    try {
      await camera(!old, token);
    } catch {
      if (token === session) await camera(old, token);
    }
    if (token !== session) return;
    await sender.replaceTrack(track);
    send(channel, front ? "front" : "rear");
    if (front === old) state.textContent = "Only one camera is available.";
    else
      state.textContent = front ? "Front camera · Live" : "Rear camera · Live";
  } catch {
    if (token === session)
      end("Camera switch failed. Scan a new code to reconnect.");
  } finally {
    $("flip").disabled = $("snap").disabled = false;
  }
};
$("snap").onclick = () => send(channel, "shutter");
$("disconnect").onclick = () =>
  end("Disconnected. Scan a new code to reconnect.");
// A second scan may reuse the current tab and only change the invitation fragment.
function loadInvite() {
  key = location.hash.slice(1);
  if (
    !key ||
    !window.RTCPeerConnection ||
    !navigator.mediaDevices?.getUserMedia
  ) {
    end(
      "Open the QR code from Pocket Booth in Safari or Chrome to connect your camera.",
    );
    return;
  }
  end(intro, true);
}
window.addEventListener("hashchange", loadInvite);
window.addEventListener("pagehide", () =>
  end("Camera stopped. Scan a new code to reconnect."),
);
loadInvite();
