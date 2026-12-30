import { sprite } from "./christmas.js";
import { themes, illustrated } from "./frame-catalog.js";
import { border, photoCorners } from "./borders.js";
import { emblem } from "./illustrations.js";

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
  collection: "Classic",
  name,
  paper,
  ink,
  swatch,
  motif,
}));

const holidayDetails = {
  tree: ["Merry Christmas!", "#cce4d2"],
  bow: ["All wrapped up", "#f5d4ce"],
  flake: ["Let it snow!", "#cbdfef"],
  cookie: ["Sweet Christmas", "#f1d6ba"],
  gift: ["Season's greetings", "#e8d6eb"],
  cane: ["Candy cane lane", "#f8ded7"],
  holly: ["Holly jolly", "#e4e6c7"],
  snowman: ["Snow day!", "#cce5e7"],
  stocking: ["Stockings hung", "#dbdfce"],
  bell: ["Jingle bells", "#efcfdf"],
  bauble: ["Deck the halls", "#f7e5d6"],
  candle: ["Silent night", "#d0d4ec"],
};
export const holidayFrames = [
  ...themes,
  ["Holly", "#fae9cd", "#c63447", "#c88c27", "holly"],
  ["Frosty", "#56849a", "#ad2937", "#ffdc83", "snowman"],
  ["Stockings", "#2a4945", "#ec5652", "#ffc763", "stocking"],
  ["Bells", "#632743", "#f69091", "#ffd067", "bell"],
  ["Baubles", "#f7cfcd", "#b93355", "#8e5435", "bauble"],
  ["Candlelight", "#202a50", "#ed5254", "#ffce63", "candle"],
].map(([name, paper, accent, gold, motif]) => {
  const [greeting, swatch] = holidayDetails[motif];
  const ink = ["cane", "holly", "bauble"].includes(motif) ? "#793445" : paper;
  return {
    collection: "Christmas",
    name,
    paper,
    motif,
    accent,
    gold,
    greeting,
    swatch,
    ink,
  };
});

export const allFrames = [...holidayFrames, ...frames, ...illustrated];

function holidayArt(ctx, frame, x, y, unit) {
  sprite(ctx, frame.motif, x, y, unit, [
    frame.accent,
    "#56a772",
    frame.gold,
    "#573b38",
    "#fffaf0",
  ]);
}

