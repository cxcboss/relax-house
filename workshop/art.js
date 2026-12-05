export const TAU = Math.PI * 2,
  brass = ["#fff0ac", "#dba153", "#8b512c", "#ffe2a0"],
  jade = ["#c4e2bf", "#73a894", "#355d55", "#b7d6ab"],
  coral = ["#ffcaba", "#d87b69", "#7d4344", "#f4ac90"];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function line(c, x, y, X, Y, color, width = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.stroke();
}
export function gradient(c, x, y, X, Y, colors) {
  const g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function plate(c, x, y, w, h, r, colors, depth = 4) {
  c.fillStyle = colors[2];
  c.beginPath();
  c.roundRect(x, y + depth, w, h, r);
  c.fill();
  c.fillStyle = gradient(c, x, y, x + w * 0.37, y + h, colors);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
  c.strokeStyle = "#fff0c066";
  c.lineWidth = 1;
  c.stroke();
}
export function disc(c, x, y, r, colors = brass) {
  let g = c.createRadialGradient(x - r * 0.37, y - r * 0.45, 0, x, y, r);
  colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
export function ring(c, x, y, r, col, width) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.strokeStyle = col;
  c.lineWidth = width;
  c.stroke();
}
export function txt(
  c,
  x,
  y,
  s,
  size = 13,
  color = "#f5deae",
  align = "center",
) {
  c.font = "600 " + size + "px system-ui, sans-serif";
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(s, x, y);
}
export function star(c, x, y, r, col = "#f6d581") {
  c.save();
  c.translate(x, y);
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    let a = (i * Math.PI) / 4,
      v = i % 2 ? r * 0.25 : r;
    c.lineTo(Math.cos(a) * v, Math.sin(a) * v);
  }
  c.closePath();
  c.fill();
  c.restore();
}
export function screw(c, x, y, r = 4) {
  disc(c, x, y, r, brass);
  line(
    c,
    x - r * 0.47,
    y + r * 0.45,
    x + r * 0.47,
    y - r * 0.45,
    "#674c37",
    1.4,
  );
}
function seeded(i) {
  let a = Math.sin(i * 78.233) * 43758.5453;
  return a - Math.floor(a);
}
export function background(theme) {
  let cv = document.createElement("canvas");
  cv.width = cv.height = 800;
  const c = cv.getContext("2d");
  c.scale(2, 2);
  plate(c, 6, 9, 388, 377, 26, ["#e3b373", "#82522f", "#4e3327", "#aa7644"], 6);
  for (let i = 0; i < 25; i++) {
    let r = seeded(i) * 4;
    line(c, 25, 14 + r + i * 0.17, 375, 14 + r + i * 0.17, "#50271540", 0.6);
  }
  plate(
    c,
    16,
    20,
    368,
    354,
    18,
    ["#cab88c", "#617264", "#3d5149", "#ab9468"],
    3,
  );
  const palettes = [
    ["#547165", "#1c3936", "#253a32"],
    ["#446269", "#183837", "#21332d"],
    ["#414f65", "#223044", "#302d36"],
    ["#4e7466", "#27423e", "#243e33"],
    ["#526259", "#233834", "#29332c"],
  ];
  let colors = palettes[theme];
  c.fillStyle = gradient(c, 40, 20, 295, 370, colors);
  c.beginPath();
  c.roundRect(20, 24, 360, 347, 15);
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 6300; i++) {
    let x = 20 + seeded(i * 3) * 360,
      y = 24 + seeded(i * 3 + 1) * 348;
    c.fillStyle = i % 2 ? "#ffefc013" : "#08191122";
    c.fillRect(x, y, 0.7 + seeded(i + 2) * 2, 0.7);
  }
  for (let i = 0; i < 15; i++) {
    line(c, 29, 38 + i * 22, 371, 38 + i * 22, "#fff1c309", 0.7);
  }
  c.restore();
  for (const x of [29, 371]) for (const y of [33, 361]) screw(c, x, y, 3.5);
  return cv;
}
export function label(c, s) {
  txt(c, 200, 47, s, 11, "#e0c995");
  line(c, 58, 47, 102, 47, "#bda47972", 1);
  line(c, 298, 47, 342, 47, "#bda47972", 1);
}
export function cog(c, x, y, r, angle = 0, pal = brass) {
  const teeth = Math.round(r);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  function path(k) {
    c.beginPath();
    for (let i = 0; i < teeth * 4; i++) {
      const a = (i / (teeth * 4)) * TAU,
        rad = (i % 4 === 1 || i % 4 === 2 ? r + 1.4 : r - 1.6) * k;
      c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
  }
  c.save();
  c.translate(1.5, 3);
  path(1);
  c.fillStyle = "#121e1b";
  c.fill();
  c.restore();
  path(1);
  c.fillStyle = gradient(c, -r, -r, r, r, pal);
  c.fill();
  c.strokeStyle = "#ffefc685";
  c.lineWidth = 0.9;
  c.stroke();
  ring(c, 0, 0, r * 0.78, pal[2], 1);
  for (let i = 0; i < 5; i++) {
    let a = (TAU * i) / 5;
    disc(c, Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54, r * 0.15, [
      "#1c302c",
      "#37473c",
      "#8d795c",
    ]);
  }
  screw(c, 0, 0, r * 0.17);
  c.restore();
}
export function moon(c, x, y, r) {
  c.fillStyle = "#ffdda1";
  c.beginPath();
  c.arc(x, y, r, 0.42 * Math.PI, 1.68 * Math.PI);
  c.quadraticCurveTo(x - r * 0.45, y + r * 0.13, x + r * 0.25, y + r * 0.97);
  c.fill();
}
export function scene(c, x, y, w, h, kind = 0) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 10);
  c.clip();
  c.fillStyle = gradient(c, x, y, x + w * 0.25, y + h, [
    "#172a43",
    "#396071",
    "#c59576",
  ]);
  c.fillRect(x, y, w, h);
  moon(c, x + w * 0.75, y + h * 0.22, w * 0.09);
  for (let i = 0; i < 26; i++)
    star(
      c,
      x + seeded(i + 30) * w,
      y + seeded(i + 80) * h * 0.65,
      i % 5 === 0 ? 2.7 : 1.2,
    );
  for (let j = 0; j < 2; j++) {
    c.beginPath();
    c.moveTo(x, y + h);
    for (let i = 0; i <= 24; i++)
      c.lineTo(
        x + (i * w) / 24,
        y +
          h * (0.58 + j * 0.19) -
          Math.sin(i * 0.38 + kind + j) * h * 0.095 -
          seeded(i + 6) * h * 0.05,
      );
    c.lineTo(x + w, y + h);
    c.fillStyle = j ? "#1b373b" : "#385453";
    c.fill();
  }
  for (let i = 0; i < 6; i++) {
    let bx = x + w * (0.05 + i * 0.13),
      by = y + h * (0.58 + seeded(i) * 0.15),
      s = w * 0.09;
    c.fillStyle = "#293e43";
    c.fillRect(bx, by, s, h * 0.21);
    c.beginPath();
    c.moveTo(bx - s * 0.1, by);
    c.lineTo(bx + s * 0.45, by - s * 0.6);
    c.lineTo(bx + s * 1.1, by);
    c.fillStyle = "#814e46";
    c.fill();
    c.fillStyle = "#ffcf83";
    c.fillRect(bx + s * 0.2, by + 5, s * 0.18, 6);
    c.fillRect(bx + s * 0.64, by + 5, s * 0.16, 6);
  }
  c.restore();
}
export function bell(c, x, y, phase = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(phase) * 0.17);
  disc(c, 0, 11, 4, brass);
  c.beginPath();
  c.moveTo(-12, 9);
  c.bezierCurveTo(-5, 3, -10, -10, 0, -11);
  c.bezierCurveTo(10, -10, 5, 3, 12, 9);
  c.closePath();
  c.fillStyle = gradient(c, -10, -9, 12, 10, brass);
  c.fill();
  line(c, -12, 9, 12, 9, "#eed4a0", 2);
  screw(c, 0, -12, 2.5);
  c.restore();
}
export function sparkle(c, t, x = 200, y = 170) {
  for (let i = 0; i < 13; i++) {
    let a = i * 2.39,
      r = 18 + ((t * 0.38 + i * 7) % 46);
    star(
      c,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r,
      1 + 3 * Math.abs(Math.sin(t * 0.007 + i)),
    );
  }
}
