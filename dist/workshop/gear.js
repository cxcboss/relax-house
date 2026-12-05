import { inlay } from "./material.js";
import {
  cog,
  disc,
  line,
  ring,
  screw,
  txt,
  plate,
  label,
  star,
  brass,
  jade,
  coral,
  dist,
  sparkle,
  TAU,
} from "./art.js";
const clocks = [
  {
    drive: [83, 190, 28],
    out: [187, 190, 28],
    pins: [
      [135, 190],
      [230, 240],
    ],
    parts: [24, 36],
    speed: 1,
    dir: 1,
  },
  {
    drive: [72, 213, 28],
    out: [248, 213, 28],
    pins: [
      [124, 213],
      [184, 213],
      [180, 151],
    ],
    parts: [36, 24, 32],
    speed: 2,
    dir: -1,
  },
  {
    drive: [61, 215, 26],
    out: [235, 215, 28],
    aux: [171, 109, 22],
    pins: [
      [111, 215],
      [171, 215],
      [171, 155],
    ],
    parts: [24, 36, 24, 32],
    speed: 1,
    dir: -1,
  },
];
export function gear(v, api) {
  let plan = clocks[v],
    pins = plan.pins.map(([x, y]) => ({ x, y, part: null })),
    parts = plan.parts.map((r, i) => ({ r, i, slot: null })),
    sel = null,
    drag = null,
    pointer = null,
    won = false,
    turn = 0,
    clock = 0,
    rate = 1,
    errors = 0,
    nodes = [],
    aux = false,
    working = false;
  const railX = (i) => 200 + (i - (parts.length - 1) / 2) * 74;
  function path() {
    let asNode = ([x, y, r], tag) => ({ x, y, r, tag, rate: 0 }),
      all = [asNode(plan.drive, "drive"), asNode(plan.out, "out")];
    if (plan.aux) all.push(asNode(plan.aux, "aux"));
    for (const pin of pins)
      if (pin.part)
        all.push({ x: pin.x, y: pin.y, r: pin.part.r, tag: "part", rate: 0 });
    all[0].rate = rate;
    let queue = [all[0]],
      jam = false;
    while (queue.length) {
      let a = queue.shift();
      for (const b of all) {
        if (a === b) continue;
        let delta = dist(a, b) - a.r - b.r;
        if (delta < -2.2) {
          jam = true;
          continue;
        }
        if (Math.abs(delta) > 2.2) continue;
        let speed = (-a.rate * a.r) / b.r;
        if (!b.rate) {
          b.rate = speed;
          queue.push(b);
        } else if (Math.abs(b.rate - speed) > 0.01) jam = true;
      }
    }
    return { all, jam };
  }
  function buttons() {
    api.actions([
      { name: "上发条", primary: true, run: wind },
      {
        name: "动力 ×" + rate,
        run: () => {
          if (won || working) return;
          rate = rate === 1 ? 2 : 1;
          buttons();
          api.note("click");
          api.hint("动力已调到 " + rate + " 档。表盘刻线标出需要的档位。");
        },
      },
    ]);
  }
  function wind() {
    if (won || working) return;
    let result = path();
    nodes = result.all;
    let out = nodes.find((n) => n.tag === "out");
    const targetSpeed = (plan.speed * plan.drive[2]) / plan.out[2];
    working = true;
    turn = 0;
    aux = !!nodes.find((n) => n.tag === "aux" && n.rate);
    let issue = result.jam
      ? "齿顶相撞，换小一点的轮片。"
      : !out.rate
        ? "动力在断口停了。相邻轮的齿尖需要接触。"
        : Math.sign(out.rate) !== plan.dir
          ? "表盘转反了。换一条传动路线。"
          : Math.abs(Math.abs(out.rate) - targetSpeed) > 0.02
            ? "表针越不过刻度。把动力调到 " + plan.speed + " 档。"
            : "";
    if (issue) {
      errors++;
      api.hint(issue);
      if (result.jam) nodes.forEach((n) => (n.rate = 0));
      api.note("dull");
    } else {
      api.hint("传动接通，看看表针与小月亮。");
      won = true;
      api.note("bell");
    }
  }
  function drop(part, p) {
    let pin = pins.find((n) => dist(n, p) < 24);
    if (pin) {
      if (pin.part && pin.part !== part) {
        api.hint("这个轴已经装了轮片，先把它移回下方。");
        return;
      }
      if (part.slot) part.slot.part = null;
      part.slot = pin;
      pin.part = part;
      sel = null;
      api.note("click");
      api.hint("轮片已落轴。检查两侧的齿尖，再上发条。");
    } else if (p.y > 278 && part.slot) {
      part.slot.part = null;
      part.slot = null;
      sel = null;
      api.note("click");
    }
  }
  function down(p) {
    if (working || won) return;
    pointer = p;
    let part = parts.find(
      (s) => dist(p, s.slot || { x: railX(s.i), y: 306 }) < Math.max(s.r, 24),
    );
    if (sel && pins.some((s) => !s.part && dist(s, p) < 24)) {
      drop(sel, p);
      return;
    }
    if (part) {
      sel = drag = part;
      api.note("click");
      api.hint("把轮片放到空轴上。点选后再点轴也可以。");
    }
  }
  function up(cancel) {
    if (drag && pointer && !cancel) {
      let origin = drag.slot || { x: railX(drag.i), y: 306 };
      if (dist(origin, pointer) > 13) drop(drag, pointer);
    }
    drag = null;
    pointer = null;
  }
  function step(dt) {
    if (!working) return;
    turn += dt;
    clock += dt * 1.9;
    if (turn > (won ? 1.0 : 0.6)) {
      working = false;
      if (won)
        api.win(
          v === 2 ? aux : errors === 0,
          aux ? "月轮与副星一起转动" : "月相小钟重新走动",
        );
    }
  }
  function draw(c, t) {
    label(c, "CLOCKWORKS   ·   LUNAR");
    plate(
      c,
      38,
      66,
      324,
      201,
      19,
      ["#737b68", "#45584f", "#293c34", "#748372"],
      6,
    );
    inlay(c, "movement", 40, 67, 320, 198, 17);
    const [x, y, r] = plan.out;
    disc(c, x + 32, y - 55, 39, brass);
    disc(c, x + 32, y - 55, 34, ["#52697a", "#2d404c", "#152b32", "#526670"]);
    for (let i = 0; i < 12; i++) {
      let a = (i * TAU) / 12;
      line(
        c,
        x + 32 + Math.cos(a) * 27,
        y - 55 + Math.sin(a) * 27,
        x + 32 + Math.cos(a) * 30,
        y - 55 + Math.sin(a) * 30,
        "#dab986",
        1.4,
      );
    }
    let angle = nodes.find((n) => n.tag === "out")?.rate || 0;
    c.save();
    c.translate(x + 32, y - 55);
    c.rotate(clock * angle - 1.1);
    line(c, 0, 0, 22, 0, "#f2c776", 2.5);
    c.restore();
    star(c, x + 32, y - 55, 4);
    txt(c, x + 32, y - 41, "×" + plan.speed, 9);
    for (const pin of pins) {
      ring(c, pin.x, pin.y, 12, "#cfbd8455", 1);
      disc(c, pin.x, pin.y, 5, brass);
      if (!pin.part) {
        ring(c, pin.x, pin.y, 17, "#d7c78a88", 1);
      }
    }
    const idle = path().all;
    for (const n of idle) {
      let found = nodes.find((s) => s.x === n.x && s.y === n.y);
      let a = clock * (found?.rate || 0);
      cog(
        c,
        n.x,
        n.y,
        n.r,
        a,
        n.tag === "drive" ? coral : n.tag === "part" ? brass : jade,
      );
    }
    txt(c, plan.drive[0], plan.drive[1] + plan.drive[2] + 14, "发条", 11);
    txt(c, x, y + r + 14, "钟轴", 11);
    for (const part of parts) {
      if (part.slot) continue;
      let px = railX(part.i);
      cog(c, px, 306, part.r, 0, brass);
      txt(c, px, 347, String(part.r) + " 齿", 11);
      if (sel === part) ring(c, px, 306, part.r + 4, "#ffe3a0", 2);
    }
    if (
      drag &&
      pointer &&
      dist(pointer, drag.slot || { x: railX(drag.i), y: 306 }) > 12
    )
      cog(c, pointer.x, pointer.y, drag.r, 0, brass);
    if (won) sparkle(c, t, x + 32, y - 56);
  }
  buttons();
  api.hint("选下方轮片，再点黄铜空轴。让齿尖相接，把发条接到钟轴。");
  return {
    get active() {
      return working;
    },
    draw,
    step,
    down,
    move: (p) => {
      if (drag) pointer = p;
    },
    up,
  };
}
