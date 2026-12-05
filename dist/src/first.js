import {
  base,
  rect,
  oval,
  bead,
  grad,
  line,
  shape,
  scenery,
  ring,
  flower,
  clamp,
  dist,
  shade,
  inks,
  paper,
  tau,
  screw,
} from "./art.js";
export function dominoPaths(v) {
  const n = [17, 21, 12][v];
  const path = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    return {
      x: 68 + u * 278,
      y:
        v === 0
          ? 194 - Math.sin(u * Math.PI) * 83
          : v === 1
            ? 178 - Math.sin(u * tau) * 42
            : 180 - u * 15,
    };
  });
  return v === 2
    ? [
        path,
        ...[-1, 1].map((sign) =>
          Array.from({ length: 7 }, (_, i) => ({
            x: 220 + i * 19,
            y: 169 + sign * (i + 1) * 9,
          })),
        ),
      ]
    : [path];
}
function domino(c, p, next, a, col, num) {
  const dx = next.x - p.x,
    dy = next.y - p.y,
    len = Math.hypot(dx, dy) || 1;
  const tx = dx / len,
    ty = dy / len;
  const wx = -ty * 8,
    wy = tx * 6;
  const lx = tx * 6,
    ly = ty * 4;
  const ux = tx * Math.sin(a) * 28,
    uy = ty * Math.sin(a) * 20 - Math.cos(a) * 34;
  const pt = (w, l, h) => [
    p.x + wx * w + lx * l + ux * h,
    p.y + wy * w + ly * l + uy * h,
  ];
  oval(
    c,
    p.x + 3 + ux * 0.32,
    p.y + 2,
    9 + Math.abs(ux) * 0.34,
    4,
    "#524c3934",
  );
  const face = [pt(-1, 0, 0), pt(1, 0, 0), pt(1, 0, 1), pt(-1, 0, 1)];
  shape(c, face, shade(col, -19));
  shape(
    c,
    [pt(1, 0, 0), pt(1, 1, 0), pt(1, 1, 1), pt(1, 0, 1)],
    shade(col, -33),
  );
  shape(
    c,
    [pt(-1, 0, 0), pt(-1, 1, 0), pt(-1, 1, 1), pt(-1, 0, 1)],
    shade(col, -12),
  );
  shape(
    c,
    [pt(-1, 1, 0), pt(1, 1, 0), pt(1, 1, 1), pt(-1, 1, 1)],
    grad(c, p.x, p.y - 30, 14, 32, shade(col, 25), col, shade(col, -15)),
  );
  shape(
    c,
    [pt(-1, 0, 1), pt(1, 0, 1), pt(1, 1, 1), pt(-1, 1, 1)],
    shade(col, 42),
  );
  line(c, [pt(-1, 1, 1), pt(1, 1, 1)], "#fff3dba8", 1.15);
  for (let k = 0; k < 1 + (num % 3); k++) {
    const [x, y] = pt((k - 1) * 0.34, 1, 0.64 + (k % 2) * 0.17);
    oval(c, x, y, 1.5, 1.5, paper);
  }
}
export function firstGame(id, v, fx) {
  let elapsed = -1,
    done = false,
    lastNote = -1,
    progress = 0,
    active = false,
    mask = null,
    mctx = null,
    cells = [],
    prev = null;
  const paths = id === 0 ? dominoPaths(v) : [],
    tiles = paths
      .flatMap((a, j) =>
        a.map((p, i) => ({
          p,
          next: a[i + 1] || {
            x: p.x + p.x - a[i - 1].x,
            y: p.y + p.y - a[i - 1].y,
          },
          time: (j ? 6 : 0) + i,
          i: i + (j ? 6 : 0),
        })),
      )
      .sort((a, b) => a.p.y - b.p.y);
  const pane = { x: 68, y: 79, w: 284, h: 161 };
  const start = [
      { x: 85, y: 142 },
      { x: 210, y: 82 },
      { x: 88, y: 85 },
    ][v],
    end = [
      { x: 340, y: 142 },
      { x: 210, y: 238 },
      { x: 336, y: 235 },
    ][v];
  let anchor = null,
    baseline = 0;
  function enter() {
    if (id !== 1) return;
    mask = document.createElement("canvas");
    mask.width = pane.w;
    mask.height = pane.h;
    mctx = mask.getContext("2d");
    mctx.fillStyle = ["#dfe9e2ec", "#bad6d9c7", "#e6d7b0de"][v];
    if (v === 0) mctx.fillRect(0, 0, mask.width, mask.height);
    else if (v === 1) {
      for (let i = 0; i < 9; i++) {
        let x = 15 + i * 32;
        line(
          mctx,
          [
            [x, 5],
            [x + 6, 48],
            [x - 4, 102],
            [x + 4, 154],
          ],
          "#bcd7d9e8",
          19 + (i % 3) * 3,
        );
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const x = 51 + (i % 3) * 90,
          y = 40 + Math.floor(i / 3) * 80;
        oval(mctx, x, y, 40, 33, "#e5d7b5f5");
        oval(mctx, x + 21, y - 12, 19, 16, "#ecdfbcdf");
      }
    }
    for (let i = 0; i < 85; i++) {
      let x = (i * 71.4) % pane.w,
        y = (i * 39.3) % pane.h;
      if (v === 1) {
        oval(mctx, x, y, 2, 4, "#faffff99");
        line(
          mctx,
          [
            [x - 1, y],
            [x + 1, y - 3],
          ],
          "#8aaead",
          1,
        );
      } else if (v === 2) flower(mctx, x, y, 1.7 + (i % 4), "#d8bc87");
      else oval(mctx, x, y, 6 + (i % 18), 2 + (i % 6), "#ffffff36");
    }
    const pixels = mctx.getImageData(0, 0, pane.w, pane.h).data;
    cells = Array.from({ length: 23 * 13 }, (_, i) => ({
      x: pane.x + (((i % 23) + 0.5) * pane.w) / 23,
      y: pane.y + ((Math.floor(i / 23) + 0.5) * pane.h) / 13,
      clear: false,
    })).filter(
      (cell) =>
        pixels[
          4 *
            (Math.floor(cell.y - pane.y) * pane.w +
              Math.floor(cell.x - pane.x)) +
            3
        ] > 90,
    );
  }
  function wipe(p) {
    let from = prev || p,
      steps = Math.max(1, Math.ceil(dist(from, p) / 10));
    mctx.globalCompositeOperation = "destination-out";
    line(
      mctx,
      [
        [from.x - pane.x, from.y - pane.y],
        [p.x - pane.x, p.y - pane.y],
      ],
      "#fff",
      46,
    );
    oval(mctx, p.x - pane.x, p.y - pane.y, 23, 23, "#fff");
    mctx.globalCompositeOperation = "source-over";
    for (let j = 1; j <= steps; j++) {
      const q = {
        x: from.x + ((p.x - from.x) * j) / steps,
        y: from.y + ((p.y - from.y) * j) / steps,
      };
      cells.forEach((cell) => {
        if (!cell.clear && dist(cell, q) < 24) cell.clear = true;
      });
    }
    prev = p;
    const old = progress;
    progress = clamp(cells.filter((c) => c.clear).length / cells.length / 0.94);
    if (progress > old + 0.001) fx("swish", 2);
    if (progress >= 1) {
      mctx.clearRect(0, 0, pane.w, pane.h);
      done = true;
    }
  }
  function handle() {
    return {
      x: start.x + (end.x - start.x) * progress,
      y: start.y + (end.y - start.y) * progress,
    };
  }
  function down(p) {
    if (done) return;
    if (id === 0) {
      if (
        elapsed < 0 &&
        dist(p, { x: paths[0][0].x, y: paths[0][0].y - 12 }) < 36
      ) {
        elapsed = 0;
        fx("wood", 0);
      }
    } else if (id === 1) {
      if (
        p.x > pane.x - 18 &&
        p.x < pane.x + pane.w + 18 &&
        p.y > pane.y - 18 &&
        p.y < pane.y + pane.h + 18
      ) {
        active = true;
        wipe(p);
      }
    } else if (dist(p, handle()) < 39) {
      active = true;
      anchor = p;
      baseline = progress;
      fx("swish", 0);
    }
  }
  function move(p) {
    if (!active || done) return;
    if (id === 1) wipe(p);
    else {
      let dx = end.x - start.x,
        dy = end.y - start.y;
      const old = progress;
      progress = clamp(
        Math.max(
          progress,
          baseline +
            ((p.x - anchor.x) * dx + (p.y - anchor.y) * dy) /
              (dx * dx + dy * dy),
        ),
      );
      if (progress > old + 0.003) fx("swish", 4);
      if (progress > 0.965) {
        progress = 1;
        done = true;
      }
    }
  }
  function update(dt) {
    if (id !== 0 || elapsed < 0 || done) return;
    elapsed += dt;
    let n = elapsed / 0.105;
    const total = Math.max(...tiles.map((a) => a.time)) + 2;
    progress = clamp(n / total);
    if (Math.floor(n) > lastNote) {
      lastNote = Math.floor(n);
      fx("wood", lastNote % 7);
    }
    if (progress >= 1) done = true;
  }
  function draw(c, t) {
    if (id === 0) {
      const p = paths[0][0];
      paths.forEach((a) => {
        c.setLineDash([2, 5]);
        line(
          c,
          a.map((q) => [q.x, q.y + 1]),
          "#aa9f7a",
          1.4,
        );
        c.setLineDash([]);
      });
      flower(c, 337, 218, 9, "#e1aa84");
      flower(c, 324, 223, 5, "#e6c078");
      tiles.forEach((a) =>
        domino(
          c,
          a.p,
          a.next,
          clamp((elapsed / 0.105 - a.time) * 0.81) * 1.47,
          inks[Math.floor(a.i / 3) % 6],
          a.i,
        ),
      );
      if (elapsed < 0) ring(c, { x: p.x + 1, y: p.y - 11 }, t, 17);
      return;
    }
    if (id === 1) {
      base(c, 59, 69, 302, 181, 9, "#ae8766", 5);
      scenery(c, pane.x, pane.y, pane.w, pane.h, v);
      c.drawImage(mask, pane.x, pane.y);
      line(
        c,
        [
          [74, 82],
          [344, 82],
        ],
        "#fff7e0",
        1.5,
      );
      if (prev && active) {
        c.save();
        c.translate(prev.x, prev.y);
        c.rotate(-0.18);
        base(c, -19, -9, 38, 20, 6, "#88ab9c", 2);
        for (let i = 0; i < 4; i++)
          line(
            c,
            [
              [-12 + i * 7, -4],
              [-12 + i * 7, 5],
            ],
            "#b6d0be",
            1,
          );
        c.restore();
      } else if (!progress) {
        ring(c, { x: 127, y: 159 }, t);
        line(
          c,
          [
            [110, 161],
            [143, 161],
          ],
          "#7c9b91",
          2,
        );
      }
      return;
    }
    const col = ["#dda385", "#92bab1", "#a5b7cd"][v];
    base(c, 69, 74, 282, 173, 13, col, 6);
    rect(
      c,
      79,
      84,
      262,
      152,
      8,
      grad(c, 79, 84, 200, 140, shade(col, 33), col),
    );
    if (v === 2) scenery(c, 93, 94, 234, 126, 2);
    else if (v === 0) {
      for (let i = 0; i < 7; i++) {
        let a = (i * tau) / 7;
        flower(
          c,
          210 + Math.cos(a) * 69,
          159 + Math.sin(a) * 34,
          12,
          i % 2 ? "#fff0c8" : "#e8bb83",
        );
      }
      flower(c, 210, 159, 23, paper);
    } else {
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(210, 159, 18 + i * 12, 0.4 + i * 0.4, 5 + i * 0.3);
        c.strokeStyle = ["#eadeb2", "#f6efcf", "#6c998e", "#dcab8b"][i];
        c.lineWidth = 6;
        c.stroke();
      }
    }
    if (progress < 1) {
      const h = handle();
      c.save();
      c.beginPath();
      c.roundRect(72, 76, 276, 169, 12);
      c.clip();
      const corners =
        v === 0
          ? [
              [h.x, 76],
              [350, 76],
              [350, 245],
              [h.x, 245],
            ]
          : v === 1
            ? [
                [72, h.y],
                [350, h.y],
                [350, 245],
                [72, 245],
              ]
            : [
                [h.x - 107, h.y + 120],
                [h.x + 107, h.y - 120],
                [450, -35],
                [450, 330],
                [-40, 330],
              ];
      shape(
        c,
        corners,
        grad(
          c,
          70,
          75,
          280,
          170,
          "#e5f5f1ac",
          "#fbfffa74",
          "#cbe1f2b0",
          "#fff3d5b4",
        ),
        "#ffffffc0",
      );
      c.clip();
      for (let i = 0; i < 5; i++)
        line(
          c,
          [
            [55 + i * 80, 246],
            [170 + i * 80, 74],
          ],
          "#ffffff4f",
          4 + (i % 2) * 7,
        );
      c.restore();
      c.setLineDash([2, 5]);
      line(
        c,
        [
          [h.x, h.y],
          [end.x, end.y],
        ],
        "#7a786d",
        1.5,
      );
      c.setLineDash([]);
      shape(
        c,
        [
          [h.x - 8, h.y - 12],
          [h.x + 19, h.y - 5],
          [h.x + 3, h.y + 13],
        ],
        grad(c, h.x - 8, h.y - 10, 20, 15, "#fefcf2", "#a4c1c6", "#fff8dc"),
        "#fbf9e4",
      );
      if (!active) ring(c, h, t, 18);
    }
  }
  return {
    enter,
    down,
    move,
    up() {
      active = false;
      prev = null;
      anchor = null;
    },
    update,
    draw,
    get progress() {
      return progress;
    },
    get done() {
      return done;
    },
    exit() {
      active = false;
    },
    dispose() {
      if (mask) {
        mask.width = mask.height = 0;
        mask = null;
        mctx = null;
      }
      cells = [];
    },
  };
}
