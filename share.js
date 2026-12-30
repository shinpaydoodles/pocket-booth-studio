import { icon } from "./icons.js";

// The printed QR and the clipboard always open the public studio. Never use a
// room URL here, since its fragment can grant host or participant access.
const studioURL = "https://pocket-booth-studio.vercel.app/";

export function afterDownload(tray, blob, filename, preview) {
  const open = () => {
    if (
      tray.closest("dialog[open]") &&
      !document.querySelector(".share-dialog[open]")
    )
      shareBooth({ blob, filename, preview });
  };
  // Group downloads start as the paper begins to roll. Let it finish first.
  if (tray.classList.contains("printing"))
    tray.addEventListener("printready", open, { once: true });
  else queueMicrotask(open);
}

function photoActions(dialog, { blob, filename, preview }) {
  const file = new File([blob], filename, { type: "image/png" });
  const payload = { files: [file] };
  const native = navigator.share && navigator.canShare?.(payload);
  const copy = navigator.clipboard?.write && window.ClipboardItem;
  const button = dialog.querySelector(".send-print");
  const note = dialog.querySelector(".photo-note");
  dialog.querySelector(".share-thumb").src = preview;
  if (!native && !copy) {
    button.hidden = true;
    note.textContent =
      "Send the saved PNG to friends from your Downloads folder.";
    return;
  }
  button.innerHTML = native
    ? icon("share") + "Share photo"
    : icon("copy") + "Copy photo";
  const hint = native
    ? "Choose where to send your PNG."
    : "Paste it into a chat with friends.";
  note.textContent = hint;
  button.onclick = async () => {
    button.disabled = true;
    try {
      if (native) await navigator.share(payload);
      else {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        note.textContent = "Photo copied! Paste it into a chat.";
      }
    } catch (error) {
      note.textContent =
        error.name === "AbortError"
          ? hint
          : "Send the saved PNG from your Downloads folder.";
    } finally {
      button.disabled = false;
    }
  };
}

export function shareBooth(photo) {
  const dialog = document.createElement("dialog");
  dialog.className = "share-dialog";
  dialog.setAttribute("aria-labelledby", "shareTitle");
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2 id="shareTitle">${photo ? "Share with friends?" : "Share Pocket Booth"}</h2>
      <button class="round" aria-label="Close sharing">${icon("close")}</button>
    </div>
    <div class="share-content">
      <div class="share-photo">
        <img class="share-thumb" alt="Your photo print">
        <div>
          <button class="key primary send-print"></button>
          <p class="photo-note" role="status"></p>
        </div>
      </div>
      <div class="share-ticket">
        <img class="share-qr" src="assets/share-qr.svg" alt="QR code for the public Pocket Booth studio">
      </div>
      <p class="share-caption">${photo ? "Invite friends to Pocket Booth. The QR code and link only open the studio." : "Scan or copy the link to open the booth."}</p>
      <button class="key copy-booth">${icon("copy")} Copy link</button>
      <div class="share-feedback" role="status"></div>
      <input class="share-url" aria-label="Public booth link" readonly hidden>
    </div>`;
  if (photo) photoActions(dialog, photo);
  else dialog.querySelector(".share-photo").remove();

  const url = dialog.querySelector(".share-url");
  const status = dialog.querySelector(".share-feedback");
  url.value = studioURL;
  status.textContent = new URL(studioURL).hostname;
  url.onclick = () => url.select();
  dialog.querySelector(".copy-booth").onclick = async () => {
    try {
      await navigator.clipboard.writeText(studioURL);
      url.hidden = true;
      status.textContent = "Booth link copied!";
    } catch {
      status.textContent = "Select and copy the link below.";
      url.hidden = false;
      url.focus();
      url.select();
    }
  };
  dialog.querySelector(".round").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}
