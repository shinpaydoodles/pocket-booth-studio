// Each emblem is drawn on a 24-unit square at the resolution of the print.
const art = {
  teddy({ dot, path }) {
    for (const x of [5, 19]) {
      dot(x, 6, 4.6, "#9c5937");
      dot(x, 6, 2.6, "#f6a492");
    }
    dot(12, 13, 10, "#c88046");
    dot(12, 16, 5.5, "#ffe3b7");
    for (const x of [8, 16]) dot(x, 11, 1.25, "#40272a");
    path("#40272a", "M9.7 14 Q12 12.3 14.3 14 Q12 18 9.7 14");
    path(null, "M9 17 Q10 19 12 16 Q14 19 15 17", "#593431", 1);
  },
  dino({ path, dot }) {
    path("#f69a45", "M3 18L1 13L5 14L3 9L8 10L7 4L12 6L14 1L17 6");
    path(
      "#237863",
      "M1 22Q3 21 5 13Q6 3 14 4Q20 4 20 10Q24 11 23 16Q22 19 13 18L12 22Z",
    );
    path("#9dd96c", "M6 22L10 15Q14 17 23 14Q24 20 14 19L13 22Z");
    dot(14, 10, 2.4, "#fffdeb");
    dot(14.5, 10, 1.3, "#142b43");
    dot(20, 13, 0.8, "#142b43");
    for (const [x, y] of [
      [7, 15],
      [9, 11],
      [6, 18],
    ])
      dot(x, y, 1, "#b4df70");
  },
  rocket({ path, dot }) {
    path("#ffb438", "M4 15L1 23L10 20L11 15Z");
    path("#ff684c", "M4 15L2 11L10 9L15 14L13 22L9 20Z");
    path("#fff1d2", "M5 14Q9 2 22 2Q22 15 10 19Z");
    path("#ef5256", "M14 3.6Q18 2 22 2Q22 6 20.5 10Z");
    dot(13.5, 10.5, 3.3, "#39548b");
    dot(13.5, 10.5, 2.1, "#75d4ed");
  },
  cat({ dot, path }) {
    path("#544364", "M2 15L3 2L9 7Q12 6 15 7L21 2L22 15Q22 22 12 22Q2 22 2 15");
    path("#ffadac", "M5 6L8 9L5 10ZM19 6L16 9L19 10Z");
    for (const x of [8, 16]) {
      dot(x, 13, 1.7, "#fff5ac");
      dot(x, 13, 0.8, "#34263d");
    }
    path("#ffadac", "M10 15H14L12 17Z");
    path(
      null,
      "M1 15L6 16M1 19L6 18M23 15L18 16M23 19L18 18M9 17Q10 19 12 17Q14 19 15 17",
      "#fff5df",
      1,
    );
  },
  rainbow({ path, dot }) {
    ["#f36565", "#ffad3a", "#ffdc71", "#52bb98", "#7866c1"].forEach((c, i) => {
      const r = 11 - 1.85 * i;
      path(null, `M${12 - r} 16A${r} ${r} 0 0 1 ${12 + r} 16`, c, 2);
    });
    for (const x of [5, 19])
      for (const s of [-1, 0, 1])
        dot(x + s * 2.3, 17 + Math.abs(s), 2.8, "#fffdf9");
  },
  train({ path, dot }) {
    path("#2c5779", "M1 4H12V6H1ZM15 5H21V8H15ZM16 8H20V14H16ZM1 16H23V19H1Z");
    path("#e84e3c", "M2 6H11V11H22V16H2Z");
    path("#ffd377", "M4 8H9V12H4ZM20 12H23V15H20Z");
    for (const [x, r] of [
      [6, 4],
      [16, 3],
      [22, 2],
    ]) {
      dot(x, 19, r, "#2c4058");
      dot(x, 19, r * 0.48, "#ffe38d");
    }
    dot(18, 3, 1.4, "#fff");
    dot(14, 1.5, 1.2, "#fff");
  },
  rose({ path, dot }) {
    path(
      "#417356",
      "M12 18Q1 20 1 10Q9 9 12 18Q15 9 23 11Q22 21 12 18M12 15Q18 15 18 23Q12 22 12 15",
    );
    dot(12, 10, 8, "#b73d54");
    path(
      "#f19396",
      "M5 7Q10 0 17 5Q7 3 10 12Q7 11 5 7M20 9Q18 17 9 16Q17 15 16 9",
    );
    path(null, "M11 10Q10 6 14 8Q17 11 12 13", "#ffccac", 1.4);
  },
  daisy({ dot, ctx }) {
    ctx.translate(12, 12);
    for (let i = 0; i < 8; i++) {
      dot(0, -7, 3.9, "#fffef1");
      ctx.rotate(Math.PI / 4);
    }
    dot(0, 0, 5, "#f2a32d");
    dot(-1, -1, 3.4, "#ffcf48");
  },
  lemon({ path, dot }) {
    path("#357556", "M12 7Q13 0 22 1Q22 9 12 7M12 7Q10 0 4 2Q4 7 12 7");
    path("#ef9b1d", "M2 17Q1 10 10 7Q20 3 23 7L22 11Q20 20 9 21L3 22Z");
    path("#ffdb4e", "M2 16Q1 9 10 6Q20 3 23 7Q18 18 9 19L3 21Z");
    for (const x of [6, 9, 12]) dot(x, 14 - x * 0.4, 1, "#fffbe1");
  },
  alpine({ path, dot }) {
    dot(17, 7, 5, "#ee9256");
    path("#356577", "M0 21L10 3L22 21Z");
    path("#fffcdf", "M5 12L10 3L16 12L11 9L9 12L8 10Z");
    path("#155144", "M16 21L19 15H17L20 9L23 15H21L24 21Z");
  },
  sail({ path }) {
    path("#fff9e4", "M2 15L12 1V15ZM14 15V5L22 15Z");
    path("#dd5140", "M1 16H23L19 20H5Z M14 1L21 3L14 4Z");
    path(null, "M1 22Q4 20 7 22T13 22T19 22T25 22", "#92e7dc", 1.5);
  },
  butterfly({ path, ctx, dot }) {
    for (let i = 0; i < 2; i++) {
      path("#76409a", "M12 14Q11 3 2 2Q-1 11 6 14Q0 19 6 22Q11 23 12 14");
      path("#d080d5", "M10 13Q9 7 4 6Q3 11 10 13");
      dot(7, 18, 2.3, "#ffba89");
      ctx.translate(24, 0);
      ctx.scale(-1, 1);
    }
    path(null, "M12 19V10L9 5M12 10L15 5", "#4e325e", 1.45);
  },
  cake({ path, dot }) {
    path("#ea964c", "M2 12H22V21H2Z");
    path("#fff6de", "M2 15H22V17H2ZM5 6H7V11H5ZM11 5H13V11H11ZM17 6H19V11H17Z");
    path(
      "#ff799a",
      "M1 14V11Q1 9 4 9H20Q23 9 23 11V14Q20 16 18 12Q15 16 12 12Q9 16 6 12Q4 16 1 14M1 21H23V23H1Z",
    );
    for (const x of [6, 12, 18]) dot(x, x === 12 ? 2.5 : 4, 1.6, "#ffcf42");
  },
  balloons({ ctx, path, dot }) {
    path(null, "M5 10L11 22L19 10M12 9V23", "#8a405b", 1.1);
    for (const [x, y, c] of [
      [5, 10, "#fb545d"],
      [19, 10, "#299ca4"],
      [12, 6, "#ffb631"],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, 4.9, 6, 0, 0, 7);
      ctx.fill();
      dot(x - 1.5, y - 2, 1.4, "#fff7d6");
    }
  },
  disco({ ctx, dot, path }) {
    dot(12, 13, 10.5, "#3b2059");
    dot(12, 13, 10, "#c3abfa");
    ctx.clip();
    for (let y = 3; y < 23; y += 4)
      for (let x = 2; x < 22; x += 4) {
        ctx.fillStyle = ["#fff9ff", "#7c67b5", "#ffc9dc", "#63c4cd"][
          ((x + y * 3) % 7) % 4
        ];
        ctx.fillRect(x, y, 3.4, 3.4);
      }
    path("#ffffff", "M8 4L10 9L15 10L10 11L8 16L7 11L2 10L7 9Z");
  },
  grad({ path, dot }) {
    path("#354477", "M5 11H19V19Q12 23 5 19Z");
    path("#192447", "M0 9L12 3L24 9L12 15Z");
    path(null, "M12 9L21 12V19", "#eb9a19", 1.4);
    dot(21, 19, 1.9, "#e39612");
  },
  fireworks({ ctx, path, dot }) {
    ctx.translate(12, 12);
    for (let i = 0; i < 12; i++) {
      const c = ["#ffca56", "#ef737e", "#8cdad2"][i % 3];
      path(null, "M0 3V7", c, 1.5);
      dot(0, i % 2 ? 9 : 11, 1, c);
      ctx.rotate(Math.PI / 6);
    }
    dot(0, 0, 1.8, "#fff3ab");
  },
  rings({ path }) {
    path(
      null,
      "M14 14A6.3 6.3 0 1 1 1.4 14A6.3 6.3 0 1 1 14 14",
      "#c08a31",
      2.4,
    );
    path(
      null,
      "M22.5 14A6.3 6.3 0 1 1 9.9 14A6.3 6.3 0 1 1 22.5 14",
      "#e6b54a",
      2.4,
    );
    path("#9a5c21", "M12 0L13.2 3L16 4L13.2 5L12 8L10.8 5L8 4L10.8 3Z");
  },
  fan({ path, ctx, ink }) {
    ctx.translate(12, 21);
    for (let i = -3; i <= 3; i++) {
      ctx.save();
      ctx.rotate(i * 0.35);
      path(null, `M0 0L-2 -11L0 ${-18 + Math.abs(i) * 2.3}L2 -11Z`, ink, 1);
      ctx.restore();
    }
  },
  porcelain({ ctx, path, dot, ink }) {
    ctx.translate(12, 12);
    for (let i = 0; i < 4; i++) {
      path(ink, "M0 -2Q-6 -8 0 -12Q6 -8 0 -2M3 -3Q4 -8 9 -9Q8 -4 3 -3");
      dot(0, -7, 1.4, "#fffef3");
      ctx.rotate(Math.PI / 2);
    }
    dot(0, 0, 2, ink);
  },
  letter({ path }) {
    path("#fffbed", "M1 5H23V20H1Z", "#36547a", 1.5);
    path(null, "M1 5L12 14L23 5M1 20L9 12M23 20L15 12", "#36547a", 1.2);
    path("#ce453d", "M12 16Q4 10 9 9Q11 8 12 10Q14 7 16 10Q18 12 12 16");
  },
  lens({ dot, path, ink }) {
    path(ink, "M1 6H6L8 3H15L17 6H23V20H1Z");
    dot(12, 13, 6, "#f1e5cd");
    dot(12, 13, 4.5, ink);
    dot(10, 11, 1.7, "#fff");
    path("#e7aa56", "M18 8H21V10H18Z");
  },
  olive({ ctx, path, ink }) {
    path(null, "M3 23Q12 13 19 5", ink, 1);
    for (const [x, y] of [
      [6, 20],
      [11, 15],
      [16, 9],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      path(ink, "M0 0Q-6 -5 -2 -10Q2 -6 0 0M0 0Q4 -4 9 -2Q5 2 0 0");
      ctx.restore();
    }
    path(ink, "M17 8Q16 2 23 0Q23 6 17 8");
  },
  compass({ path, dot, ink, paper }) {
    dot(12, 12, 9, ink);
    dot(12, 12, 8, paper);
    path(ink, "M12 0L14 10L24 12L14 14L12 24L10 14L0 12L10 10Z");
    dot(12, 12, 2, paper);
  },
};

const paths = new Map();
export function emblem(ctx, frame, x, y, size, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size / 24, size / 24);
  ctx.translate(-12, -12);
  ctx.lineCap = ctx.lineJoin = "round";
  function path(fill, d, stroke, weight) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const shape = paths.get(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke(shape);
    }
  }
  function dot(cx, cy, r, fill) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  art[frame.motif]({ ctx, dot, path, ink: frame.ink, paper: frame.paper });
  ctx.restore();
}
