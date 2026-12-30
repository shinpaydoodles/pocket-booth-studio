import { externalCamera } from "./external.js";
import { cameraOptions, fitCamera } from "./camera-view.js";
import { countBeat, shutter } from "./effects.js";

export function setupCamera(say, submit) {
  const $ = (id) => document.getElementById(id);
  const live = $("live"),
    canvas = $("draft"),
    ctx = canvas.getContext("2d");
  fitCamera(live);
  function showPreview() {
    if (matchMedia("(max-width: 760px)").matches) {
      $("camera").scrollIntoView({ block: "nearest" });
    }
  }
  let feed,
    source,
    drag,
    offsetX = 0,
    offsetY = 0,
    session = 0;
  const phone = externalCamera({
    async onStream(stream) {
      reset(false);
      feed = stream;
      live.srcObject = stream;
      live.classList.add("rear");
      live.hidden = false;
      $("empty").hidden = true;
      await live.play();
      if (feed === stream) {
        $("start").textContent = "Snap · 3s";
        showPreview();
      }
    },
    onFlip: (front) => live.classList.toggle("rear", !front),
    onShutter() {
      if (
        !$("camera").hidden &&
        !$("guest").inert &&
        !document.querySelector("dialog[open]")
      )
        $("start").click();
    },
    onStop() {
      const pending = source;
      reset();
      if (pending) draft(pending);
      say("Phone disconnected.");
    },
  });
  function reset(disconnect = true) {
    session++;
    if (disconnect) phone.close();
    feed?.getTracks().forEach((track) => track.stop());
    feed = null;
    live.srcObject = null;
    live.hidden = true;
    live.classList.remove("rear");
    source = null;
    drag = null;
    $("timer").textContent = "";
    $("empty").hidden = false;
    canvas.hidden = true;
    $("adjust").hidden = true;
    $("publish").hidden = true;
    $("start").textContent = "Camera";
    $("start").disabled = false;
  }
  function draw() {
    if (!source) return;
    const scale =
      (640 / Math.max(source.width, source.height)) * Number($("zoom").value);
    const w = source.width * scale,
      h = source.height * scale;
    const clamp = (v, range) => Math.max(-range, Math.min(v, range));
    offsetX = clamp(offsetX, Math.max(0, (w - 640) / 2));
    offsetY = clamp(offsetY, Math.max(0, (h - 640) / 2));
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 640, 640);
    ctx.drawImage(
      source,
      (640 - w) / 2 + offsetX,
      (640 - h) / 2 + offsetY,
      w,
      h,
    );
  }
  function draft(img) {
    if (phone.active) {
      // Keep the video playing behind the draft for retakes on mobile Safari.
      $("timer").textContent = "";
      $("start").disabled = false;
      $("start").textContent = "Retake";
      phone.send("retake");
    } else reset();
    source = img;
    offsetX = offsetY = 0;
    $("zoom").value = 1;
    canvas.hidden = false;
    $("adjust").hidden = false;
    $("publish").hidden = false;
    $("empty").hidden = true;
    draw();
    $("publish").scrollIntoView({ block: "nearest" });
  }
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, offsetX, offsetY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const scale = 640 / canvas.clientWidth;
    offsetX = drag[2] + (e.clientX - drag[0]) * scale;
    offsetY = drag[3] + (e.clientY - drag[1]) * scale;
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
  $("zoom").oninput = draw;
  $("fileBtn").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file),
      img = new Image();
    img.src = url;
    const current = session;
    try {
      await img.decode();
      if (current === session) draft(img);
    } catch {
      say("Couldn’t open this picture. Try a JPEG or PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  $("start").onclick = async () => {
    if (feed) {
      if (!live.videoWidth || live.readyState < 2) {
        say("Waiting for the camera…");
        return;
      }
      if (phone.active) {
        source = null;
        canvas.hidden = $("adjust").hidden = $("publish").hidden = true;
        live.hidden = false;
        phone.send("busy");
      }
      const current = session;
      $("start").disabled = true;
      for (let i = 3; i > 0; i--) {
        countBeat($("timer"), i);
        phone.send(String(i));
        await new Promise((resolve) => setTimeout(resolve, 1000));
        if (session !== current) return;
      }
      const snapshot = document.createElement("canvas");
      snapshot.width = live.videoWidth;
      snapshot.height = live.videoHeight;
      const brush = snapshot.getContext("2d");
      if (!live.classList.contains("rear")) {
        brush.translate(snapshot.width, 0);
        brush.scale(-1, 1);
      }
      brush.drawImage(live, 0, 0);
      $("timer").textContent = "";
      phone.send("snap");
      shutter($("finder"));
      // Switch to the square editor while the shutter is closed.
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        await new Promise((resolve) => setTimeout(resolve, 95));
      if (session !== current) return;
      draft(snapshot);
      return;
    }
    if ($("start").textContent === "Cancel") {
      reset();
      return;
    }
    reset();
    const current = session;
    $("start").textContent = "Cancel";
    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        cameraOptions("user"),
      );
      if (current !== session) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      feed = stream;
      live.srcObject = stream;
      live.hidden = false;
      $("empty").hidden = true;
      stream.getVideoTracks()[0].onended = () => {
        if (current === session) reset();
      };
      await live.play();
      if (session === current) {
        $("start").textContent = "Snap · 3s";
        showPreview();
      }
    } catch {
      if (session === current) {
        reset();
        say("Camera unavailable. Allow camera access or upload a photo.");
      }
    }
  };
  $("publish").onclick = async () => {
    for (const quality of [0.9, 0.78, 0.65, 0.5, 0.36, 0.22, 0.12]) {
      const jpeg = canvas.toDataURL("image/jpeg", quality);
      if (jpeg.length <= 115000) {
        await submit(jpeg);
        return;
      }
    }
    say("This photo is too large. Try another image.");
  };
  function nextPose() {
    if (!phone.active) {
      reset();
      return;
    }
    session++;
    source = null;
    canvas.hidden = $("adjust").hidden = $("publish").hidden = true;
    live.hidden = false;
    $("timer").textContent = "";
    $("start").disabled = false;
    $("start").textContent = "Snap · 3s";
    phone.send("ready");
    showPreview();
  }
  window.addEventListener("pagehide", () => reset());
  function stopPreview() {
    if (feed || $("start").textContent === "Cancel") {
      const pending = source;
      reset();
      if (pending) draft(pending);
    }
  }
  return { reset, nextPose, stopPreview };
}
