import { games, key } from "./data.js";
import { firstGame } from "./first.js";
import {
  base,
  rect,
  oval,
  scenery,
  sprig,
  screw,
  stamp,
  icon,
  stageBack,
  grad,
  clamp,
  bead,
  line,
  inks,
} from "./art.js";
import { prefs, unlock, quiet, fx } from "./audio.js";
const $ = (id) => document.getElementById(id),
  stage = $("stage"),
  ctx = stage.getContext("2d"),
  room = $("room"),
  drawer = $("drawer");
const backdrop = document.createElement("canvas");
let extraFactory = null;
let id = 0,
  v = 0,
  game,
  version = 0,
  finger = null,
  finished = false,
  frame = 0,
  lastFrame = 0,
  lastPerc = -1,
  selected = null;
let save = { won: [], slots: Array(9).fill(null), sound: true, haptic: true };
const saveKey = "little-toy-house-v1";
try {
  const old = JSON.parse(localStorage.getItem(saveKey));
  if (old && Array.isArray(old.won)) {
    save.won = [
      ...new Set(
        old.won.filter((k) => Number.isInteger(k) && k >= 0 && k < 36),
      ),
    ];
    if (Array.isArray(old.slots))
      save.slots = save.slots.map((_, i) =>
        save.won.includes(old.slots[i]) ? old.slots[i] : null,
      );
    save.sound = old.sound !== false;
    save.haptic = old.haptic !== false;
  }
} catch {}
function persist() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(save));
  } catch {}
}
function refreshPrefs() {
  prefs(save.sound, save.haptic);
  $("audio").setAttribute("aria-pressed", save.sound);
  $("haptic").setAttribute("aria-pressed", save.haptic);
  $("haptic").disabled = typeof navigator.vibrate !== "function";
}
$("audio").onclick = () => {
  save.sound = !save.sound;
  refreshPrefs();
  unlock();
  if (save.sound) fx("bell");
  persist();
};
$("haptic").onclick = () => {
  save.haptic = !save.haptic;
  refreshPrefs();
  if (save.haptic) navigator.vibrate?.(8);
  persist();
};
function awaken() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(loop);
}
function endPointer(cancel = true) {
  const old = finger;
  finger = null;
  if (old !== null) {
    game?.up(cancel);
    if (stage.hasPointerCapture(old)) stage.releasePointerCapture(old);
  }
}
function gamePoint(e) {
  const r = stage.getBoundingClientRect(),
    s = Math.min(r.width / 420, r.height / 330);
  return {
    x: (e.clientX - r.left - (r.width - 420 * s) / 2) / s,
    y: (e.clientY - r.top - (r.height - 330 * s) / 2) / s,
  };
}
stage.addEventListener("pointerdown", (e) => {
  if (finger !== null || !e.isPrimary || e.button !== 0 || finished || !game)
    return;
  unlock();
  awaken();
  e.preventDefault();
  finger = e.pointerId;
  stage.setPointerCapture(finger);
  game.down(gamePoint(e));
});
stage.addEventListener("pointermove", (e) => {
  if (e.pointerId === finger) {
    const samples = e.getCoalescedEvents?.() || [];
    for (const sample of samples) game.move(gamePoint(sample));
    game.move(gamePoint(e));
  }
});
stage.addEventListener("pointerup", (e) => {
  if (e.pointerId === finger) {
    game.move(gamePoint(e));
    endPointer(false);
  }
});
for (const event of ["pointercancel", "lostpointercapture"])
  stage.addEventListener(event, (e) => {
    if (e.pointerId === finger) endPointer();
  });
