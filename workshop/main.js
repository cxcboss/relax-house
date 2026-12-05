import { inlay, materialState } from "./material.js";
import {
  background,
  cog,
  brass,
  jade,
  coral,
  disc,
  moon,
  star,
  bell,
  scene,
  plate,
  ring,
  TAU,
} from "./art.js";
import { domino } from "./domino.js";
import { clean, film } from "./surface.js";
import { marble } from "./marble.js";
import { gear } from "./gear.js";
import { note, quiet, preferences, unlock } from "./sound.js";
const entries = [
  [
    "铃径骨牌",
    "让最后一块骨牌敲响铜铃。",
    ["第一声铃", "转角回声", "山谷双铃"],
    ["黄铜门铃", "转角风铃", "山谷双铃"],
    domino,
  ],
  [
    "夜窗清洁",
    "擦出玻璃背后的灯火。",
    ["薄雾窗", "封蜡窗", "叠影玻璃"],
    ["巷口夜灯", "暖窗小景", "雨夜灯街"],
    clean,
  ],
  [
    "揭膜星图",
    "完整揭下薄膜，让星图显影。",
    ["直线星轨", "斜月折线", "双层星云"],
    ["北斗盘", "弯月珐琅", "双层星图"],
    film,
  ],
  [
    "重力八音盒",
    "让滚珠落进刻着月牙的杯。",
    ["独木桥", "双岔道", "回旋坡"],
    ["月牙音杯", "铜星音杯", "回旋音匣"],
    marble,
  ],
  [
    "月相小钟",
    "接通发条，让月相钟走起来。",
    ["搭一座桥", "两档发条", "双轴月轮"],
    ["怀表芯", "旅行小钟", "双轴月钟"],
    gear,
  ],
];
const $ = (s) => document.getElementById(s),
  cv = $("stage"),
  c = cv.getContext("2d"),
  panel = $("panel"),
  body = $("panelbody");
let save = { won: {}, slots: [null, null, null], sound: true, touch: true };
try {
  let x = JSON.parse(localStorage.getItem("rain-workshop-v2"));
  if (x && typeof x.won === "object" && x.won && Array.isArray(x.slots)) {
    for (let k = 0; k < 15; k++)
      if (x.won[k] === 1 || x.won[k] === 2) save.won[k] = x.won[k];
    save.slots = save.slots.map((_, i) =>
      Number.isInteger(x.slots[i]) && save.won[x.slots[i]] ? x.slots[i] : null,
    );
    save.sound = x.sound !== false;
    save.touch = x.touch !== false;
  }
} catch {}
function persist() {
  try {
    localStorage.setItem("rain-workshop-v2", JSON.stringify(save));
  } catch {}
}
let id = 0,
  v = 0,
  game,
  back,
  finger = null,
  frame = 0,
  previous = 0,
  completed = false,
  reward = null,
  elapsed = 0,
  pending = false,
  mode = "",
  selected = null;
