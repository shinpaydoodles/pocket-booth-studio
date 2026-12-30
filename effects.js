const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export function countBeat(label, value) {
  label.textContent = value;
  if (!reduced.matches && value)
    label.animate(
      [
        { opacity: 0, transform: "scale(.75)" },
        { opacity: 1, transform: "scale(1.08)", offset: 0.36 },
        { transform: "scale(1)" },
      ],
      { duration: 280, easing: "ease-out" },
    );
}

export function shutter(view) {
  if (reduced.matches) return;
  const blades = document.createElement("div");
  blades.className = "shutter-blades";
  blades.ariaHidden = "true";
  view.append(blades);
  blades.addEventListener("animationend", (event) => {
    if (event.animationName === "exposure") blades.remove();
  });
}

// Only the paper moves. The tray reserves the decoded image's final size.
export function printTray(img, animate, onReady) {
  const tray = document.createElement("div");
  tray.className = "print-zone";
  const paper = document.createElement("div");
  paper.className = "paper";
  paper.append(img);
  const feed = document.createElement("div");
  feed.className = "feed";
  feed.append(paper);
  tray.append(feed);
  if (animate && !reduced.matches) {
    tray.classList.add("printing");
    const done = (event) => {
      if (event.animationName !== "paper-feed") return;
      tray.classList.remove("printing");
      if (tray.closest("dialog[open]")) {
        onReady?.();
        tray.dispatchEvent(new Event("printready"));
      }
    };
    paper.addEventListener("animationend", done);
    paper.addEventListener("animationcancel", done);
  }
  return tray;
}
