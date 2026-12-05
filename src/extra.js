import { clamp, dist, inks, tau } from "./art.js";
import { pt, cuts, bubbles, pieces, track, piping } from "./layout.js";
import { drawExtra } from "./paint-toys.js";
const at = (a, b, t) => pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
function projection(p, a, b) {
  let dx = b.x - a.x,
    dy = b.y - a.y;
  return clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy));
}
export function extraGame(id, v, fx) {
  const s = {
    id,
    v,
    p: 0,
    done: false,
    active: false,
    drag: null,
    grab: null,
    tip: null,
    step: 0,
    u: 0,
    trace: 0,
    angle: 0,
    lastAngle: null,
    pull: 0,
    flight: -1,
    peak: 0,
    loads: [false, false],
    placed: [],
    sparks: [],
    tiles: [],
    route: [],
    ring: [],
    paths: [],
  };
  function spark(p, col) {
    for (let i = 0; i < 6; i++) {
      let a = (i * tau) / 6;
      s.sparks.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * 28,
        vy: Math.sin(a) * 26 - 13,
        life: 0.43,
        col,
      });
    }
    if (s.sparks.length > 42) s.sparks.splice(0, s.sparks.length - 42);
  }
  function progress(p) {
    s.p = clamp(p);
    if (s.p >= 0.99999) {
      s.p = 1;
      s.done = true;
    }
  }
  function enter() {
    if (id === 3) s.paths = cuts(v);
    if (id === 4) s.ring = bubbles(v).map((p) => ({ ...p, locked: false }));
    if ([5, 6, 11].includes(id)) s.tiles = pieces(id, v);
    if (id === 7) s.route = track(v);
    if (id === 10) s.route = piping(v);
  }
  function currentRoute() {
    return s.route[Math.min(s.step, s.route.length - 1)];
  }
  function startTurn(p, cx, cy) {
    s.active = true;
    s.lastAngle = Math.atan2(p.y - cy, p.x - cx);
  }
  function twist(p, cx, cy, min, max) {
    let d = Math.hypot(p.x - cx, p.y - cy);
    if (d < min || d > max) {
      s.lastAngle = null;
      return 0;
    }
    let a = Math.atan2(p.y - cy, p.x - cx),
      delta =
        s.lastAngle === null
          ? 0
          : Math.atan2(Math.sin(a - s.lastAngle), Math.cos(a - s.lastAngle));
    s.lastAngle = a;
    return Math.abs(delta) < 1.35 ? delta : 0;
  }
  function pressBubble(p) {
    const b = s.ring.find((x) => !x.locked && dist(x, p) < 20);
    if (b) {
      b.locked = true;
      spark(b, inks[v]);
      fx("pop", s.step++);
      progress(s.step / s.ring.length);
    }
  }
  function down(p) {
    if (s.done) return;
    s.tip = p;
    if (id === 3) {
      const [a, b] = s.paths[s.step];
      s.active = dist(p, at(a, b, s.u)) < 34;
    }
    if (id === 4) {
      s.active = true;
      pressBubble(p);
    }
    if ([5, 6, 11].includes(id)) {
      const item = s.tiles.find(
        (b) => !b.locked && dist(b, p) < (id === 6 ? 31 : 24),
      );
      if (item) {
        s.drag = item;
        s.grab = pt(item.x - p.x, item.y - p.y);
        s.active = true;
        fx("wood", 0);
      } else if (
        id === 11 &&
        s.tiles.every((b) => b.locked) &&
        dist(p, pt(315, 200)) < 47
      )
        startTurn(p, 315, 200);
    }
    if (id === 7) {
      const a = currentRoute(),
        b = s.route[s.step + 1] || a;
      s.active = dist(p, at(a, b, s.u)) < 27;
    }
    if (id === 8 && s.flight < 0 && dist(p, pt(210, 187)) < 32) {
      s.active = true;
      s.grab = p;
    }
    if (id === 9) {
      const i = [0, 1].find((i) => dist(p, pt(121 + i * 178, 101)) < 31);
      if (i !== undefined && !s.loads[i]) {
        s.loads[i] = true;
        fx("pop", i * 3);
        spark(p, inks[i]);
        progress(s.loads.filter(Boolean).length * 0.15);
      } else if (s.loads.every(Boolean) && dist(p, pt(210, 174)) < 85)
        startTurn(p, 210, 174);
    }
    if (id === 10 && dist(p, currentRoute()) < 32) {
      s.active = true;
      pipe(p);
    }
  }
  function pipe(p) {
    if (s.step >= s.route.length || dist(p, currentRoute()) > 21) return;
    spark(currentRoute(), "#f9e7c9");
    fx("cream", s.step);
    s.step++;
    progress(s.step / s.route.length);
  }
  function move(p) {
    if (!s.active || s.done) return;
    s.tip = p;
    if (id === 3) {
      const [a, b] = s.paths[s.step],
        u = projection(p, a, b);
      if (dist(p, at(a, b, u)) < 28) {
        if (u > s.u + 0.015) fx("swish", s.step);
        s.u = Math.max(s.u, u);
        if (s.u > 0.965) {
          s.step++;
          s.u = 0;
          s.active = false;
          spark(p, "#dec09a");
          fx("wood", s.step);
        }
        progress((s.step + s.u) / s.paths.length);
      }
    }
    if (id === 4) pressBubble(p);
    if (s.drag) {
      const b = s.drag;
      b.x = clamp(p.x + s.grab.x, 52, 367);
      b.y = clamp(p.y + s.grab.y, 65, 246);
      if (dist(b, b.dest) < (id === 5 ? 25 : 18)) {
        b.x = b.dest.x;
        b.y = b.dest.y;
        b.locked = true;
        spark(b, inks[b.i % 6]);
        s.drag = null;
        s.active = false;
        s.step++;
        fx("click", b.i);
        progress(s.step / (s.tiles.length + (id === 11 ? 1 : 0)));
      }
    } else if (id === 11) {
      const delta = twist(p, 315, 200, 9, 52);
      s.angle += delta;
      s.trace += Math.abs(delta);
      progress((s.step + clamp(s.trace / tau)) / (s.tiles.length + 1));
      if (Math.abs(delta) > 0.04) fx("wood", s.step);
    }
    if (id === 7) {
      const a = currentRoute(),
        b = s.route[s.step + 1];
      if (!b) return;
      const u = projection(p, a, b);
      if (dist(p, at(a, b, u)) < 28) {
        s.u = Math.max(s.u, u);
        if (s.u > 0.94) {
          s.step++;
          s.u = 0;
          fx("wood", s.step);
          spark(b, "#d4b577");
        }
        progress((s.step + s.u) / (s.route.length - 1));
      }
    }
    if (id === 8) s.pull = clamp((p.y - s.grab.y) / 46);
    if (id === 9) {
      const delta = twist(p, 210, 174, 15, 87);
      s.angle += delta;
      s.trace += Math.abs(delta);
      progress(0.3 + 0.7 * clamp(s.trace / (tau * (1 + v * 0.25))));
      if (Math.abs(delta) > 0.05) fx("swish", v);
    }
    if (id === 10) pipe(p);
  }
  function up(cancel = false) {
    if (id === 8 && s.active && s.pull > 0.2 && !cancel) {
      s.flight = 0;
      s.peak = s.pull;
      fx("wood", s.step);
    }
    if (s.drag) {
      Object.assign(s.drag, s.drag.home);
      s.drag = null;
    }
    s.active = false;
    s.pull = 0;
    s.grab = null;
    s.lastAngle = null;
  }
  function update(dt) {
    s.sparks = s.sparks.filter((a) => {
      a.life -= dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.vy += 45 * dt;
      return a.life > 0;
    });
    if (id === 8 && s.flight >= 0) {
      const before = s.flight;
      s.flight += dt / 0.59;
      if (before < 0.5 && s.flight >= 0.5) {
        const wanted = 0.35 + 0.15 * ((s.step + v) % 3);
        if (s.peak + 0.09 >= wanted) {
          fx("bell", s.step + v);
          spark(pt(210, 95), "#e5be7d");
          s.step++;
          s.p = Math.min(0.995, s.step / (v + 1));
        }
      }
      if (s.flight >= 1) {
        s.flight = -1;
        progress(s.step / (v + 1));
      }
    }
  }
  return {
    enter,
    down,
    move,
    up,
    update,
    draw: (c, t) => drawExtra(c, t, s),
    get progress() {
      return s.p;
    },
    get done() {
      return s.done;
    },
    exit() {
      up(true);
    },
    dispose() {
      s.sparks = [];
      s.tiles = [];
      s.route = [];
      s.ring = [];
      s.paths = [];
    },
  };
}