function holidayBorder(ctx, w, h, frame) {
  const cream = "#fff7e5";
  const ink = frame.ink === frame.paper ? cream : frame.ink;
  ctx.fillStyle = frame.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.strokeRect(3.5, 3.5, w - 7, h - 7);
  ctx.restore();
  // Center alternating decorations along both edges, including tall four-shot strips.
  const repeats = Math.floor((h - 53) / 24);
  for (let i = 0; i < repeats; i++) {
    const y = 10 + ((h - 53) * (i + 0.5)) / repeats;
    for (const x of [12, w - 12]) {
      if (i % 2 === 0) holidayArt(ctx, frame, x - 5, y - 6, 1.4);
      else sprite(ctx, "star", x - 3, y - 3, 1.2, [null, null, frame.gold]);
    }
  }
  const bulbs = [frame.gold, frame.accent, ink, "#70b98d"];
  for (let i = 0; i < 17; i++) {
    const x = 10 + (i * (w - 20)) / 16;
    const y = 8 + Math.sin((i * Math.PI) / 4) ** 2 * 4;
    ctx.fillStyle = ink;
    ctx.fillRect(x - 1, y - 2, 2, 2);
    ctx.fillStyle = bulbs[i % 4];
    ctx.fillRect(x - 2, y, 4, 4);
  }
  holidayArt(ctx, frame, 12, h - 32, 2.7);
  holidayArt(ctx, frame, w - 31, h - 32, 2.7);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 18px Pixel, monospace";
  ctx.fillText(frame.greeting, w / 2, h - 25, w - 76);
  ctx.font = "600 7px DM, sans-serif";
  ctx.fillText("P O C K E T   B O O T H", w / 2, h - 11);
}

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
  if (f.trim) {
    ctx.fillStyle = f.paper;
    ctx.fillRect(0, 0, 64, 48);
    emblem(ctx, f, 14, 12, 18, -0.16);
    emblem(ctx, f, 46, 36, 18, 0.16);
    ctx.fillStyle = f.accent;
    ctx.fillRect(44, 9, 3, 3);
    ctx.fillRect(13, 36, 3, 3);
    return c.toDataURL();
  }
  if (f.greeting) {
    ctx.fillStyle = f.swatch;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = 0.72;
    for (const [x, y] of [
      [8, 3],
      [40, 27],
    ])
      holidayArt(ctx, f, x, y, 2);
    ctx.fillStyle = "#fff9e6";
    ctx.fillRect(46, 8, 4, 4);
    ctx.fillRect(15, 34, 4, 4);
    return c.toDataURL();
  }
  pattern(ctx, 64, 48, { ...f, paper: f.swatch }, 1);
  ctx.fillStyle = f.swatch;
  ctx.globalAlpha = 0.62;
  ctx.fillRect(0, 0, 64, 48);
  return c.toDataURL();
}
function fitPhoto(ctx, img, x, y, w, h) {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x, y, w, h);
  ctx.drawImage(img, x + (w - width) / 2, y + (h - height) / 2, width, height);
}
export function makePrint(layout, frame, photos, preview = false) {
  const { cols, rows } = layout,
    margin = frame.greeting || frame.trim ? 21 : 16,
    gap = 8,
    cell = cols === 1 ? 210 : 150;
  // Let portrait photos expand their own row, even in a mixed camera roll.
  const rowHeights = Array.from({ length: rows }, (_, row) => {
    const images = photos.slice(row * cols, (row + 1) * cols);
    const ratio = Math.max(
      rows === 1 ? 0.95 : 0.72,
      ...images.map((img) => img.naturalHeight / img.naturalWidth),
    );
    return Math.round(cell * Math.min(16 / 9, ratio));
  });
  const w = margin * 2 + cols * cell + (cols - 1) * gap,
    h =
      margin +
      rowHeights.reduce((sum, height) => sum + height, 0) +
      (rows - 1) * gap +
      (frame.greeting || frame.trim ? 43 : rows === 1 ? 58 : 41);
  const scale = preview ? 0.85 : Math.min(cols === 1 ? 4 : 3.4, 4096 / h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / w, canvas.height / h);
  if (frame.trim) {
    ctx.fillStyle = frame.paper;
    ctx.fillRect(0, 0, w, h);
    border(ctx, frame, w, h);
  } else if (frame.greeting) holidayBorder(ctx, w, h, frame);
  else pattern(ctx, w, h, frame);
  let y = margin;
  for (let i = 0; i < rows * cols; i++) {
    const x = margin + (i % cols) * (cell + gap);
    const cellH = rowHeights[Math.floor(i / cols)];
    ctx.fillStyle = "#fff9";
    ctx.fillRect(x - 2, y - 2, cell + 4, cellH + 4);
    if (photos[i]) fitPhoto(ctx, photos[i], x, y, cell, cellH);
    else {
      ctx.fillStyle = frame.trim ? frame.accent : frame.ink;
      ctx.fillRect(x, y, cell, cellH);
      ctx.fillStyle = "#ffffff86";
      ctx.fillRect(x, y, cell, cellH);
      ctx.fillStyle = "#fff5da";
      ctx.fillRect(x + cell * 0.62, y + cellH * 0.18, cell * 0.14, cell * 0.14);
      // Stacked pixel hills keep the photo openings legible even on a tiny swatch.
      const step = cell / 18;
      for (let k = 0; k < 18; k++) {
        const hill = cellH * (0.46 + 0.22 * Math.sin(k * 0.39 + i));
        ctx.fillStyle = frame.trim ? frame.accent : frame.ink;
        ctx.fillRect(x + k * step, y + hill, step + 0.25, cellH - hill);
        const bank = cellH * (0.73 + 0.12 * Math.cos(k * 0.44 + i));
        ctx.fillStyle = "#48344b52";
        ctx.fillRect(x + k * step, y + bank, step + 0.25, cellH - bank);
      }
    }
    photoCorners(ctx, frame, x, y, cell, cellH);
    if ((i + 1) % cols === 0) y += cellH + gap;
  }
  if (frame.greeting || frame.trim) return canvas;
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
