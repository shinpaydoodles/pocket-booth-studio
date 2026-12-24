export function cameraOptions(facingMode) {
  const portrait = matchMedia(
    "(max-width: 760px) and (orientation: portrait)",
  ).matches;
  return {
    audio: false,
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: portrait ? 1080 : 1920 },
      height: { ideal: portrait ? 1440 : 1080 },
    },
  };
}

// A phone can change video dimensions after permission, rotation or a lens switch.
export function fitCamera(video) {
  const update = () => {
    if (!video.videoHeight) return;
    video.parentElement.style.setProperty(
      "--feed-ratio",
      video.videoWidth / video.videoHeight,
    );
  };
  video.addEventListener("resize", update);
  video.addEventListener("loadedmetadata", update);
}