window.addEventListener("blur", () => {
  endPointer();
  quiet();
});
function rebuildBackground() {
  const s = Math.min(2, Math.max(1, devicePixelRatio));
  stage.width = Math.round(420 * s);
  stage.height = Math.round(330 * s);
  backdrop.width = stage.width;
  backdrop.height = stage.height;
  const c = backdrop.getContext("2d");
  c.setTransform(s, 0, 0, s, 0, 0);
  stageBack(c, v);
  ctx.setTransform(s, 0, 0, s, 0, 0);
}
function catalog() {
  for (const host of [$("catalog"), $("mobilecatalog")]) {
    games.forEach((entry, i) => {
      const b = document.createElement("button");
      b.className = "toyitem";
      b.dataset.game = i;
      const pic = document.createElement("canvas");
      pic.setAttribute("aria-hidden", "true");
      icon(pic, i);
      const label = document.createElement("span");
      label.textContent = entry[0];
      const n = document.createElement("small");
      n.className = "nmark";
      b.append(pic, label, n);
      b.onclick = () => {
        drawer.close();
        enter(i, 0);
      };
      host.append(b);
    });
  }
}
function menuState() {
  document.querySelectorAll(".toyitem").forEach((b) => {
    let i = Number(b.dataset.game);
    b.setAttribute("aria-current", i === id);
    b.lastChild.textContent =
      save.won.filter((k) => Math.floor(k / 3) === i).length + "/3";
  });
  $("count").textContent = save.won.length;
  const levels = $("levels");
  levels.replaceChildren();
  games[id][2].forEach((name, j) => {
    const b = document.createElement("button");
    b.className = "level";
    b.dataset.variant = j;
    b.setAttribute("aria-current", j === v);
    b.textContent = (save.won.includes(key(id, j)) ? "✓ " : "") + name;
    b.onclick = () => enter(id, j);
    levels.append(b);
  });
}
async function enter(i, j) {
  const token = ++version;
  stage.setAttribute("aria-busy", "true");
  endPointer();
  quiet();
  game?.exit();
  game?.dispose();
  game = null;
  id = i;
  v = j;
  finished = false;
  lastPerc = -1;
  lastFrame = 0;
  $("result").hidden = true;
  $("title").textContent = games[id][0];
  $("levelcaption").textContent =
    "玩具 " + String(id + 1).padStart(2, "0") + "　/　" + games[id][2][v];
  $("instruction").textContent = games[id][1];
  menuState();
  rebuildBackground();
  const factory =
    i < 3
      ? firstGame
      : (extraFactory ??= (await import("./extra.js")).extraGame);
  if (token !== version) return;
  game = factory(i, j, fx);
  game.enter();
  stage.setAttribute("aria-busy", "false");
  paint(0);
  awaken();
}
function reset() {
  enter(id, v);
}
function paint(t) {
  ctx.drawImage(backdrop, 0, 0, 420, 330);
  game?.draw(ctx, t);
  const p = Math.round((game?.progress || 0) * 100);
  if (p !== lastPerc) {
    lastPerc = p;
    $("progress").textContent = p + "%";
    $("fill").style.width = p + "%";
  }
}
function loop(t) {
  frame = 0;
  if (document.hidden || drawer.open || room.open) return;
  const dt = lastFrame ? Math.min(0.05, (t - lastFrame) / 1000) : 0;
  lastFrame = t;
  game?.update(dt);
  paint(t / 1000);
  if (game?.done && !finished) {
    finished = true;
    endPointer();
    const k = key(id, v);
    if (!save.won.includes(k)) {
      save.won.push(k);
      const slot = save.slots.indexOf(null);
      if (slot >= 0) save.slots[slot] = k;
      persist();
    }
    $("prizename").textContent = games[id][3][v];
    $("result").hidden = false;
    menuState();
    fx("win", 3);
  }
  if (!finished) frame = requestAnimationFrame(loop);
}
$("reset").onclick = $("replay").onclick = reset;
$("next").onclick = () => enter((id + (v === 2 ? 1 : 0)) % 12, (v + 1) % 3);
$("pick").onclick = () => {
  endPointer();
  quiet();
  drawer.showModal();
};
$("toys").onclick = () => {
  room.close();
  drawer.close();
  awaken();
};
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
for (const d of [drawer, room]) {
  d.addEventListener("close", () => {
    lastFrame = 0;
    awaken();
  });
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
}
document.addEventListener("visibilitychange", () => {
  endPointer();
  quiet();
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else {
    lastFrame = 0;
    awaken();
  }
});
const points = Array.from({ length: 9 }, (_, i) => ({
  x: 89 + (i % 3) * 119,
  y: 66 + Math.floor(i / 3) * 75,
}));
function renderRoom() {
  const cv = $("roomview");
  cv.width = 840;
  cv.height = 508;
  const c = cv.getContext("2d");
  c.scale(2, 2);
  rect(c, 0, 0, 420, 254, 12, grad(c, 0, 0, 260, 254, "#d0dfcf", "#b6c9bb"));
  for (let i = 0; i < 21; i++)
    line(
      c,
      [
        [i * 22, 0],
        [i * 22, 254],
      ],
      "#e7eddc66",
      1,
    );
  for (let j = 0; j < 3; j++) {
    const y = 77 + j * 75;
    base(c, 23, y, 374, 9, 3, "#c4a079", 5);
    screw(c, 32, y + 4);
    screw(c, 388, y + 4);
  }
  sprig(c, 35, 75, 0.64);
  for (let i = 0; i < 9; i++) {
    const p = points[i],
      k = save.slots[i];
    oval(c, p.x, p.y + 5, 25, 5, "#778c712b");
    if (k !== null) {
      c.save();
      c.translate(p.x, p.y - 9);
      c.scale(1.55, 1.55);
      stamp(c, Math.floor(k / 3), k % 3);
      c.restore();
    } else {
      line(
        c,
        [
          [p.x - 4, p.y],
          [p.x + 4, p.y],
        ],
        "#80937e",
        1.3,
      );
      line(
        c,
        [
          [p.x, p.y - 4],
          [p.x, p.y + 4],
        ],
        "#80937e",
        1.3,
      );
    }
  }
  document.querySelectorAll("#shelfslots button").forEach((b, i) => {
    b.disabled = selected === null;
    const k = save.slots[i];
    b.setAttribute(
      "aria-label",
      "架位 " +
        (i + 1) +
        "，" +
        (k === null ? "空位" : games[Math.floor(k / 3)][3][k % 3]),
    );
  });
  $("roomtip").textContent = !save.won.length
    ? "完成任意一关，就能把第一件小摆件带回家。"
    : selected === null
      ? "选择一个摆件，再点架上的位置。"
      : "点一个架位摆放「" +
        games[Math.floor(selected / 3)][3][selected % 3] +
        "」。";
  const inv = $("inventory");
  inv.replaceChildren();
  for (const k of save.won) {
    const b = document.createElement("button"),
      cv = document.createElement("canvas");
    icon(cv, Math.floor(k / 3), k % 3);
    b.append(cv, document.createTextNode(games[Math.floor(k / 3)][3][k % 3]));
    b.setAttribute("aria-pressed", k === selected);
    b.onclick = () => {
      selected = k;
      renderRoom();
    };
    inv.append(b);
  }
}
function place(s) {
  if (selected === null) return;
  const old = save.slots.indexOf(selected);
  if (old >= 0) save.slots[old] = save.slots[s];
  save.slots[s] = selected;
  selected = null;
  persist();
  renderRoom();
  fx("click");
}
points.forEach((p, i) => {
  const b = document.createElement("button");
  b.dataset.slot = i;
  b.style.left = (p.x / 420) * 100 + "%";
  b.style.top = ((p.y - 12) / 254) * 100 + "%";
  let touchStart = null;
  b.onpointerdown = (e) => {
    if (e.isPrimary && e.pointerType === "touch")
      touchStart = [e.pointerId, e.clientX, e.clientY];
  };
  b.onpointercancel = () => {
    touchStart = null;
  };
  b.onpointerup = (e) => {
    if (
      touchStart &&
      e.pointerId === touchStart[0] &&
      Math.hypot(e.clientX - touchStart[1], e.clientY - touchStart[2]) < 12
    )
      place(i);
    touchStart = null;
  };
  b.onclick = () => place(i);
  $("shelfslots").append(b);
});
$("home").onclick = () => {
  endPointer();
  quiet();
  selected = null;
  renderRoom();
  room.showModal();
};
refreshPrefs();
catalog();
enter(0, 0);
