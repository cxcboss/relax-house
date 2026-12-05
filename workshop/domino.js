import { tile } from "./timber.js";
import { inlay } from "./material.js";
import {
  plate,
  disc,
  line,
  txt,
  ring,
  label,
  bell,
  brass,
  coral,
  jade,
  dist,
  TAU,
  clamp,
  sparkle,
} from "./art.js";
const angles = [0, -45, -90, 45, 90, 180, 135, -135];
const levels = [
  {
    fixed: [
      [60, 219, 0],
      [100, 219, 0],
      [180, 219, 0],
      [220, 219, 0],
      [260, 219, 0],
    ],
    holes: [
      [140, 219],
      [140, 268],
    ],
    bells: [[300, 219]],
    stock: 1,
  },
  {
    fixed: [
      [68, 248, -45],
      [100, 216, -45],
      [164, 152, 0],
      [204, 152, 0],
      [284, 152, 0],
    ],
    holes: [
      [132, 184],
      [244, 152],
      [203, 200],
    ],
    bells: [[324, 152]],
    stock: 2,
  },
  {
    fixed: [
      [56, 223, 0],
      [96, 223, 0],
      [176, 223, 0, 1],
      [216, 223, 0],
      [296, 223, 0],
      [208, 191, -45],
      [272, 127, -45],
    ],
    holes: [
      [136, 223],
      [256, 223],
      [240, 159],
    ],
    bells: [
      [336, 223],
      [304, 95],
    ],
    stock: 3,
  },
];
export function domino(v, api) {
  let plan = levels[v],
    pieces = plan.fixed.map(([x, y, a, f]) => ({ x, y, a, f, u: 0 })),
    holes = plan.holes.map(([x, y]) => ({ x, y })),
    bells = plan.bells.map(([x, y]) => ({ x, y, hit: false }));
  let stopped = null,
    running = false,
    miss = 0,
    age = 0,
    history = [],
    won = false,
    hold = 0;
  const stock = () => plan.stock - holes.filter((h) => h.piece).length;
  function actions() {
    api.actions([
      { name: "试推首牌", run },
      { name: "撤一步", run: undo },
    ]);
    api.hint("点空铆位放牌，再点转向。手上还有 " + stock() + " 块。");
  }
  function undo() {
    if (running || won) return;
    let last = history.pop();
    if (!last) {
      api.hint("先在虚线铆位上放一块骨牌。");
      return;
    }
    let [h, old] = last;
    if (!old) {
      pieces = pieces.filter((p) => p !== h.piece);
      h.piece = null;
    } else h.piece.a = old.a;
    actions();
  }
  function resetFall() {
    pieces.forEach((p) => {
      p.u = 0;
      p.hit = false;
    });
    bells.forEach((b) => (b.hit = false));
    running = false;
  }
  function run() {
    if (running || won) return;
    resetFall();
    stopped = null;
    pieces[0].hit = true;
    running = true;
    age = 0;
    api.note("wood");
    api.hint("顺着金色箭头看，哪一块能接住上一块？");
  }
  function down(p) {
    if (running || won) return;
    let h = holes.find((q) => dist(q, p) < 24);
    if (!h) {
      if (dist(p, pieces[0]) < 23) run();
      return;
    }
    if (!h.piece && !stock()) {
      api.hint("手里的骨牌用完了。撤一步可以收回。");
      return;
    }
    stopped = null;
    history.push([h, h.piece ? { a: h.piece.a } : null]);
    if (h.piece)
      h.piece.a = angles[(angles.indexOf(h.piece.a) + 1) % angles.length];
    else {
      h.piece = { x: h.x, y: h.y, a: 0, u: 0, custom: true };
      pieces.push(h.piece);
    }
    api.note("wood");
    actions();
  }
  function cast(p, dir, from, to) {
    let a = (dir * Math.PI) / 180,
      dx = Math.cos(a),
      dy = Math.sin(a);
    for (const next of [...pieces, ...bells]) {
      if (next === p || next.hit) continue;
      let x = next.x - p.x,
        y = next.y - p.y,
        along = x * dx + y * dy,
        side = Math.abs(x * dy - y * dx);
      if (along > from - 2 && along <= to + 4 && side < 10) {
        next.hit = true;
        api.note(
          next.u === undefined ? "bell" : "wood",
          pieces.indexOf(next) + 1,
        );
      }
    }
  }
  function step(dt) {
    if (!running) return;
    age += dt;
    let moving = false;
    for (const p of pieces) {
      if (!p.hit || p.u >= 1) continue;
      moving = true;
      let old = p.u;
      p.u = clamp(p.u + dt * (2.2 + 4 * p.u), 0, 1);
      let reach = (u) => Math.sin((u * Math.PI) / 2) * 45;
      cast(p, p.a, reach(old), reach(p.u));
      if (p.f) cast(p, -45, reach(old), reach(p.u));
    }
    if (!moving && age > 0.45) {
      hold += dt;
      if (hold < 0.45) return;
      hold = 0;
      if (bells[0].hit) {
        won = true;
        running = false;
        api.win(
          v === 2 ? bells.every((b) => b.hit) : miss === 0,
          v === 2
            ? bells[1].hit
              ? "双铃同时响起"
              : "主铃响起"
            : "铃舌轻轻碰响了铜钟",
        );
      } else {
        miss++;
        stopped = pieces.filter((p) => p.hit).at(-1);
        resetFall();
        api.hint("链条停了。找最后一块倒牌前的空位或箭头，再试推。");
        api.note("dull");
      }
    }
  }
  function draw(c, t) {
    inlay(c, "garden", 8, 14, 384, 369, 18);
    for (const h of holes) {
      if (h.piece) continue;
      c.save();
      c.setLineDash([3, 3]);
      ring(c, h.x, h.y, 15, "#e9ca89", 1.8);
      c.restore();
      line(c, h.x - 5, h.y, h.x + 5, h.y, "#e9cf98");
      line(c, h.x, h.y - 5, h.x, h.y + 5, "#e9cf98");
    }
    for (const b of bells) {
      plate(c, b.x - 15, b.y + 6, 31, 11, 4, brass);
      bell(c, b.x, b.y - 4, b.hit ? t * 0.021 : 0);
      if (b.hit) sparkle(c, t, b.x, b.y);
    }
    for (const [i, p] of [...pieces].sort((a, b) => a.y - b.y).entries())
      tile(c, p, i);
    if (stopped) {
      let a = (stopped.a * Math.PI) / 180;
      let x = stopped.x + Math.cos(a) * 28,
        y = stopped.y + Math.sin(a) * 28;
      ring(c, x, y, 12, "#ffb191", 1.8);
      txt(c, x, y, "!", 14, "#ffd9bf");
    }
    txt(c, 200, 318, "余牌  " + stock() + " / " + plan.stock, 14);
    txt(
      c,
      200,
      341,
      v === 2 ? "选做 · 让高处的小铃一起响" : "选做 · 一次试推敲响铜铃",
      11,
      "#b8c6b5",
    );
  }
  actions();
  return {
    get active() {
      return running;
    },
    draw,
    step,
    down,
  };
}
