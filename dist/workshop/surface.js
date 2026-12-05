import { inlay } from "./material.js";
import {
  plate,
  disc,
  line,
  txt,
  label,
  ring,
  scene,
  star,
  sparkle,
  brass,
  jade,
  dist,
  clamp,
  TAU,
  gradient,
} from "./art.js";
const stains = [
  [
    [115, 148, "dust"],
    [236, 197, "oil"],
    [281, 151, "dust"],
  ],
  [
    [100, 160, "wax"],
    [192, 205, "oil"],
    [282, 151, "wax"],
    [284, 263, "dust"],
  ],
  [
    [97, 137, "wax"],
    [187, 242, "oil"],
    [294, 154, "oil"],
    [101, 270, "dust"],
    [284, 264, "wax"],
  ],
];
const tools = [
  ["软刷", "dust"],
  ["棉签", "wax"],
  ["绒布", "oil"],
];
const material = { dust: "浮尘", wax: "蜡点", oil: "油痕" };
export function clean(v, api) {
  let spots = stains[v].map(([x, y, type], i) => ({
    x,
    y,
    type,
    layers:
      type === "wax"
        ? ["wax", "oil"]
        : type === "oil" && v === 2
          ? ["dust", "oil"]
          : [type],
    p: 0,
    i,
  }));
  let tool = 0,
    finger = null,
    errors = 0,
    mess = false,
    won = false,
    hover = null;
  function total() {
    return spots.filter((s) => !s.layers.length).length;
  }
  function buttons() {
    api.actions(
      tools.map(([name], i) => ({
        name,
        selected: tool === i,
        run: () => {
          tool = i;
          buttons();
          api.hint(
            [
              "软刷扫掉颗粒浮尘。",
              "棉签软化金色蜡点，避开红色封蜡。",
              "绒布擦净蓝色指纹和残油。",
            ][i],
          );
        },
      })),
    );
  }
  function down(p) {
    finger = p;
    hover = p;
    let s = spots.find((s) => s.layers.length && dist(s, p) < 30);
    if (s)
      api.hint(
        material[s.layers[0]] +
          " · " +
          { dust: "用软刷轻扫", wax: "用棉签来回擦", oil: "用绒布抛光" }[
            s.layers[0]
          ],
      );
  }
  function move(p) {
    if (!finger || won) return;
    let d = dist(finger, p),
      from = finger;
    finger = p;
    hover = p;
    if (d < 0.2) return;
    let n = Math.max(1, Math.ceil(d / 5));
    for (let i = 1; i <= n; i++) {
      let q = {
        x: from.x + ((p.x - from.x) * i) / n,
        y: from.y + ((p.y - from.y) * i) / n,
      };
      if (v > 0 && tool === 1 && !mess && dist(q, { x: 200, y: 153 }) < 17) {
        mess = true;
        errors++;
        api.hint("碰到封蜡了。它仍能修好，沿外缘绕开。");
        api.note("dull");
      }
      let s = spots.find((a) => a.layers.length && dist(q, a) < 28);
      if (!s) continue;
      if (s.layers[0] !== tools[tool][1]) {
        if (!s.warn) {
          errors++;
          s.warn = true;
          api.note("dull");
          api.hint(
            material[s.layers[0]] +
              "还在。换" +
              tools.find((k) => k[1] === s.layers[0])[0] +
              "试试。",
          );
        }
        continue;
      }
      s.p += d / n / 115;
      api.note("swish", tool);
      if (s.p >= 1) {
        s.p = 0;
        s.layers.shift();
        s.warn = false;
        api.note("glass");
        if (s.layers.length) {
          api.hint("表层松开了，下面显出" + material[s.layers[0]] + "。");
        } else
          api.hint(
            "透出一小片夜景。已擦亮 " +
              total() +
              " / " +
              spots.length +
              " 处。",
          );
      }
    }
    if (total() === spots.length) {
      won = true;
      api.win(errors === 0, "玻璃透出整条街的灯火");
    }
  }
  function draw(c, t) {
    label(c, "OPTICAL WORKS   ·   GLASS");
    plate(c, 44, 78, 312, 233, 19, brass, 8);
    plate(c, 50, 83, 300, 218, 14, [
      "#c7d4c0",
      "#485e57",
      "#273c3d",
      "#b1a583",
    ]);
    if (!inlay(c, "town", 56, 90, 288, 203, 10)) scene(c, 56, 90, 288, 203, v);
    c.save();
    c.beginPath();
    c.roundRect(56, 90, 288, 203, 10);
    c.clip();
    let g = gradient(c, 60, 90, 322, 250, [
      "#c9ffff36",
      "#f6fff805",
      "#cfffff15",
    ]);
    c.fillStyle = g;
    c.fillRect(55, 90, 290, 204);
    line(c, 85, 196, 194, 92, "#efffff20", 8);
    line(c, 95, 198, 201, 96, "#efffff30", 1.5);
    for (const s of spots) {
      let kind = s.layers[0];
      if (!kind) continue;
      c.save();
      c.translate(s.x, s.y);
      c.globalAlpha = 1 - s.p * 0.84;
      if (kind === "dust") {
        let haze = c.createRadialGradient(0, 0, 2, 0, 0, 29);
        haze.addColorStop(0, "#b19b79e6");
        haze.addColorStop(0.65, "#b7a487aa");
        haze.addColorStop(1, "#b7a48700");
        c.fillStyle = haze;
        c.fillRect(-30, -30, 60, 60);
        for (let j = 0; j < 59; j++) {
          let a = j * 2.4,
            r = Math.sqrt(j / 59) * 25;
          c.fillStyle = j % 3 ? "#887861b3" : "#e6d2a9cc";
          c.fillRect(Math.cos(a) * r, Math.sin(a) * r * 0.76, 1.5, 1.1);
        }
      }
      if (kind === "wax") {
        for (let j = 0; j < 8; j++) {
          let a = j * 2.38;
          disc(
            c,
            Math.cos(a) * (j * 2.3),
            Math.sin(a) * (j * 1.55),
            5 + (j % 5),
            ["#fff1a3", "#ddab52", "#8c6037"],
          );
        }
      }
      if (kind === "oil") {
        for (let j = 0; j < 7; j++) {
          c.beginPath();
          c.ellipse(0, 0, 5 + j * 3.1, 8 + j * 2.05, -0.6, -2.2, 2.5);
          c.strokeStyle = j % 2 ? "#b8dfdfdc" : "#97c3d2ce";
          c.lineWidth = 1.8;
          c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
    if (v > 0) {
      disc(c, 200, 153, 13, ["#e5a48b", "#aa5349", "#553932"]);
      star(c, 200, 153, 6, mess ? "#a36955" : "#e3a383");
    }
    if (finger && hover) {
      c.save();
      c.translate(hover.x, hover.y);
      c.rotate(-0.6);
      line(c, 0, -3, 0, -39, "#4a352e", 8);
      line(c, -1, -3, -1, -39, "#cd9b62", 5);
      disc(c, 0, 0, tool === 2 ? 9 : 6, tool === 0 ? brass : jade);
      c.restore();
    }
    if (won) sparkle(c, t, 266, 164);
    txt(c, 200, 326, "净面  " + total() + " / " + spots.length, 14);
    txt(
      c,
      200,
      347,
      v ? "选做 · 保住封蜡，一次选对工具" : "选做 · 每处第一次就选对工具",
      11,
      "#b8c6b5",
    );
  }
  buttons();
  api.hint("观察玻璃上的颗粒和指纹，点污渍可辨认材质。");
  return {
    draw,
    down,
    move,
    up: () => {
      finger = null;
      hover = null;
    },
  };
}
const strips = [
  [
    [
      [76, 143],
      [177, 142],
      [293, 145],
    ],
  ],
  [
    [
      [86, 248],
      [138, 206],
      [198, 175],
      [270, 118],
    ],
  ],
  [
    [
      [76, 149],
      [139, 150],
      [190, 166],
    ],
    [
      [190, 253],
      [227, 204],
      [270, 165],
      [305, 133],
    ],
  ],
];
export function film(v, api) {
  let paths = strips[v],
    index = 0,
    seg = 0,
    part = 0,
    held = false,
    crease = false,
    tears = 0,
    done = false,
    previous = null,
    stamp = 0,
    fast = 0;
  const path = () => paths[index];
  function pos() {
    let a = path()[seg],
      b = path()[seg + 1];
    return { x: a[0] + (b[0] - a[0]) * part, y: a[1] + (b[1] - a[1]) * part };
  }
  function mend() {
    if (done) return;
    if (crease) {
      crease = false;
      api.note("glass");
      api.hint("折痕已经压平，捏住金色卷角继续。");
    } else api.hint("薄膜平整，捏住金色卷角沿导线轻拉。");
  }
  function down(p) {
    if (done || crease) return;
    let tip = pos();
    if (dist(tip, p) > 24) {
      api.hint("找到带金圈的卷角，从那里抓起。");
      return;
    }
    held = true;
    previous = p;
    stamp = performance.now();
    fast = 0;
    api.note("paper");
  }
  function fold() {
    crease = true;
    held = false;
    tears++;
    api.note("dull");
    api.hint("薄膜起皱了。点「压平折痕」后从卷角续拉。");
  }
  function move(p) {
    if (!held || done) return;
    let now = performance.now(),
      dt = Math.max(8, now - stamp),
      a = path()[seg],
      b = path()[seg + 1],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy),
      vx = dx / len,
      vy = dy / len,
      step = dist(previous, p),
      perp = Math.abs((p.x - a[0]) * vy - (p.y - a[1]) * vx);
    if (step > 8 && step / dt > (v ? 1.45 : 1.95)) fast++;
    else fast = Math.max(0, fast - 0.5);
    previous = p;
    stamp = now;
    if (perp > (v ? 24 : 36) || fast >= 2 || step > 58) {
      fold();
      return;
    }
    let projected = ((p.x - a[0]) * vx + (p.y - a[1]) * vy) / len;
    if (projected < part - 0.18) {
      held = false;
      api.hint("薄膜松了。重新捏住卷角即可继续。");
      return;
    }
    part = clamp(Math.max(part, projected), 0, 1);
    if (step > 1) api.note("paper", index + seg);
    // Allow pointer-coordinate rounding at a reached corner, after speed and cross-track checks.
    if (part >= 0.985 || Math.hypot(p.x - b[0], p.y - b[1]) <= 4) {
      if (seg + 2 < path().length) {
        seg++;
        part = 0;
        api.hint("顺着下一段虚线转腕。");
      } else if (index + 1 < paths.length) {
        index++;
        seg = 0;
        part = 0;
        held = false;
        api.note("glass");
        api.hint("上层揭好了。捏住第二条金色拉耳。");
      } else {
        part = 1;
        done = true;
        held = false;
        api.win(tears === 0, "珐琅星图显出整圈金线");
      }
    }
  }
  function draw(c, t) {
    label(c, "ENAMEL WORKS   ·   CELESTIAL");
    plate(c, 48, 81, 304, 220, 22, brass, 7);
    plate(c, 55, 87, 290, 206, 16, [
      "#477081",
      "#24394d",
      "#152837",
      "#647571",
    ]);
    let sx = 200,
      sy = 190;
    inlay(c, "dial", 59, 91, 282, 197, 13);
    for (let j = 0; j < 4; j++) ring(c, sx, sy, 27 + j * 18, "#cab78188", 0.9);
    for (let j = 0; j < 36; j++) {
      let a = (j / 36) * TAU;
      line(
        c,
        sx + Math.cos(a) * 75,
        sy + Math.sin(a) * 75,
        sx + Math.cos(a) * (j % 3 ? 78 : 81),
        sy + Math.sin(a) * (j % 3 ? 78 : 81),
        "#d5bc8b",
        1,
      );
    }
    for (let i = 0; i < 15; i++)
      star(c, 79 + ((71 * i) % 249), 112 + ((47 * i) % 148), i % 3 ? 2 : 4);
    moonDial(c, sx, sy, t, done);
    let tip = pos();
    if (!done) {
      c.save();
      c.beginPath();
      c.roundRect(58, 90, 284, 200, 13);
      c.clip();
      let start = path()[0],
        end = path().at(-1),
        vx = end[0] - start[0],
        vy = end[1] - start[1],
        len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      let nx = -vy,
        ny = vx,
        front = tip.x * vx + tip.y * vy;
      c.beginPath();
      for (const [o, d] of [
        [-430, 0],
        [430, 0],
        [430, 480],
        [-430, 480],
      ])
        c.lineTo(tip.x + o * nx + d * vx, tip.y + o * ny + d * vy);
      c.closePath();
      c.fillStyle = gradient(c, 60, 80, 340, 290, [
        "#d9eff2aa",
        "#adced5b0",
        "#cbd6df88",
      ]);
      c.fill();
      c.save();
      c.translate(tip.x, tip.y);
      c.rotate(Math.atan2(vy, vx));
      c.fillStyle = gradient(c, -5, 0, 7, 0, [
        "#2a54565a",
        "#faffffd9",
        "#c9e8e9b8",
        "#91bcc491",
      ]);
      c.fillRect(-5, -280, 12, 560);
      c.restore();
      if (crease) {
        for (let i = 0; i < 5; i++)
          line(
            c,
            tip.x,
            tip.y,
            tip.x + vx * 51 + nx * (i - 2) * 10,
            tip.y + vy * 51 + ny * (i - 2) * 10,
            "#d6876bbb",
            2,
          );
      }
      c.restore();
      c.save();
      c.setLineDash([4, 5]);
      c.beginPath();
      c.moveTo(tip.x, tip.y);
      path()
        .slice(seg + 1)
        .forEach((a) => c.lineTo(...a));
      c.strokeStyle = "#ffe1a2";
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      ring(c, tip.x, tip.y, 13, crease ? "#ff9b82" : "#f8d486", 2);
      disc(c, tip.x, tip.y, 6, brass);
      star(c, end[0], end[1], 5);
    }
    txt(
      c,
      200,
      325,
      done
        ? "星图已显影"
        : crease
          ? "折痕待压平"
          : "薄膜  " + (index + 1) + " / " + paths.length,
      14,
    );
    txt(c, 200, 347, "选做 · 平稳揭下，不留折痕", 11, "#b8c6b5");
  }
  api.actions([{ name: "压平折痕", run: mend }]);
  api.hint("捏住金色卷角，沿虚线慢慢拉。松手可歇一歇。");
  return { draw, down, move, up: () => (held = false) };
}
function moonDial(c, x, y, t, done) {
  c.save();
  c.translate(x, y);
  c.rotate(done ? t * 0.0008 : -0.4);
  star(c, 0, 0, 25);
  disc(c, 0, 0, 8, brass);
  line(c, -38, 0, 38, 0, "#d3aa6c", 1.1);
  c.restore();
}
