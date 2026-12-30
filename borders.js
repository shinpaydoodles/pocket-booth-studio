import { emblem } from "./illustrations.js";

function line(ctx, color, width, x, y, x2, y2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function circle(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Draw each edge in the same coordinate system, from the paper edge inward.
// Distribute whole repeats across the span so the last motif is never clipped.
function band(ctx, f, length, depth, side) {
  const { trim, ink, accent, paper } = f;
  const unit = depth / 21;
  const span = length / unit;
  ctx.save();
  ctx.scale(unit, unit);
  const rule = (y, width = 1, color = ink) =>
    line(ctx, color, width, 0, y, span, y);
  const repeat = (step, draw) => {
    const n = Math.max(1, Math.round(span / step));
    const size = span / n;
    for (let i = 0; i < n; i++) draw((i + 0.5) * size, i, size);
  };
  const party = [accent, "#fecc56", "#f5787c", "#41b8ad"];
  switch (trim) {
    case "scallops":
    case "clouds":
      repeat(12, (x) => circle(ctx, accent, x, 0, 7.8));
      repeat(12, (x) => circle(ctx, paper, x, 0, 4.6));
      break;
    case "peaks":
    case "flags":
      repeat(14, (x, i, s) => {
        ctx.fillStyle = trim === "flags" ? party[i % 4] : accent;
        ctx.beginPath();
        ctx.moveTo(x - s / 2, 0);
        ctx.lineTo(x + s / 2, 0);
        ctx.lineTo(x, 8);
        ctx.fill();
      });
      break;
    case "rail":
      rule(2, 1.5);
      rule(6, 1.5);
      repeat(7, (x) => line(ctx, ink, 2, x, 0, x, 8));
      break;
    case "dots":
      repeat(8, (x, i) => circle(ctx, i % 2 ? accent : "#fffaf0", x, 4, 2.3));
      break;
    case "checks":
      repeat(7, (x, i, s) => {
        ctx.fillStyle = accent;
        ctx.fillRect(x - s / 2, i % 2 ? 0 : 4, s, 4);
      });
      break;
    case "vine":
      rule(5, 0.75, accent);
      repeat(10, (x, i) => {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.ellipse(x, i % 2 ? 3.5 : 6.5, 4, 1.45, i % 2 ? 0.4 : -0.4, 0, 7);
        ctx.fill();
      });
      break;
    case "waves":
      repeat(13, (x, _, s) => {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(x, 0, s / 2, 0, Math.PI);
        ctx.stroke();
      });
      break;
    case "confetti":
    case "stars":
      repeat(9, (x, i) => {
        const y = 3 + ((i * 7) % 5);
        const c = trim === "stars" ? (i % 2 ? accent : ink) : party[i % 4];
        if (trim === "stars") {
          circle(ctx, c, x, y, 1.2);
          if (i % 3 === 0) {
            line(ctx, c, 1, x - 3, y, x + 3, y);
            line(ctx, c, 1, x, y - 3, x, y + 3);
          }
        } else
          line(
            ctx,
            c,
            2,
            x - 1.4,
            y + (i % 2 ? 2 : -2),
            x + 1.4,
            y + (i % 2 ? -2 : 2),
          );
      });
      break;
    case "lace":
      rule(3, 0.8, accent);
      repeat(6, (x) => circle(ctx, accent, x, 6, 1.1));
      break;
    case "airmail":
      repeat(15, (x, i) =>
        line(ctx, i % 2 ? ink : accent, 8, x - 2, 7, x + 2, -1),
      );
      rule(9, 0.7);
      break;
    case "deco":
      rule(3, 1.5);
      rule(7, 0.65, accent);
      repeat(24, (x) => {
        line(ctx, ink, 1, x - 6, 0, x, 7);
        line(ctx, ink, 1, x, 7, x + 6, 0);
      });
      break;
    case "tile":
      rule(2, 2);
      rule(17, 0.75);
      repeat(18, (x) => emblem(ctx, f, x, 9.5, 12));
      break;
    case "album":
      rule(4, 1, accent);
      ctx.setLineDash([2, 3]);
      rule(8, 0.6);
      ctx.setLineDash([]);
      break;
    case "ribbon":
      rule(3, 6);
      rule(8, 1.5, accent);
      break;
    case "pinstripe":
      rule(4, 1.4, accent);
      rule(7, 0.6, ink);
      rule(16, 0.6, accent);
      break;
  }
  if (!["tile", "album", "deco", "pinstripe"].includes(trim)) {
    repeat(side ? 34 : 38, (x, i) => {
      if (i % 2 === 0) emblem(ctx, f, x, 13, 11.5, side ? -Math.PI / 2 : 0);
      else circle(ctx, ink, x, 13, 1.45);
    });
  }
  ctx.restore();
}

export function border(ctx, f, w, h, group = false) {
  const edge = group ? 48 : 21;
  const foot = group ? 52 : 43;
  const length = h - edge - foot;
  ctx.save();
  band(ctx, f, w, edge, false);
  for (const right of [false, true]) {
    ctx.save();
    ctx.translate(right ? w : 0, edge);
    if (!right) ctx.scale(-1, 1);
    ctx.rotate(Math.PI / 2);
    band(ctx, f, length, edge, true);
    ctx.restore();
  }
  if (group) {
    for (const x of [96, w - 96]) emblem(ctx, f, x, 103, 86);
    ctx.translate(0, h - edge);
    band(ctx, f, w, edge, false);
  } else {
    const middle = h - foot / 2;
    const end = w / 2 - 22;
    for (const right of [false, true]) {
      ctx.save();
      if (right) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      line(ctx, f.ink, 1, 12, middle, end, middle);
      circle(ctx, f.ink, end, middle, 2);
      if (f.collection === "Timeless" || f.trim === "lace") {
        line(ctx, f.accent, 0.65, 18, middle + 4, end - 5, middle + 4);
        line(ctx, f.accent, 0.65, 18, middle - 4, end - 5, middle - 4);
      } else {
        for (const [i, color] of [f.ink, f.accent, f.ink].entries())
          circle(ctx, color, 16 + i * 6, middle - 5, 1.3);
      }
      ctx.restore();
    }
    emblem(ctx, f, w / 2, middle, 30);
  }
  ctx.restore();
}

export function photoCorners(ctx, frame, x, y, w, h) {
  if (frame.trim !== "album") return;
  const size = Math.min(w, h) * 0.085;
  for (const dx of [0, w])
    for (const dy of [0, h]) {
      ctx.save();
      ctx.translate(x + dx, y + dy);
      ctx.scale(dx ? -1 : 1, dy ? -1 : 1);
      ctx.fillStyle = frame.ink;
      ctx.beginPath();
      ctx.moveTo(-5, -5);
      ctx.lineTo(size, -5);
      ctx.lineTo(size, -2);
      ctx.lineTo(-2, -2);
      ctx.lineTo(-2, size);
      ctx.lineTo(-5, size);
      ctx.fill();
      ctx.restore();
    }
}
