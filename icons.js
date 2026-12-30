const shapes = {
  share: '<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="6" cy="12" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
  prints:
    '<rect x="6" y="3" width="14" height="16" rx="1"/><path d="M3 7v15h13M9 13l3-3 5 5M9 16h8"/><circle cx="15" cy="8" r="1"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM15 8q5 4 0 8M18 5q8 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/>',
  timer:
    '<circle cx="12" cy="14" r="7.5"/><path d="M12 10v4l3 1M9 2h6m-3 0v4m6 1 2-2"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  sliders:
    '<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><rect x="9" y="4" width="4" height="6" rx="1"/><rect x="13" y="14" width="4" height="6" rx="1"/>',
  battery:
    '<rect x="1" y="6" width="19" height="12" rx="1"/><path d="M22 10v4M5 9v6m4-6v6m4-6v6m4-6v6"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  heart: '<path d="M12 20 3 11V7l3-3h3l3 3 3-3h3l3 3v4z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
};
export function icon(name) {
  return (
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
    shapes[name] +
    "</svg>"
  );
}
