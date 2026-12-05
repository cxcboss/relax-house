export const inks = [
  "#df8265",
  "#80b5a0",
  "#e2b867",
  "#8caec5",
  "#ba95b3",
  "#e2a385",
];
export const paper = "#fff3d8",
  dark = "#36564c",
  tau = Math.PI * 2;
export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
export function shade(c, n) {
  const v = parseInt(c.slice(1), 16);
  return (
    "rgb(" +
    [16, 8, 0].map((s) => Math.round(clamp(((v >> s) & 255) + n, 0, 255))) +
    ")"
  );
}
export function grad(c, x, y, w, h, ...colors) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function rect(c, x, y, w, h, r, fill, stroke) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1;
    c.stroke();
  }
}
export function oval(c, x, y, rx, ry, fill) {
  if (rx <= 0 || ry <= 0) return;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = fill;
  c.fill();
}
export function line(c, pts, color, width = 2) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = width;
  c.stroke();
}
export function shape(c, pts, fill, edge) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = 0.8;
    c.stroke();
  }
}
export function bead(c, x, y, r, col) {
  const g = c.createRadialGradient(
    x - r * 0.34,
    y - r * 0.5,
    r * 0.05,
    x + r * 0.12,
    y + r * 0.08,
    r * 1.1,
  );
  g.addColorStop(0, shade(col, 65));
  g.addColorStop(0.34, shade(col, 23));
  g.addColorStop(0.76, col);
  g.addColorStop(1, shade(col, -45));
  oval(c, x, y, r, r, g);
  oval(c, x - r * 0.33, y - r * 0.45, r * 0.19, r * 0.1, "#ffffffaa");
}
export function base(c, x, y, w, h, r, col, d = 5) {
  rect(c, x + 1, y + d + 3, w, h, r, "#374c3924");
  rect(c, x, y + d, w, h, r, shade(col, -35));
  rect(
    c,
    x,
    y,
    w,
    h,
    r,
    grad(c, x, y, w * 0.35, h, shade(col, 26), col, shade(col, -8)),
    shade(col, 36),
  );
}
export function screw(c, x, y) {
  bead(c, x, y, 3.3, "#c8ac78");
  line(
    c,
    [
      [x - 1.3, y + 1],
      [x + 1.3, y - 1],
    ],
    "#947a53",
    0.9,
  );
}
export function gear(c, x, y, r, col, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const pts = [];
  for (let i = 0; i < 48; i++) {
    let a = (i * tau) / 48,
      k = i % 4 === 1 || i % 4 === 2 ? r : r * 0.81;
    pts.push([Math.cos(a) * k, Math.sin(a) * k]);
  }
  c.translate(0, 2);
  shape(c, pts, shade(col, -30));
  c.translate(0, -2);
  shape(
    c,
    pts,
    grad(c, -r, -r, r * 2, r * 2, shade(col, 35), col, shade(col, -16)),
  );
  oval(c, 0, 0, r * 0.46, r * 0.46, shade(col, -15));
  bead(c, 0, 0, r * 0.23, "#e4cd93");
  c.restore();
}
export function flower(c, x, y, r, col) {
  for (let i = 0; i < 6; i++) {
    let a = (i * tau) / 6;
    bead(
      c,
      x + Math.cos(a) * r * 0.52,
      y + Math.sin(a) * r * 0.52,
      r * 0.39,
      col,
    );
  }
  bead(c, x, y, r * 0.31, "#e2b867");
}
export function sprig(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  line(
    c,
    [
      [0, 0],
      [-4, -14],
      [2, -38],
    ],
    "#668e70",
    2,
  );
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(-2, -7 - i * 6);
    c.rotate(i % 2 ? 0.7 : -0.7);
    oval(c, i % 2 ? 4 : -4, -4, 4, 9, i % 2 ? "#92b29a" : "#6f977d");
    c.restore();
  }
  c.restore();
}
export function scenery(c, x, y, w, h, v) {
  const skies = ["#b8d6cc", "#e0c4a7", "#aebfd2"];
  rect(c, x, y, w, h, 6, grad(c, x, y, 0, h, skies[v], paper));
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 6);
  c.clip();
  oval(c, x + w * (0.72 - 0.17 * v), y + h * 0.29, 15, 15, "#ffedbd");
  for (let i = 0; i < 3; i++) {
    let px = x + w * (0.14 + i * 0.41),
      py = y + h * (0.27 + (i % 2) * 0.13);
    oval(c, px, py, 13, 4, "#fffbeaab");
    oval(c, px + 7, py - 3, 7, 5, "#fffbeaab");
  }
  for (let j = 0; j < 3; j++) {
    c.beginPath();
    c.moveTo(x, y + h);
    for (let i = 0; i <= 60; i++) {
      let px = i / 60;
      c.lineTo(
        x + w * px,
        y + h * (0.59 + j * 0.14 + 0.12 * Math.sin(px * 7 + j * 2 + v)),
      );
    }
    c.lineTo(x + w, y + h);
    c.closePath();
    c.fillStyle = ["#9fbca3", "#7caa90", "#558272"][j];
    c.fill();
  }
  const hx = x + w * (0.32 + v * 0.13),
    hy = y + h * 0.72;
  rect(c, hx - 11, hy - 13, 22, 17, 2, "#fff0cc");
  shape(
    c,
    [
      [hx - 15, hy - 13],
      [hx, hy - 27],
      [hx + 15, hy - 13],
    ],
    "#c67857",
  );
  rect(c, hx - 2, hy - 5, 5, 9, 1, "#937558");
  for (let i = 0; i < 12; i++)
    sprig(
      c,
      x + (((i * 47 + 11) % 100) / 100) * w,
      y + h + 7,
      0.29 + (i % 3) * 0.15,
    );
  c.restore();
}
export function stageBack(c, v) {
  const tones = ["#c9dbcd", "#e6d3c2", "#ccd5df"];
  c.clearRect(0, 0, 420, 330);
  c.fillStyle = grad(
    c,
    0,
    0,
    350,
    330,
    shade(tones[v], 17),
    tones[v],
    shade(tones[v], -10),
  );
  c.fillRect(0, 0, 420, 330);
  for (let i = 0; i < 470; i++) {
    let x = (i * 137.51) % 420,
      y = (i * 57.31) % 330;
    oval(c, x, y, 0.7, 0.5, "#ffffff55");
  }
  c.save();
  c.translate(20, -6);
  c.rotate(-0.63);
  sprig(c, 0, 56, 1.5);
  sprig(c, 16, 44, 1);
  c.restore();
  c.save();
  c.translate(405, 308);
  c.rotate(1);
  sprig(c, 0, 0, 1.5);
  c.restore();
  oval(c, 215, 271, 179, 23, "#435d4523");
  base(c, 22, 39, 376, 247, 23, "#bc956f", 10);
  for (let i = 0; i < 9; i++) {
    c.strokeStyle = "#a57c553c";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(47, 279 + i);
    c.bezierCurveTo(128, 273 + i, 285, 285 + i, 374, 277 + i);
    c.stroke();
  }
  rect(c, 31, 47, 358, 230, 17, "#9c8064");
  rect(
    c,
    33,
    49,
    354,
    210 + 17,
    16,
    grad(c, 33, 49, 220, 220, "#fbf4df", "#eee6ce", "#dfd6be"),
  );
  for (let i = 0; i < 340; i++)
    oval(
      c,
      43 + ((i * 87.71) % 334),
      58 + ((i * 41.63) % 205),
      0.7,
      0.42,
      "#a89b8133",
    );
  screw(c, 34, 53);
  screw(c, 385, 53);
  screw(c, 34, 270);
  screw(c, 385, 270);
  base(c, 162, 277, 96, 13, 3, "#d1b27d", 1);
  screw(c, 168, 283);
  screw(c, 252, 283);
  c.fillStyle = "#695f46";
  c.font = "700 6.5px monospace";
  c.textAlign = "center";
  c.fillText("L I T T L E   T O Y S", 210, 285.5);
  c.textAlign = "left";
}
export function ring(c, p, t, r = 17) {
  const k = (Math.sin(t * 3) + 1) / 2;
  c.beginPath();
  c.ellipse(p.x, p.y, r + 3 * k, r * 0.68 + 2 * k, 0, 0, tau);
  c.strokeStyle = "rgba(173,98,60," + (0.42 + 0.28 * k) + ")";
  c.lineWidth = 2;
  c.setLineDash([3, 4]);
  c.stroke();
  c.setLineDash([]);
}
export function stamp(c, id, v = 0) {
  const col = inks[(id + v) % 6];
  c.save();
  c.translate(1, 1);
  oval(c, 0, 11, 17, 4, "#39574922");
  switch (id) {
    case 0:
      for (let i = 0; i < 3; i++) {
        base(c, -14 + i * 9, -8 - i * 2, 8, 18, 2, inks[(i + v) % 6], 2);
        oval(c, -10 + i * 9, -4 - i * 2, 1.2, 1.2, paper);
      }
      break;
    case 1:
      base(c, -16, -12, 32, 23, 3, "#bfa17a");
      scenery(c, -13, -10, 26, 18, v);
      break;
    case 2:
      base(c, -15, -12, 30, 23, 4, col, 2);
      flower(c, -2, 0, 8, "#ffceb5");
      shape(
        c,
        [
          [5, -12],
          [15, -12],
          [15, -2],
        ],
        "#fffbe8",
      );
      break;
    case 3:
      for (let i = 0; i < 4; i++)
        base(c, -15 + i, -9 + i * 5, 29 - i * 2, 5, 2, inks[(i + v) % 6], 2);
      break;
    case 4:
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 3; i++) bead(c, -11 + i * 10, -5 + j * 10, 6, col);
      break;
    case 5:
      base(c, -14, -6, 28, 15, 4, col);
      for (let i = 0; i < 3; i++)
        bead(c, -8 + i * 8, -5, 4.5, inks[(i + v) % 6]);
      break;
    case 6:
      for (let i = 0; i < 4; i++) {
        base(c, -14 + i * 7, -8, 5, 19, 1, inks[(i + v) % 6], 1);
        shape(
          c,
          [
            [-14 + i * 7, -8],
            [-11.5 + i * 7, -14],
            [-9 + i * 7, -8],
          ],
          "#cfaa7c",
        );
      }
      break;
    case 7:
      line(
        c,
        [
          [-15, 8],
          [-7, -5],
          [2, 4],
          [15, -7],
        ],
        "#b39563",
        5,
      );
      bead(c, -3, -5, 7, col);
      break;
    case 8:
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(0, 7 - i * 3, 10, 3, 0.1, 0, tau);
        c.strokeStyle = shade(col, -20);
        c.lineWidth = 2;
        c.stroke();
      }
      bead(c, 0, -10, 7, col);
      break;
    case 9:
      oval(c, 0, 1, 17, 12, "#c3a281");
      for (let i = 0; i < 3; i++)
        bead(c, -8 + i * 7, 1 - (i % 2) * 6, 5, inks[(i + v) % 6]);
      break;
    case 10:
      base(c, -12, 2, 24, 9, 3, "#c79766", 2);
      flower(c, 0, -2, 12, col);
      bead(c, 1, -9, 4, "#cc6852");
      break;
    case 11:
      gear(c, 0, 0, 15, col, v * 0.27);
      break;
  }
  c.restore();
}
export function icon(canvas, id, v = 0) {
  canvas.width = 90;
  canvas.height = 72;
  const c = canvas.getContext("2d");
  c.translate(45, 36);
  c.scale(1.95, 1.95);
  stamp(c, id, v);
}