function button(name, fn, cls = "") {
  let b = document.createElement("button");
  b.textContent = name;
  if (cls) b.className = cls;
  b.onclick = () => {
    unlock();
    fn();
    wake();
  };
  return b;
}
function actions(list) {
  $("actions").replaceChildren(
    ...list.map((a) => {
      let b = button(a.name, a.run, a.primary ? "primary" : "");
      if (a.selected !== undefined) b.setAttribute("aria-pressed", a.selected);
      return b;
    }),
  );
}
function hint(s) {
  if ($("hint").textContent !== s) $("hint").textContent = s;
}
function win(starred, story) {
  if (completed) return;
  completed = true;
  const k = id * 3 + v,
    first = !save.won[k];
  save.won[k] = Math.max(starred ? 2 : 1, save.won[k] || 0);
  if (first && save.slots.includes(null))
    save.slots[save.slots.indexOf(null)] = k;
  persist();
  reward = { first, starred, story, k };
  hint(story);
  note("win");
  pending = true;
  elapsed = 0;
}
function release(cancel) {
  if (finger === null) return;
  let f = finger;
  finger = null;
  game?.up?.(cancel);
  wake();
  if (cv.hasPointerCapture(f)) cv.releasePointerCapture(f);
}
function loadGame(i, j) {
  release(true);
  quiet();
  if (panel.open) panel.close();
  id = i;
  v = j;
  completed = pending = false;
  previous = 0;
  let e = entries[i];
  $("series").textContent = "雨夜修理铺　/　" + e[0] + "　" + (j + 1) + "·3";
  $("title").textContent = e[2][j];
  $("goal").textContent = e[1];
  back = background(i);
  game = e[4](j, { actions, hint, win, note });
  paint(performance.now());
  wake();
}
function paint(t) {
  c.setTransform(cv.width / 400, 0, 0, cv.height / 400, 0, 0);
  c.clearRect(0, 0, 400, 400);
  c.drawImage(back, 0, 0, 400, 400);
  game?.draw(c, t);
  const state = materialState(
    ["garden", "town", "dial", "jade", "movement"][id],
  );
  if (cv.dataset.material !== state) {
    cv.dataset.material = state;
    cv.setAttribute("aria-busy", state === "loading");
  }
}
function tick(t) {
  frame = 0;
  if (document.hidden || panel.open) return;
  let dt = previous ? Math.min(0.05, (t - previous) / 1000) : 0;
  previous = t;
  game?.step?.(dt);
  paint(t);
  if (pending && (elapsed += dt) > 0.82) {
    pending = false;
    showAward();
    return;
  }
  if (pending || game?.active) frame = requestAnimationFrame(tick);
}
function wake() {
  if (!frame && !document.hidden && !panel.open) {
    previous = 0;
    frame = requestAnimationFrame(tick);
  }
}
function point(e) {
  let r = cv.getBoundingClientRect();
  return {
    x: ((e.clientX - r.x) * 400) / r.width,
    y: ((e.clientY - r.y) * 400) / r.height,
  };
}
cv.onpointerdown = (e) => {
  if (!e.isPrimary || finger !== null || completed) return;
  e.preventDefault();
  unlock();
  finger = e.pointerId;
  cv.setPointerCapture(finger);
  game.down?.(point(e));
  wake();
};
cv.onpointermove = (e) => {
  if (e.pointerId === finger) {
    game.move?.(point(e));
    wake();
  }
};
cv.onpointerup = (e) => {
  if (e.pointerId === finger) {
    game.move?.(point(e));
    release(false);
  }
};
cv.onpointercancel = cv.onlostpointercapture = (e) => {
  if (e.pointerId === finger) release(true);
};
function open(title, type) {
  release(true);
  quiet();
  mode = type;
  $("paneltitle").textContent = title;
  body.replaceChildren();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function text(tag, s, cls = "") {
  let p = document.createElement(tag);
  p.textContent = s;
  p.className = cls;
  return p;
}
function menu() {
  open("挑一件玩具", "menu");
  entries.forEach((e, i) => {
    let group = document.createElement("section");
    group.className = "chapter";
    group.append(text("h3", e[0]));
    let row = document.createElement("div");
    e[2].forEach((n, j) => {
      let val = save.won[i * 3 + j] || 0;
      let b = button((val === 2 ? "★ " : val ? "✓ " : "") + n, () => {
        if (i === id && j === v) {
          panel.close();
          return;
        }
        loadGame(i, j);
      });
      b.dataset.choice = i + "-" + j;
      if (i === id && j === v) b.setAttribute("aria-current", "true");
      row.append(b);
    });
    group.append(row);
    body.append(group);
  });
  if (typeof navigator.vibrate === "function") {
    const h = button("触感 " + (save.touch ? "开" : "关"), () => {
      save.touch = !save.touch;
      prefs();
      persist();
      h.textContent = "触感 " + (save.touch ? "开" : "关");
      h.setAttribute("aria-pressed", save.touch);
    });
    h.setAttribute("aria-pressed", save.touch);
    body.append(h);
  }
}
function thumb(k, size = 88, animate = false) {
  let el = document.createElement("canvas");
  el.width = el.height = 144;
  el.setAttribute("aria-hidden", "true");
  el.style.cssText =
    "display:block;margin:auto;width:" +
    size +
    "px;height:" +
    size +
    "px;max-width:100%;pointer-events:none";
  const d = el.getContext("2d");
  d.scale(1.5, 1.5);
  let i = Math.floor(k / 3),
    j = k % 3;
  function render(t) {
    d.clearRect(0, 0, 96, 96);
    d.save();
    d.translate(48, 48);
    if (i === 0) {
      plate(d, -27, 21, 54, 5, 2, brass);
      for (let n = 0; n <= j; n++) {
        let x = (n - j * 0.5) * 16;
        bell(d, x, 1 + 3 * (n % 2), 0.6 * n + t * 0.005);
      }
      lineTop(d, j);
    } else if (i === 1) {
      plate(d, -30, -23, 60, 48, 5, brass);
      if (!inlay(d, "town", -26, -19, 52, 39, 2)) scene(d, -26, -19, 52, 39, j);
      if (t) star(d, -19 + ((t * 0.012) % 38), -11, 2.3);
    } else if (i === 2) {
      d.rotate(t * 0.00034);
      disc(d, 0, 0, 26, brass);
      disc(d, 0, 0, 22, ["#64879a", "#24405c", "#212a42"]);
      moon(d, 2, -2, 12);
      star(d, 12, 9, 4 + j);
    } else if (i === 3) {
      plate(d, -29, 7, 58, 16, 6, jade);
      disc(
        d,
        5 + Math.sin(t * 0.002) * 14,
        -4 - Math.abs(Math.sin(t * 0.003)) * 9,
        9,
        brass,
      );
      for (let z = 0; z <= j; z++) star(d, -14 + z * 11, 12, 3);
    } else {
      disc(d, 0, 0, 27, brass);
      disc(d, 0, 0, 22, ["#c1d9c0", "#749482", "#32584f"]);
      cog(d, 0, 0, 15 + j * 2, 0.2 + t * 0.0015, brass);
    }
    d.restore();
  }
  render(0);
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let start = performance.now(),
      last = 0;
    function show(t) {
      if (!el.isConnected || !panel.open || mode !== "award" || document.hidden)
        return;
      if (t - last >= 32) {
        render(t - start);
        last = t;
      }
      requestAnimationFrame(show);
    }
    requestAnimationFrame(show);
  }
  return el;
}
function lineTop(d, j) {
  d.strokeStyle = "#c29f66";
  d.lineWidth = 3;
  d.beginPath();
  d.moveTo(-19, -14);
  d.lineTo(19, -14);
  d.stroke();
}
function showAward() {
  let { k, first, starred, story } = reward;
  open(first ? "修好了" : "再次修好", "award");
  let wrap = document.createElement("div");
  wrap.className = "award";
  wrap.append(
    thumb(k, 110, true),
    text("h3", entries[id][3][v]),
    text("p", story),
    text(
      "p",
      starred ? "★　匠心挑战完成" : "✓　完成修理，可再试匠心挑战",
      "win",
    ),
    button("再玩一次", () => loadGame(id, v)),
    button(
      "下一件",
      () => loadGame((id + (v === 2 ? 1 : 0)) % 5, (v + 1) % 3),
      "primary",
    ),
  );
  body.append(wrap);
}
function shelf() {
  open("我的陈列柜", "shelf");
  let keys = Object.keys(save.won).map(Number);
  body.append(
    text(
      "p",
      selected === null
        ? keys.length
          ? "选一件作品，再点架位。"
          : "修好第一件玩具后，就可以把它放在这里。"
        : "点一个架位，摆上所选作品。",
      "roomnote",
    ),
  );
  let grid = document.createElement("div");
  grid.className = "shelfgrid";
  save.slots.forEach((k, i) => {
    let b = button(
      k == null ? "空架位" : entries[Math.floor(k / 3)][3][k % 3],
      () => {
        if (selected === null) return;
        let prev = save.slots.indexOf(selected);
        if (prev >= 0) save.slots[prev] = save.slots[i];
        save.slots[i] = selected;
        selected = null;
        persist();
        note("wood");
        shelf();
      },
    );
    if (k != null) b.prepend(thumb(k, 42));
    b.setAttribute("aria-label", "架位 " + (i + 1));
    grid.append(b);
  });
  body.append(grid);
  let inv = document.createElement("div");
  inv.className = "inv";
  keys.forEach((k) => {
    let b = button(entries[Math.floor(k / 3)][3][k % 3], () => {
      selected = k;
      shelf();
    });
    b.setAttribute("aria-pressed", selected === k);
    inv.append(b);
  });
  body.append(inv);
}
function prefs() {
  preferences(save.sound, save.touch);
  $("sound").textContent = save.sound ? "音效 开" : "音效 关";
  $("sound").setAttribute("aria-pressed", save.sound);
}
$("choose").onclick = menu;
$("retry").onclick = () => loadGame(id, v);
$("shelf").onclick = () => {
  selected = null;
  shelf();
};
$("close").onclick = () => panel.close();
panel.addEventListener("close", () => {
  if (completed && !pending && mode === "award") {
    actions([
      { name: "再玩一次", run: () => loadGame(id, v) },
      { name: "选关", run: menu },
    ]);
  }
  wake();
});
$("sound").onclick = () => {
  save.sound = !save.sound;
  prefs();
  unlock();
  persist();
  if (save.sound) note("bell");
};
document.addEventListener("visibilitychange", () => {
  release(true);
  quiet();
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else wake();
});
window.addEventListener("workshop-material", wake);
prefs();
loadGame(0, 0);
