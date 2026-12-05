import { inlay } from "./material.js";
import {
  plate,
  disc,
  line,
  txt,
  ring,
  label,
  brass,
  jade,
  coral,
  dist,
  clamp,
  star,
  screw,
  sparkle,
} from "./art.js";
export const courses = [
  { start: 197, rows: [[198, 146, 60]], target: 2, star: [295, 180] },
  {
    start: 201,
    rows: [
      [200, 132, 50],
      [170, 218, 100],
    ],
    target: 2,
    star: [212, 220],
  },
  {
    start: 184,
    rows: [
      [192, 125, 46],
      [205, 191, 90],
      [125, 251, 50],
    ],
    target: 1,
    star: [124, 240],
  },
];
const cups = [92, 200, 308],
  dt = 1 / 120;
export function ballAt(v) {
  return {
    x: courses[v].start,
    y: 80,
    vx: 0,
    vy: 0,
    stars: false,
    bin: -1,
    trail: [],
    last: -1,
  };
}
function endpoints(row, sign) {
  let [x, y, len] = row;
  return [x - len, y - sign * len * 0.32, x + len, y + sign * len * 0.32];
}
export function advance(b, v, signs, hit = () => {}) {
  if (b.bin >= 0) return;
  const course = courses[v],
    r = 7;
  b.vy += 430 * dt;
  b.vx *= 0.9994;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < 55 || b.x > 345) {
    b.x = clamp(b.x, 55, 345);
    b.vx *= -0.58;
  }
  course.rows.forEach((ramp, i) => {
    let [x, y, X, Y] = endpoints(ramp, signs[i]),
      dx = X - x,
      dy = Y - y,
      len = Math.hypot(dx, dy),
      u = clamp(((b.x - x) * dx + (b.y - y) * dy) / (len * len), 0, 1),
      hx = x + u * dx,
      hy = y + u * dy,
      nx = b.x - hx,
      ny = b.y - hy,
      d = Math.hypot(nx, ny);
    if (d >= r + 3 || d < 0.001) return;
    nx /= d;
    ny /= d;
    let vn = b.vx * nx + b.vy * ny;
    b.x += nx * (r + 3 - d);
    b.y += ny * (r + 3 - d);
    if (vn < 0) {
      b.vx -= 1.08 * vn * nx;
      b.vy -= 1.08 * vn * ny;
    }
    if (b.last !== i) {
      b.last = i;
      hit(i);
    }
  });
  if (Math.hypot(b.x - course.star[0], b.y - course.star[1]) < 19)
    b.stars = true;
  if (b.y >= 320) {
    b.bin = b.x < 147 ? 0 : b.x > 253 ? 2 : 1;
    b.x = clamp(b.x, cups[b.bin] - 42, cups[b.bin] + 42);
    b.y = 324;
    b.vx = 0;
    b.vy = 0;
  }
}
export function marble(v, api) {
  const level = courses[v];
  let signs = level.rows.map(() => -1),
    ball = ballAt(v),
    rolling = false,
    finished = false,
    rest = 0,
    acc = 0,
    tries = 0,
    offset = 0;
  function flip(i) {
    if (rolling || finished) return;
    signs[i] *= -1;
    api.note("click", i);
    api.hint(
      "导轨 " +
        (i + 1) +
        " 向" +
        (signs[i] > 0 ? "右" : "左") +
        "倾。看好下方的月牙杯再放珠。",
    );
  }
  function release() {
    if (rolling || finished) return;
    ball = ballAt(v);
    ball.x += offset;
    rest = acc = 0;
    rolling = true;
    tries++;
    api.note("glass");
    api.hint("留意滚珠离开导轨的位置。");
  }
  function step(seconds) {
    if (!rolling) return;
    if (ball.bin < 0) {
      acc += seconds;
      while (acc >= dt) {
        advance(ball, v, signs, (i) => api.note("wood", i));
        acc -= dt;
      }
      ball.trail.push([ball.x, ball.y]);
      if (ball.trail.length > 9) ball.trail.shift();
      return;
    }
    rest += seconds;
    if (rest < 0.65) return;
    rolling = false;
    if (ball.bin === level.target) {
      finished = true;
      api.win(ball.stars, "滚珠落进月牙杯，八音盒响了");
    } else {
      api.note("dull");
      api.hint("滚珠落进了别的杯。翻动一条导轨，再放一颗。");
    }
  }
  function draw(c, t) {
    label(c, "GRAVITY WORKS   ·   CHIME");
    plate(
      c,
      43,
      62,
      314,
      282,
      16,
      ["#8b9b83", "#476459", "#293e38", "#8d8c62"],
      6,
    );
    plate(
      c,
      50,
      67,
      300,
      263,
      12,
      ["#46675d", "#344f49", "#28423e", "#415a4c"],
      1,
    );
    inlay(c, "jade", 50, 67, 300, 263, 12);
    for (let y = 92; y < 300; y += 21)
      for (let x = 65; x < 340; x += 23)
        disc(c, x, y, 1.1, ["#90a08e", "#405b4f", "#263c35"]);
    for (let i = 0; i < 3; i++) {
      let x = cups[i];
      plate(c, x - 42, 305, 84, 29, 5, i === level.target ? brass : jade, 3);
      txt(
        c,
        x,
        320,
        i === level.target ? "☾" : "·",
        17,
        i === level.target ? "#4f3822" : "#305447",
      );
    }
    star(
      c,
      ...level.star,
      ball.stars ? 3 : 9,
      ball.stars ? "#b5c6ad" : "#ffe394",
    );
    level.rows.forEach((row, i) => {
      let [x, y, X, Y] = endpoints(row, signs[i]);
      line(c, x + 2, y + 6, X + 2, Y + 6, "#142b24aa", 9);
      line(c, x, y, X, Y, "#6e5036", 8);
      line(c, x, y - 1, X, Y - 1, "#d8ad71", 5);
      line(c, x, y - 3, X, Y - 3, "#f1d7a4", 1.5);
      disc(c, row[0], row[1], 9, brass);
      txt(c, row[0], row[1], String(i + 1), 10, "#614632");
    });
    for (const [x, y] of ball.trail)
      disc(c, x, y, 2, ["#a7cfbf55", "#80a99622"]);
    disc(c, ball.x + 1.7, ball.y + 3, 8, ["#273a32aa", "#233b3011"]);
    disc(c, ball.x, ball.y, 7.7, [
      "#fffdf5",
      "#cedfd1",
      "#68887f",
      "#263e42",
      "#a4b7ac",
    ]);
    if (finished) sparkle(c, t, cups[level.target], 315);
    txt(c, 200, 355, "选做 · 途中拾起黄铜星", 11, "#d6decb");
  }
  api.actions([
    { name: "放一颗滚珠", primary: true, run: release },
    {
      name: "换出珠口",
      run: () => {
        if (rolling || finished) return;
        offset = offset ? 0 : 26;
        ball = ballAt(v);
        ball.x += offset;
        api.note("click");
        api.hint("铜珠移到了另一只出珠口。");
      },
    },
  ]);
  api.hint("点黄铜导轨改变斜向，把珠子送进月牙杯。");
  return {
    get active() {
      return rolling;
    },
    draw,
    step,
    down: (p) => {
      const i = level.rows.findIndex(
        ([x, y, len]) => Math.abs(p.x - x) < len + 10 && Math.abs(p.y - y) < 25,
      );
      if (i >= 0) flip(i);
    },
  };
}
