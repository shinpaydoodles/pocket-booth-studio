import { groupFrames } from "./frame-catalog.js";
import { border, photoCorners } from "./borders.js";
const sprites = {
  holly: ["2.....2", "222.222", ".22222.", ".21112.", "..151..", "...1..."],
  snowman: [
    "..444..",
    ".44444.",
    "..555..",
    "..454..",
    ".11111.",
    ".55551.",
    "5554555",
    ".55555.",
  ],
  stocking: [
    "...5555",
    "...5555",
    "...1111",
    "...1111",
    ".111111",
    "5511111",
    ".11111.",
  ],
  bell: [
    "...1...",
    "..333..",
    ".35333.",
    ".35333.",
    ".33333.",
    "3333333",
    "...1...",
  ],
  bauble: [
    "...3...",
    "..333..",
    ".11111.",
    "1511111",
    "3313133",
    "1111111",
    ".11111.",
  ],
  candle: [
    "...3...",
    "..353..",
    "...3...",
    "..555..",
    "..515..",
    "..551..",
    ".25552.",
    "2211122",
  ],
  tree: [
    "...3...",
    "..333..",
    "...2...",
    "..222..",
    ".22122.",
    "..222..",
    ".22232.",
    "2222222",
    "...4...",
  ],
  bow: [
    "11...11",
    "111.111",
    "1113111",
    ".11111.",
    "..1.1..",
    ".11.11.",
    "11...11",
  ],
  flake: [
    "...3...",
    ".3.3.3.",
    "..333..",
    "3333333",
    "..333..",
    ".3.3.3.",
    "...3...",
  ],
  cookie: [
    "..333..",
    "..343..",
    "..333..",
    "3333333",
    "..313..",
    "..333..",
    ".33.33.",
    "33...33",
  ],
  gift: [
    ".33.33.",
    ".13331.",
    "1113111",
    "1113111",
    ".22322.",
    ".22322.",
    ".22322.",
  ],
  cane: [
    "..555..",
    ".51115.",
    "51...51",
    "15...15",
    ".....51",
    ".....15",
    ".....51",
    ".....15",
  ],
  star: ["..3..", "..3..", "33333", "..3..", "..3.."],
  camera: [
    "..444....",
    ".4555444.",
    "444444444",
    "455444554",
    "454555454",
    "454555454",
    "455444554",
    "444444444",
  ],
};
export function sprite(ctx, name, x, y, size, colors) {
  const rows = sprites[name];
  rows.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === ".") return;
      ctx.fillStyle = colors[Number(c) - 1];
      ctx.fillRect(x + i * size, y + j * size, size + 0.3, size + 0.3);
    }),
  );
}
function label(ctx, text, x, y, width, size, color, font = "Pixel") {
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 " + size + "px " + font + ", sans-serif";
  const actual = ctx.measureText(text).width;
  if (actual > width)
    ctx.font = "700 " + (size * width) / actual + "px " + font + ", sans-serif";
  ctx.fillText(text, x, y, width);
}
const images = new Map();
function decode(src) {
  if (!images.has(src)) {
    const img = new Image();
    img.src = src;
    images.set(
      src,
      img
        .decode()
        .then(() => img)
        .catch(() => null),
    );
  }
  return images.get(src);
}
export async function renderPrint(room, poses, preview = false) {
  const { design: d, people } = room,
    n = people.length;
  const used = new Set(people.flatMap((p) => p.photos));
  for (const src of images.keys()) if (!used.has(src)) images.delete(src);
  const cols = Math.min(n, d.columns || Math.ceil(Math.sqrt(n * 1.2)));
  const rows = Math.ceil(n / cols);
  const width = 1200,
    gap = 19;
  const cell = Math.floor((width - 116 - (cols - 1) * gap) / cols);
  const rowHeight = cell + gap + (d.names ? 46 : 0);
  const section = rows * rowHeight + (room.poses > 1 ? 42 : 0);
  const height = 164 + section * poses.length + (d.note ? 103 : 66);
  // Limit long strips to a mobile-friendly canvas while keeping square portraits.
  const scale = Math.min(
    preview ? 1 : 1.6,
    7600 / height,
    Math.sqrt(13000000 / (width * height)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / width, canvas.height / height);
  const frame = groupFrames[d.theme];
  const { accent, gold = frame.ink, motif } = frame;
  const rgb = d.color.match(/\w\w/g).map((x) => parseInt(x, 16));
  const light = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 153;
  const ink = light ? "#2f3b37" : "#fff9e9",
    paper = "#fff5df";
  const colors = [accent, "#5bad79", gold, "#644336", paper];
  ctx.fillStyle = d.color;
  ctx.fillRect(0, 0, width, height);
  if (d.decor && frame.trim) {
    const custom = d.color.toLowerCase() !== frame.paper;
    border(
      ctx,
      custom ? { ...frame, paper: d.color, ink } : frame,
      width,
      height,
      true,
    );
  } else if (d.decor) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 10]);
    ctx.strokeRect(23, 23, width - 46, height - 46);
    ctx.setLineDash([]);
    for (let x = 44, i = 0; x < width - 32; x += 38, i++) {
      ctx.fillStyle = [gold, accent, ink, "#84c39d"][i % 4];
      ctx.fillRect(x, 31 + (i % 4 === 1 ? 5 : 0), 12, 13);
    }
    sprite(ctx, motif, 62, 62, 10, colors);
    sprite(ctx, motif, width - 132, 62, 10, colors);
    for (let y = 180; y < height - 70; y += 108) {
      sprite(ctx, "star", 31, y, 3, colors);
      sprite(ctx, "star", width - 46, y, 3, colors);
    }
  }
  label(ctx, d.title, width / 2, 100, width - 300, 79, ink);
  const targets = [];
  const slots = Array.from({ length: n }, (_, i) =>
    people.find((p) => p.place === i),
  );
  for (const [round, pose] of poses.entries()) {
    const sectionY = 164 + section * round;
    if (room.poses > 1)
      label(ctx, "POSE " + (pose + 1), width / 2, sectionY + 10, 380, 31, ink);
    const pictures = await Promise.all(
      slots.map((person) =>
        person?.photos[pose] ? decode(person.photos[pose]) : null,
      ),
    );
    slots.forEach((person, i) => {
      const row = Math.floor(i / cols),
        inRow = Math.min(cols, n - row * cols);
      const x =
        (width - (cell + gap) * inRow + gap) / 2 + (i % cols) * (cell + gap);
      const y = sectionY + row * rowHeight + (room.poses > 1 ? 42 : 0);
      ctx.fillStyle = paper;
      ctx.fillRect(x, y, cell, cell + (d.names ? 46 : 0));
      const img = pictures[i];
      if (img) ctx.drawImage(img, x + 7, y + 7, cell - 14, cell - 14);
      else {
        ctx.fillStyle = person ? "#eadfce" : "#f7ecd8";
        ctx.fillRect(x + 8, y + 8, cell - 16, cell - 16);
        const unit = Math.min(cell / 29, 15);
        sprite(
          ctx,
          "camera",
          x + cell / 2 - 4.5 * unit,
          y + cell * 0.44 - 4 * unit,
          unit,
          [accent, "", gold, "#c9b59e", paper],
        );
        label(
          ctx,
          person ? "Waiting" : "Spot " + (i + 1),
          x + cell / 2,
          y + cell * 0.72,
          cell - 22,
          Math.min(42, cell * 0.14),
          "#80644f",
        );
      }
      if (d.names)
        label(
          ctx,
          person?.name || "—",
          x + cell / 2,
          y + cell + 17,
          cell - 20,
          31,
          "#533e37",
          "DM",
        );
      if (d.decor)
        photoCorners(ctx, frame, x, y, cell, cell + (d.names ? 46 : 0));
      targets.push({
        left: (100 * x) / width,
        top: (100 * y) / height,
        width: (100 * cell) / width,
        height: (100 * cell) / height,
      });
    });
  }
  if (d.note)
    label(ctx, d.note, width / 2, height - 68, width - 148, 37, ink, "DM");
  if (d.decor && !frame.trim) {
    sprite(ctx, "star", 66, height - 79, 5, colors);
    sprite(ctx, "star", width - 91, height - 79, 5, colors);
  }
  return { canvas, targets };
}
