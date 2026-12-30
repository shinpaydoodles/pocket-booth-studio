import { layouts, allFrames, makePrint, swatchPattern } from "./frames.js";
import { cameraOptions, fitCamera } from "./camera-view.js";
import { icon } from "./icons.js";
import { externalCamera } from "./external.js";
import { countBeat, shutter, printTray } from "./effects.js";
import { shareBooth, afterDownload } from "./share.js";

const $ = (id) => document.getElementById(id);
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const video = $("video"),
  dialog = $("dialog"),
  body = $("dialogBody");
dialog.setAttribute("aria-labelledby", "dialogTitle");
fitCamera(video);
let layout = layouts[0],
  frame = allFrames[0],
  page = 0,
  timer = 3,
  shots = [];
let stream = null,
  busy = false,
  requesting = false,
  cameraRequest = 0,
  sequence = 0;
let sound = true,
  audio = null;
try {
  sound = localStorage.getItem("pocket-sound") !== "off";
} catch {}
const count = () => layout.rows * layout.cols;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const make = (tag, className, text) => {
  const el = document.createElement(tag);
  el.className = className || "";
  if (text) el.textContent = text;
  return el;
};
const swatches = new Map();
$("frameCount").textContent = allFrames.length + " frames";
const pageSize = 6;
const pages = [];
for (const name of new Set(allFrames.map((f) => f.collection))) {
  $("collection").add(new Option(name, name));
  const collection = allFrames.filter((f) => f.collection === name);
  for (let i = 0; i < collection.length; i += pageSize)
    pages.push(collection.slice(i, i + pageSize));
}
const sessionPrints = new Map();
let dbPromise;
function db() {
  if (!dbPromise)
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open("pocket-booth", 1);
      req.onupgradeneeded = () =>
        req.result.createObjectStore("prints", { keyPath: "id" });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  return dbPromise;
}
async function savePrint(record) {
  sessionPrints.set(record.id, record);
  const database = await db();
  await new Promise((resolve, reject) => {
    const tx = database.transaction("prints", "readwrite");
    tx.objectStore("prints").put(record);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
async function prints() {
  const found = new Map(sessionPrints);
  try {
    const database = await db();
    await new Promise((resolve, reject) => {
      const req = database
        .transaction("prints")
        .objectStore("prints")
        .openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve();
          return;
        }
        found.set(cursor.key, cursor.value);
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  } catch {}
  return [...found.values()].sort((a, b) => b.id - a.id);
}
function soundUI() {
  $("soundBtn").innerHTML =
    icon(sound ? "sound" : "mute") +
    "<span>Sound " +
    (sound ? "on" : "off") +
    "</span>";
  $("soundBtn").setAttribute(
    "aria-label",
    sound ? "Mute booth sounds" : "Enable booth sounds",
  );
  $("soundBtn").setAttribute("aria-pressed", String(sound));
}
function wakeAudio() {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
function tone(freq, duration = 0.08, type = "sine", delay = 0) {
  if (!sound || !audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.055, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration + 0.01);
}
// A pair of short mechanical clicks, or a soft motor with a pulsing drive belt.
function mechanicalSound(printing = false) {
  if (!sound || audio?.state !== "running") return;
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, rate * (printing ? 1.65 : 0.21), rate);
  const samples = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const noise = Math.random() * 2 - 1;
    low += (noise - low) * 0.16;
    if (printing) {
      const envelope = Math.min(1, t * 22, (1.65 - t) * 9);
      const pulse = 0.75 + 0.25 * Math.cos(2 * Math.PI * 18 * t);
      samples[i] =
        envelope *
        pulse *
        (0.09 * low + 0.018 * Math.sin(2 * Math.PI * 123 * t));
    } else {
      const close = Math.exp(-t * 65);
      const open = t < 0.082 ? 0 : Math.exp(-(t - 0.082) * 43);
      samples[i] =
        close * (0.29 * noise + 0.45 * low) +
        open * (0.13 * noise + 0.62 * low);
    }
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
  return source;
}
$("soundBtn").onclick = () => {
  sound = !sound;
  try {
    localStorage.setItem("pocket-sound", sound ? "on" : "off");
  } catch {}
  soundUI();
  wakeAudio();
  tone(660);
};
function notify(text = "") {
  $("message").textContent = text;
  $("message").hidden = !text;
}
function drawLayouts() {
  const box = $("layouts");
  box.replaceChildren();
  for (const choice of layouts) {
    const btn = make(
      "button",
      "layout-btn" + (layout === choice ? " chosen" : ""),
    );
    btn.setAttribute("aria-label", choice.description);
    btn.title = choice.description;
    btn.setAttribute("aria-pressed", String(layout === choice));
    const art = make("span", "layout-art");
    art.style.gridTemplateColumns = "repeat(" + choice.cols + ",1fr)";
    art.style.width =
      (choice.rows === 1 ? 25 : choice.cols === 2 ? 24 : 14) + "px";
    for (let i = 0; i < choice.rows * choice.cols; i++) art.append(make("i"));
    btn.append(art, make("span", "", choice.name));
    btn.disabled = busy || requesting;
    btn.onclick = () => {
      layout = choice;
      notify();
      drawLayouts();
      drawFrames();
      updateRoll();
      tone(500, 0.045);
    };
    box.append(btn);
  }
}
function showPage(index, selected = pages[index][0]) {
  page = index;
  frame = selected;
  $("collection").value = frame.collection;
  const christmas = frame.collection === "Christmas";
  document.body.classList.toggle("christmas", christmas);
  $("edition").textContent = christmas
    ? "CHRISTMAS EDITION"
    : "DIGITAL PHOTOBOOTH";
  const scene = document.querySelector(".scene");
  scene.src = christmas ? "assets/village.webp" : "assets/afterglow.webp";
  scene.alt = christmas
    ? "A pixel-art Christmas tree in a snowy mountain village"
    : "Pixel-art mountains and a flower-lined lake at sunset";
  document.querySelector('meta[name="theme-color"]').content = christmas
    ? "#fbf8ed"
    : "#fbf8ff";
  rememberFrame();
  drawFrames();
}
function rememberFrame() {
  try {
    localStorage.setItem("solo-collection", frame.collection.toLowerCase());
    localStorage.setItem("solo-frame", frame.name);
  } catch {}
}
$("collection").onchange = () =>
  showPage(
    pages.findIndex((items) => items[0].collection === $("collection").value),
  );
function drawFrames() {
  $("collection").disabled = busy;
  const box = $("frames");
  box.replaceChildren();
  pages[page].forEach((choice) => {
    const btn = make(
      "button",
      "frame-btn" + (frame === choice ? " chosen" : ""),
    );
    btn.setAttribute("aria-pressed", String(frame === choice));
    const swatch = make("span", "swatch");
    if (!swatches.has(choice)) swatches.set(choice, swatchPattern(choice));
    swatch.style.setProperty("--swatch", choice.swatch || choice.paper);
    swatch.style.backgroundImage = "url(" + swatches.get(choice) + ")";
    const canvas = makePrint(layout, choice, [], true);
    canvas.setAttribute("aria-hidden", "true");
    swatch.append(canvas);
    btn.append(swatch, make("span", "", choice.name));
    btn.disabled = busy;
    btn.onclick = () => {
      frame = choice;
      rememberFrame();
      for (const option of box.children) {
        option.classList.toggle("chosen", option === btn);
        option.setAttribute("aria-pressed", String(option === btn));
      }
      tone(620, 0.05);
    };
    box.append(btn);
  });
  $("pageLabel").textContent = "Page " + (page + 1) + " of " + pages.length;
  $("prev").disabled = page === 0 || busy;
  $("next").disabled = page === pages.length - 1 || busy;
}
$("prev").onclick = () => showPage(page - 1);
$("next").onclick = () => showPage(page + 1);
function updateRoll(newShot = false) {
  const n = count(),
    filled = Math.min(n, shots.length);
  $("galleryBtn").disabled = busy;
  $("shareBtn").disabled = busy;
  $("helpBtn").disabled = busy;
  $("rollCount").textContent =
    filled + " / " + n + " " + (n === 1 ? "shot" : "shots");
  const slots = $("rollSlots");
  slots.replaceChildren();
  for (let i = 0; i < n; i++) {
    const slot = make("div", "slot");
    slot.setAttribute(
      "aria-label",
      "Shot " + (i + 1) + (shots[i] ? ", filled" : ", empty"),
    );
    if (shots[i]) {
      const img = new Image();
      img.src = shots[i].src;
      img.alt = "Shot " + (i + 1);
      if (newShot && i === filled - 1) img.className = "new-shot";
      slot.append(img);
    } else slot.textContent = String(i + 1).padStart(2, "0");
    slots.append(slot);
  }
  $("resetRoll").hidden = !shots.length || busy;
  $("uploadBtn").disabled = busy || requesting || filled >= n;
  $("external").disabled = !phone.active && (busy || requesting || filled >= n);
  $("timerBtn").disabled = busy || requesting;
  $("shutter").querySelector("span").textContent = requesting
    ? "Cancel"
    : busy
      ? "Working…"
      : filled === n
        ? "Print photos"
        : stream
          ? "Take " + (n - filled === 1 ? "photo" : n - filled + " photos")
          : "Start camera";
  $("shutter").disabled = busy;
}
function refresh() {
  drawLayouts();
  drawFrames();
  updateRoll();
}
$("resetRoll").onclick = () => {
  shots = [];
  notify();
  updateRoll();
};
$("timerBtn").onclick = () => {
  timer = timer === 3 ? 5 : timer === 5 ? 0 : 3;
  $("timerBtn").querySelector("span").textContent = timer ? timer + "s" : "Off";
  $("timerBtn").setAttribute(
    "aria-label",
    "Countdown timer, " + (timer ? timer + " seconds" : "off"),
  );
  wakeAudio();
  tone(530, 0.05);
};
function showDialog(title) {
  $("dialogTitle").textContent = title;
  body.replaceChildren();
  if (!dialog.open) dialog.showModal();
}
$("closeDialog").onclick = () => dialog.close();
$("shareBtn").onclick = () => shareBooth();
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
$("helpBtn").onclick = () => {
  showDialog("Using the booth");
  body.innerHTML =
    "<ol><li>Pick a photo layout. Choose a collection under Frame design or use the arrows to browse all 48 frames. Tap your favorite to select it.</li><li>Start the camera and allow camera access, or choose External camera to pair your phone by QR code. Tap the timer to choose a 3-second, 5-second, or instant shutter.</li><li>Press Take photos and pose for each shot. The upload button also lets you fill the roll with pictures from your device.</li><li>Download the finished print as a PNG. Find saved copies in My prints on this browser.</li></ol>";
};
const stopBtn = make("button", "stop-camera", "Stop camera");
stopBtn.hidden = true;
$("external").before(stopBtn);
// Offset the change in position as the mobile header collapses or returns.
function setLive(live) {
  const screen = $("screen");
  if (screen.classList.contains("live") === live) return;
  const device = screen.closest(".device");
  const mobile = matchMedia("(max-width: 760px)").matches;
  const before = mobile && device.getBoundingClientRect().top;
  screen.classList.toggle("live", live);
  if (!mobile) return;
  if (live) device.scrollIntoView({ block: "nearest" });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const delta = before - device.getBoundingClientRect().top;
  if (Math.abs(delta) < innerHeight / 2)
    device.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
      { duration: 240, easing: "cubic-bezier(.2,.7,.25,1)" },
    );
}
function showCamera(external) {
  stopBtn.hidden = external;
  setLive(true);
  $("viewStatus").textContent = external ? "PHONE" : "LIVE";
  $("screenCaption").textContent = external
    ? "EXTERNAL • LIVE VIEW"
    : "CAM 01 • LIVE VIEW";
}
const phone = externalCamera({
  async onStream(feed) {
    stopCamera(false);
    stream = feed;
    video.srcObject = stream;
    video.classList.remove("mirrored");
    video.hidden = false;
    await video.play();
    if (stream !== feed) return;
    showCamera(true);
    notify();
    refresh();
  },
  onStop: () => stopBtn.click(),
  onFlip: (front) => video.classList.toggle("mirrored", front),
  onShutter: () => {
    if (!busy && !document.querySelector("dialog[open]") && stream)
      $("shutter").click();
  },
});
function standby() {
  $("screen").querySelector(".last-shot")?.remove();
  setLive(false);
  $("viewStatus").textContent = "STANDBY";
  $("screenCaption").textContent = "CAM 01 • PREVIEW";
}
function stopCamera(disconnect = true, hold = false) {
  if (disconnect) phone.close();
  cameraRequest++;
  sequence++;
  requesting = false;
  if (stream) stream.getTracks().forEach((track) => track.stop());
  stream = null;
  video.srcObject = null;
  video.hidden = true;
  stopBtn.hidden = true;
  if (hold) {
    const still = shots.at(-1);
    still.className = "last-shot";
    video.after(still);
    $("viewStatus").textContent = "PRINT";
    $("screenCaption").textContent = "PREPARING PRINT";
  } else standby();
  $("countdown").textContent = "";
}
stopBtn.onclick = () => {
  stopCamera();
  busy = false;
  notify();
  refresh();
};
async function startCamera() {
  notify();
  requesting = true;
  const request = ++cameraRequest;
  updateRoll();
  drawLayouts();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error("unavailable");
    const feed = await navigator.mediaDevices.getUserMedia(
      cameraOptions("user"),
    );
    if (request !== cameraRequest) {
      feed.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = feed;
    video.srcObject = feed;
    video.hidden = false;
    await video.play();
    if (request !== cameraRequest) return;
    const track = feed.getVideoTracks()[0];
    video.classList.toggle(
      "mirrored",
      track.getSettings().facingMode !== "environment",
    );
    track.onended = () => {
      if (stream !== feed) return;
      stopCamera();
      busy = false;
      notify(
        "Camera disconnected. Reconnect it or upload photos to finish your roll.",
      );
      refresh();
    };
    showCamera(false);
  } catch (err) {
    if (request !== cameraRequest) return;
    stopCamera();
    notify(
      err.name === "NotAllowedError"
        ? "Camera access is off. Allow it in your browser, or use the upload button to choose photos."
        : "Camera unavailable. Reconnect your camera or use the upload button to choose photos.",
    );
  } finally {
    if (request === cameraRequest) requesting = false;
    refresh();
  }
}
function readImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error("Image could not be opened"));
    img.src = src;
  });
}
async function snap() {
  const { videoWidth, videoHeight } = video;
  if (!videoWidth || !videoHeight) throw Error("Camera is still starting");
  const c = document.createElement("canvas");
  const scale = Math.min(1, 1600 / Math.max(videoWidth, videoHeight));
  c.width = Math.round(videoWidth * scale);
  c.height = Math.round(videoHeight * scale);
  const ctx = c.getContext("2d");
  if (video.classList.contains("mirrored")) {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, c.width, c.height);
  phone.send("snap");
  shutter($("screen"));
  mechanicalSound();
  return readImage(c.toDataURL("image/jpeg", 0.94));
}
async function capture() {
  const token = ++sequence;
  phone.send("busy");
  busy = true;
  notify();
  refresh();
  try {
    while (shots.length < count()) {
      $("screenCaption").textContent =
        "SHOT " + (shots.length + 1) + " OF " + count();
      for (let t = timer; t > 0; t--) {
        countBeat($("countdown"), t);
        phone.send(String(t));
        tone(t === 1 ? 760 : 550, 0.08);
        await wait(1000);
        if (token !== sequence) return;
      }
      $("countdown").textContent = "";
      phone.send("0");
      const shot = await snap();
      if (token !== sequence) return;
      shots.push(shot);
      updateRoll(true);
      await wait(shots.length === count() || timer ? 440 : 850);
      if (token !== sequence) return;
    }
    stopCamera(true, true);
    await finishPrint();
  } catch {
    if (token === sequence)
      notify("Couldn’t capture that shot. Try again or upload a photo.");
  } finally {
    if (token === sequence) phone.send("ready");
    if (token === sequence || !stream) {
      busy = false;
      refresh();
    }
  }
}
$("shutter").onclick = async () => {
  wakeAudio();
  if (requesting) {
    stopCamera();
    refresh();
    return;
  }
  if (shots.length >= count()) {
    busy = true;
    refresh();
    try {
      await finishPrint();
    } finally {
      busy = false;
      refresh();
    }
    return;
  }
  if (!stream) await startCamera();
  else await capture();
};
$("uploadBtn").onclick = () => {
  wakeAudio();
  $("upload").click();
};
$("upload").onchange = async (e) => {
  const files = [...e.target.files];
  e.target.value = "";
  if (!files.length || busy) return;
  busy = true;
  notify();
  refresh();
  let failed = 0,
    used = 0;
  try {
    for (const file of files) {
      if (shots.length >= count()) break;
      used++;
      const url = URL.createObjectURL(file);
      try {
        const src = await readImage(url),
          c = document.createElement("canvas"),
          s = Math.min(1, 1600 / Math.max(src.width, src.height));
        c.width = Math.max(1, Math.round(src.width * s));
        c.height = Math.max(1, Math.round(src.height * s));
        c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
        shots.push(await readImage(c.toDataURL("image/jpeg", 0.94)));
        updateRoll(true);
      } catch {
        failed++;
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    if (shots.length >= count()) {
      stopCamera();
      await finishPrint();
    }
    if (failed || used < files.length)
      notify(
        [
          failed
            ? "Some files could not be opened. Try JPEG, PNG, or WebP."
            : "",
          used < files.length
            ? "Only the photos that fit this layout were used."
            : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
  } finally {
    busy = false;
    refresh();
  }
};
let displayUrls = [];
function imageURL(blob) {
  const url = URL.createObjectURL(blob);
  displayUrls.push(url);
  return url;
}
function releaseURLs() {
  displayUrls.forEach(URL.revokeObjectURL);
  displayUrls = [];
}
let motor;
dialog.addEventListener("close", () => {
  motor?.stop();
  motor = null;
  if ($("screen").querySelector(".last-shot")) standby();
  releaseURLs();
});
async function present(record, animate = false, saved = true) {
  const img = new Image();
  img.alt = record.name + " photo print";
  releaseURLs();
  img.src = imageURL(record.blob);
  if (animate) await img.decode();
  const ready = "Your print is ready!";
  const zone = printTray(img, animate, () => {
    $("dialogTitle").textContent = ready;
    tone(780, 0.11);
  });
  const rolling = zone.classList.contains("printing");
  showDialog(
    rolling ? "Printing your photos…" : animate ? ready : "Your photo print",
  );
  const actions = make("div", "actions"),
    download = make("button", "key primary");
  download.innerHTML = icon("download") + "Download PNG";
  download.onclick = () => {
    const a = document.createElement("a");
    a.href = img.src;
    a.download = "pocket-booth-" + record.id + ".png";
    a.click();
    tone(720);
    afterDownload(zone, record.blob, a.download, img.src);
  };
  const again = make("button", "key smallkey", "New roll");
  again.onclick = () => {
    shots = [];
    notify();
    updateRoll();
    dialog.close();
  };
  actions.append(download, again);
  body.append(zone, actions);
  if (!saved)
    body.append(
      make(
        "p",
        "save-note",
        "Device storage is unavailable. Download this print to keep it.",
      ),
    );
  if (rolling) motor = mechanicalSound(true);
}
async function finishPrint() {
  try {
    await document.fonts.ready;
    const canvas = makePrint(layout, frame, shots);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw Error("PNG unavailable");
    const record = { id: Date.now(), name: frame.name, blob };
    let saved = true;
    try {
      await savePrint(record);
    } catch {
      saved = false;
    }
    await present(record, true, saved);
  } catch {
    if ($("screen").querySelector(".last-shot")) standby();
    notify("Your roll is still here. Press Print photos to retry.");
  }
}
$("galleryBtn").setAttribute("aria-label", "My prints");
$("galleryBtn").onclick = async () => {
  showDialog("My prints");
  body.append(make("p", "", "Loading prints…"));
  const items = await prints();
  if (!dialog.open || $("dialogTitle").textContent !== "My prints") return;
  body.replaceChildren();
  releaseURLs();
  if (!items.length) {
    body.append(
      make(
        "p",
        "",
        "Your first print belongs here. Finish a roll and it will appear in this gallery.",
      ),
    );
    return;
  }
  const grid = make("div", "prints-grid");
  for (const item of items) {
    const b = make("button"),
      img = new Image();
    img.src = imageURL(item.blob);
    img.alt = item.name + " print";
    b.append(img, make("small", "", item.name));
    b.onclick = () => present(item);
    grid.append(b);
  }
  body.append(grid);
};
window.addEventListener("pagehide", () => {
  stopCamera();
  busy = false;
  refresh();
});
soundUI();
try {
  const saved = localStorage.getItem("solo-frame");
  const category = localStorage.getItem("solo-collection");
  frame =
    allFrames.find((f) => f.name === saved) ??
    allFrames.find((f) => f.collection.toLowerCase() === category) ??
    frame;
} catch {}
showPage(
  pages.findIndex((items) => items.includes(frame)),
  frame,
);
refresh();
document.fonts.ready.then(drawFrames);
