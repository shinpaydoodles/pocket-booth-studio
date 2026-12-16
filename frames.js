export const layouts = [
  { name: "Strip", description: "Three-photo strip", cols: 1, rows: 3 },
  { name: "Four", description: "Four-photo strip", cols: 1, rows: 4 },
  { name: "Grid", description: "Four-photo grid", cols: 2, rows: 2 },
  { name: "Six", description: "Six-photo grid", cols: 2, rows: 3 },
  { name: "Solo", description: "Single instant print", cols: 1, rows: 1 },
];

export const frames = [
  ["Lilac love", "#e9d9fa", "#9169b4", "#e5d7ef", "heart"],
  ["Cherry pop", "#ffe3e4", "#bd4e66", "#f4d8d6", "cherry"],
  ["Cloud nine", "#d5e9fa", "#81a9cd", "#d5e6f2", "cloud"],
  ["Matcha check", "#eef1db", "#a1b68d", "#dae4cc", "check"],
  ["Buttercup", "#fff0b8", "#c49844", "#f7e9c2", "flower"],
  ["Midnight", "#444064", "#efe1a3", "#d4cee5", "star"],
  ["Peach picnic", "#ffdeca", "#e4a38f", "#f5ded0", "gingham"],
  ["Blue tide", "#d3f0ef", "#70aaae", "#cce5e4", "wave"],
  ["Berry bow", "#f8ddef", "#b16f9d", "#ecd5e7", "bow"],
  ["Film club", "#35343d", "#e3c79d", "#d7d0ca", "film"],
  ["Candy stripe", "#fff2ed", "#e8aba9", "#f5d9d6", "stripe"],
  ["Little sprouts", "#e5f1da", "#76a57b", "#d7e6ce", "leaf"],
].map(([name, paper, ink, swatch, motif]) => ({
  name,
  paper,
  ink,
  swatch,
  motif,
}));

const motifs = {
  heart: ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"],
  cherry: ["0000220", "0002002", "0020002", "0110011", "1110111", "0100010"],
  cloud: ["00011000", "00111100", "01111110", "11111111", "01111110"],
  flower: ["001100", "001100", "112211", "112211", "001100", "001100"],
  star: ["0001000", "0011100", "1111111", "0111110", "0011100", "0110110"],
  bow: ["1100011", "1110111", "0111110", "0011100", "0010100", "0100010"],
  leaf: ["0000011", "0110111", "0111010", "0011100", "0001000", "0001000"],
  wave: ["00000000", "01100001", "10010010", "00001100"],
};
function mark(ctx, motif, x, y, unit, ink, second) {
  const bitmap = motifs[motif];
  if (!bitmap) return;
  bitmap.forEach((row, j) =>
    [...row].forEach((cell, i) => {
      if (cell === "0") return;
      ctx.fillStyle = cell === "2" ? second : ink;
      ctx.fillRect(x + i * unit, y + j * unit, unit + 0.03, unit + 0.03);
    }),
  );
}
function pattern(ctx, w, h, f, scale = 1) {
  ctx.fillStyle = f.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.scale(scale, scale);
  const width = w / scale,
    height = h / scale;
  if (["check", "gingham", "stripe"].includes(f.motif)) {
    ctx.fillStyle = f.ink;
    if (f.motif === "stripe") {
      ctx.globalAlpha = 0.52;
      for (let x = -height; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 9, 0);
        ctx.lineTo(x + height + 9, height);
        ctx.lineTo(x + height, height);
        ctx.fill();
      }
    } else {
      ctx.globalAlpha = 0.48;
      for (let x = 0; x < width; x += 24) ctx.fillRect(x, 0, 12, height);
      for (let y = 0; y < height; y += 24) ctx.fillRect(0, y, width, 12);
    }
  } else if (f.motif === "film") {
    ctx.fillStyle = f.ink;
    for (let y = 6; y < height - 10; y += 22) {
      ctx.fillRect(4, y, 6, 10);
      ctx.fillRect(width - 10, y, 6, 10);
    }
  } else {
    for (let y = 2, r = 0; y < height; y += 24, r++) {
      for (let x = r % 2 ? 14 : 2; x < width; x += 32)
        mark(
          ctx,
          f.motif,
          x,
          y,
          1.65,
          f.ink,
          f.motif === "cherry" ? "#679668" : "#ffcc63",
        );
    }
  }
  ctx.restore();
}
export function swatchPattern(f) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 48;
  const ctx = c.getContext("2d");
  pattern(ctx, 64, 48, { ...f, paper: f.swatch }, 1);
  ctx.fillStyle = f.swatch;
  ctx.globalAlpha = 0.62;
  ctx.fillRect(0, 0, 64, 48);
  return c.toDataURL();
}
export function cover(ctx, img, x, y, w, h) {
  const iw = img.videoWidth || img.naturalWidth || img.width,
    ih = img.videoHeight || img.naturalHeight || img.height;
  const factor = Math.max(w / iw, h / ih),
    sw = w / factor,
    sh = h / factor;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}
export function makePrint(layout, frame, photos, preview = false) {
  const { cols, rows } = layout,
    margin = 16,
    gap = 8,
    cell = cols === 1 ? 210 : 150,
    cellH = Math.round(cell * (rows === 1 ? 0.95 : 0.72));
  const w = margin * 2 + cols * cell + (cols - 1) * gap,
    h = margin + rows * cellH + (rows - 1) * gap + (rows === 1 ? 58 : 41);
  const scale = preview ? 0.85 : cols === 1 ? 4 : 3.4;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / w, canvas.height / h);
  pattern(ctx, w, h, frame);
  for (let i = 0; i < rows * cols; i++) {
    const x = margin + (i % cols) * (cell + gap),
      y = margin + Math.floor(i / cols) * (cellH + gap);
    ctx.fillStyle = "#fff9";
    ctx.fillRect(x - 2, y - 2, cell + 4, cellH + 4);
    if (photos[i]) cover(ctx, photos[i], x, y, cell, cellH);
    else {
      ctx.fillStyle = frame.ink;
      ctx.fillRect(x, y, cell, cellH);
      ctx.fillStyle = "#ffffff86";
      ctx.fillRect(x, y, cell, cellH);
      ctx.fillStyle = "#fff5da";
      ctx.fillRect(x + cell * 0.62, y + cellH * 0.18, cell * 0.14, cell * 0.14);
      // Stacked pixel hills keep the photo openings legible even on a tiny swatch.
      const step = cell / 18;
      for (let k = 0; k < 18; k++) {
        const hill = cellH * (0.46 + 0.22 * Math.sin(k * 0.39 + i));
        ctx.fillStyle = frame.ink;
        ctx.fillRect(x + k * step, y + hill, step + 0.25, cellH - hill);
        const bank = cellH * (0.73 + 0.12 * Math.cos(k * 0.44 + i));
        ctx.fillStyle = "#48344b52";
        ctx.fillRect(x + k * step, y + bank, step + 0.25, cellH - bank);
      }
    }
  }
  const labelW = Math.min(w - 10, 148);
  ctx.fillStyle = frame.paper;
  ctx.fillRect((w - labelW) / 2, h - 29, labelW, 20);
  ctx.fillStyle = ["film", "star"].includes(frame.motif)
    ? "#fff0d4"
    : "#4e3f58";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 15px Pixel, monospace";
  ctx.fillText("Pocket Booth", w / 2, h - 19);
  return canvas;
}
