import { gradient, disc, line, ring, brass, TAU } from "./art.js";
export function tile(c, p, index) {
  const a = (p.a * Math.PI) / 180,
    ux = Math.cos(a),
    uy = Math.sin(a),
    u = p.u,
    reach = Math.sin((u * Math.PI) / 2) * 37,
    topX = ux * reach - 2 * (1 - u),
    topY = uy * reach - Math.cos((u * Math.PI) / 2) * 34,
    half = 8.3,
    skew = 2.8;
  c.save();
  c.translate(p.x, p.y);
  c.fillStyle = "#12191075";
  c.beginPath();
  c.ellipse(
    4 + topX * 0.22,
    3 + Math.max(0, topY * 0.12),
    12 + Math.abs(topX * 0.16),
    4,
    0.1,
    0,
    TAU,
  );
  c.fill();
  let col = p.custom
    ? ["#f9d693", "#c89549", "#72472a"]
    : p.f
      ? ["#ffc8a0", "#bc6954", "#733f35"]
      : index % 3 === 1
        ? ["#f5e1b6", "#c5b28c", "#776c51"]
        : ["#a9d5b7", "#679783", "#345345"];
  function poly(points, fill) {
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = "#fff3cc64";
    c.lineWidth = 0.7;
    c.stroke();
  }
  let bl = [-half, 1],
    br = [half, -1],
    tl = [-half + topX, topY + 1],
    tr = [half + topX, topY - 1],
    shift = (q) => [q[0] + skew, q[1] - 2.4];
  poly([br, shift(br), shift(tr), tr], col[2]);
  poly([tl, tr, shift(tr), shift(tl)], col[0]);
  poly([bl, br, tr, tl], gradient(c, -half, topY, half, 0, col));
  const dot = (s, k) => {
    let x = topX * k + s,
      y = topY * k;
    disc(c, x, y, 1.6, ["#443f2f", "#594d34", "#f2dab0"]);
  };
  line(
    c,
    topX * 0.5 - half + 1,
    topY * 0.5 + 1,
    topX * 0.5 + half - 1,
    topY * 0.5 - 1,
    col[2],
    0.9,
  );
  dot(-3, 0.77);
  dot(3, 0.67);
  dot(0, 0.25);
  if (index % 2) {
    dot(-3, 0.32);
    dot(3, 0.21);
  }
  c.restore();
  if (!p.u) {
    let x = p.x,
      y = p.y + 9;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    line(c, -5, 0, 7, 0, "#f9d592", 1.5);
    line(c, 7, 0, 3, -3, "#f9d592", 1.5);
    line(c, 7, 0, 3, 3, "#f9d592", 1.5);
    c.restore();
  }
}
