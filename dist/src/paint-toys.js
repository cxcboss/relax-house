import {
  base,
  rect,
  oval,
  bead,
  grad,
  line,
  shape,
  ring,
  flower,
  gear,
  clamp,
  inks,
  paper,
  tau,
  screw,
  shade,
} from "./art.js";
import { blend, pt } from "./layout.js";
const xy = (p) => [p.x, p.y],
  col = (i, v) => inks[(i + v) % 6];
function dashed(c, pts, color = "#a0936d") {
  c.setLineDash([3, 5]);
  line(c, pts, color, 1.6);
  c.setLineDash([]);
}
function boltTray(c, x, y, w, h, color) {
  base(c, x, y, w, h, 12, color, 5);
  screw(c, x + 9, y + 9);
  screw(c, x + w - 9, y + 9);
}
function sand(c, t, s) {
  const { v, paths, step, u } = s;
  for (let k = 0; k <= paths.length; k++) {
    c.save();
    const gap = k <= step ? Math.min(1, step) * 4 * k : 0;
    c.translate(0, gap);
    c.beginPath();
    const above =
        k > 0
          ? paths[k - 1]
          : [
              { x: 93, y: 90 },
              { x: 327, y: 90 },
            ],
      below =
        k < paths.length
          ? paths[k]
          : [
              { x: 93, y: 229 },
              { x: 327, y: 229 },
            ];
    c.moveTo(87, above[0].y);
    c.lineTo(334, above[1].y);
    c.lineTo(334, below[1].y);
    c.lineTo(87, below[0].y);
    c.closePath();
    c.clip();
    base(c, 95, 96, 232, 126, 15, "#d7ae76", 8);
    c.beginPath();
    c.roundRect(96, 96, 230, 125, 15);
    c.clip();
    for (let j = 0; j < 7; j++) {
      const pts = [
        [91, 240],
        [91, 101 + j * 17],
      ];
      for (let x = 0; x <= 240; x += 6) {
        pts.push([
          93 + x,
          101 + j * 17 + 6 * Math.sin(x * 0.028 + j * 0.47 + v),
        ]);
      }
      pts.push([334, 240]);
      shape(
        c,
        pts,
        grad(
          c,
          0,
          100 + j * 17,
          0,
          24,
          shade(col(j, v), 20),
          col(j, v),
          shade(col(j, v), -15),
        ),
      );
    }
    for (let i = 0; i < 350; i++)
      oval(
        c,
        96 + ((i * 61.9) % 230),
        97 + ((i * 47.13) % 125),
        0.6 + (i % 2) * 0.3,
        0.5,
        i % 3 ? "#fff8e366" : "#91795344",
      );
    c.restore();
  }
  if (step < paths.length) {
    const [a, b] = paths[step],
      p = pt(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u);
    dashed(c, [xy(a), xy(b)], "#fff5da");
    line(c, [xy(a), xy(p)], "#735c48", 3);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(-0.55);
    shape(
      c,
      [
        [-5, 1],
        [3, -25],
        [13, -20],
        [4, 1],
      ],
      grad(c, 0, -22, 10, 18, "#fbfbec", "#9bb3ac", "#f5f9e9"),
    );
    base(c, 2, -43, 13, 24, 4, "#bd8b69", 2);
    screw(c, 8, -35);
    c.restore();
    if (!s.active) ring(c, p, t, 18);
  }
}
function bubbleMat(c, t, s) {
  const { v } = s;
  const body = ["#b6c9af", "#b5cacf", "#d2b7bb"][v];
  base(c, 69, 66, 282, 186, 24, body, 6);
  rect(c, 76, 72, 268, 172, 20, null, "#ffffff76");
  for (let i = 0; i < s.ring.length; i++) {
    const p = s.ring[i],
      color = col(Math.floor(i / 4), v);
    oval(c, p.x, p.y + 2, 19, 19, shade(body, -12));
    oval(c, p.x, p.y, 18.4, 18.4, shade(body, 25));
    if (!p.locked) bead(c, p.x, p.y - 1, 15.5, color);
    else {
      oval(
        c,
        p.x,
        p.y,
        15,
        15,
        grad(
          c,
          p.x - 8,
          p.y - 14,
          12,
          25,
          shade(color, -27),
          color,
          shade(color, 32),
        ),
      );
      line(
        c,
        [
          [p.x - 4, p.y + 2],
          [p.x, p.y + 4],
          [p.x + 6, p.y - 3],
        ],
        "#fff4dcaa",
        1.2,
      );
    }
  }
}
function token(c, x, y, i, color, slot) {
  let r = 14;
  if (i % 5 === 0) {
    oval(c, x, y + (slot ? 0 : 3), r, r, shade(color, -32));
    if (!slot) bead(c, x, y, r, color);
  } else if (i % 5 === 1) {
    rect(c, x - r, y - r + (slot ? 0 : 3), r * 2, r * 2, 5, shade(color, -30));
    if (!slot) base(c, x - r, y - r, r * 2, r * 2, 5, color, 2);
  } else if (i % 5 === 2) {
    const pts = [
      [x, y - r - 3],
      [x + r + 2, y + r - 2],
      [x - r - 2, y + r - 2],
    ];
    shape(
      c,
      pts.map(([a, b]) => [a, b + 3]),
      shade(color, -30),
    );
    shape(
      c,
      pts,
      slot
        ? shade(color, -26)
        : grad(c, x - r, y - r, r * 2, r * 2, shade(color, 35), color),
    );
  } else if (i % 5 === 3) {
    if (slot) {
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6;
        oval(
          c,
          x + Math.cos(a) * 7.8,
          y + Math.sin(a) * 7.8,
          5.9,
          5.9,
          shade(color, -28),
        );
      }
      oval(c, x, y, 6, 6, shade(color, -28));
    } else flower(c, x, y, 15, color);
  } else {
    gear(c, x, y, 15, slot ? "#8e9b86" : color, 0.2);
  }
}
function pencil(c, x, y, i, color) {
  const len = 51;
  c.save();
  c.translate(x, y);
  base(c, -6, -len / 2, 12, len, 2, color, 2);
  rect(c, -4, -23, 2, 43, 1, shade(color, 39));
  shape(
    c,
    [
      [-6, -len / 2],
      [0, -len / 2 - 12],
      [6, -len / 2],
    ],
    "#d5b991",
  );
  shape(
    c,
    [
      [-2.6, -len / 2 - 7],
      [0, -len / 2 - 12],
      [2.6, -len / 2 - 7],
    ],
    shade(color, -28),
  );
  for (let j = 0; j <= i; j++)
    line(
      c,
      [
        [-4, 18 - j * 3],
        [4, 18 - j * 3],
      ],
      paper,
      1.4,
    );
  c.restore();
}
function organize(c, t, s) {
  const id = s.id,
    v = s.v;
  if (id === 5) {
    boltTray(c, 84, 66, 252, 109, "#a3b9a6");
    rect(c, 93, 75, 234, 92, 10, null, "#d2dfc8");
  } else if (id === 6) {
    boltTray(c, 66, 69, 288, 91, "#bfa27d");
    rect(c, 75, 77, 270, 73, 8, "#aa916f");
  } else {
    boltTray(c, 76, 74, 269, 99, "#a4b5a5");
    for (let j = 0; j < 5; j++)
      line(
        c,
        [
          [99 + j * 42, 149],
          [117 + j * 42, 96],
        ],
        "#c6d0bd",
        1,
      );
  }
  if (id !== 11)
    line(
      c,
      [
        [82, 187],
        [337, 187],
      ],
      "#c4baa1",
      1,
    );
  for (const b of s.tiles) {
    const p = b.dest,
      color = col(b.i, v);
    if (id === 5) token(c, p.x, p.y, b.i, "#a2b2a2", true);
    if (id === 6) {
      rect(c, p.x - 9, p.y - 32, 18, 65, 7, "#806d56");
      rect(c, p.x - 6, p.y - 29, 12, 59, 4, shade(color, -16));
      for (let j = 0; j <= b.i; j++)
        line(
          c,
          [
            [p.x - 5, p.y + 19 - j * 4],
            [p.x + 5, p.y + 19 - j * 4],
          ],
          paper,
          2,
        );
    }
    if (id === 11) {
      oval(c, p.x, p.y, 24, 24, "#899a8a");
      oval(c, p.x, p.y + 1, 21.5, 20.5, "#b2c0aa");
      c.setLineDash([2, 4]);
      c.beginPath();
      c.arc(p.x, p.y, 19, 0, tau);
      c.strokeStyle = shade(color, -14);
      c.lineWidth = 1.5;
      c.stroke();
      c.setLineDash([]);
      bead(c, p.x, p.y, 6, "#cbb789");
      oval(c, p.x, p.y, 3, 3, color);
    }
  }
  for (const b of [
    ...s.tiles.filter((b) => b !== s.drag),
    ...(s.drag ? [s.drag] : []),
  ]) {
    const color = col(b.i, v);
    if (!b.locked)
      oval(
        c,
        b.x + 2,
        b.y + (id === 6 ? 27 : 14),
        id === 6 ? 10 : 17,
        4,
        "#625a412a",
      );
    if (id === 5) token(c, b.x, b.y, b.i, color, false);
    if (id === 6) pencil(c, b.x, b.y, b.i, color);
    if (id === 11)
      gear(
        c,
        b.x,
        b.y,
        24,
        color,
        (b.i % 2 ? -1 : 1) * s.angle + (b.i % 2) * 0.24,
      );
  }
  if (id === 11) {
    const ready = s.tiles.every((b) => b.locked);
    if (!ready) {
      if (s.drag) ring(c, s.drag.dest, t, 20);
      return;
    }
    oval(c, 315, 200, 31, 28, "#b6c7ad");
    const a = s.angle - 0.85;
    line(
      c,
      [
        [315, 200],
        [315 + 20 * Math.cos(a), 200 + 20 * Math.sin(a)],
      ],
      "#a17c54",
      7,
    );
    bead(c, 315, 200, 5, "#b8a77a");
    bead(c, 315 + 20 * Math.cos(a), 200 + 20 * Math.sin(a), 7, "#d49a79");
    if (ready && !s.done) ring(c, pt(315, 200), t, 32);
  }
  if (s.drag) ring(c, s.drag.dest, t, 20);
}
function marble(c, t, s) {
  const pts = s.route.map(xy);
  line(
    c,
    pts.map(([x, y]) => [x, y + 5]),
    "#9b805f",
    27,
  );
  line(c, pts, "#dfbd8e", 28);
  line(c, pts, "#b3926c", 18);
  line(c, pts, "#a58764", 13);
  line(c, pts, "#c6a879", 9);
  for (let i = 1; i < s.route.length - 1; i++) {
    const p = s.route[i];
    oval(c, p.x, p.y, 3.3, 3.3, i <= s.step ? "#f9d69b" : "#ac8d64");
  }
  const last = s.route.at(-1);
  oval(c, last.x, last.y, 16, 15, "#c19f70");
  oval(c, last.x, last.y, 10.5, 10, "#846d50");
  const a = s.route[s.step],
    b = s.route[s.step + 1] || a,
    p = pt(a.x + (b.x - a.x) * s.u, a.y + (b.y - a.y) * s.u);
  oval(c, p.x + 3, p.y + 5, 10, 6, "#5d62412d");
  bead(c, p.x, p.y - 2, 11, inks[3 + s.v]);
  if (!s.active && !s.done) ring(c, p, t, 16);
}
function spring(c, t, s) {
  const n = s.v + 1;
  const x = 210;
  const dx = s.flight < 0 ? 0 : Math.sin(Math.PI * s.flight);
  const capY = 187 + s.pull * 38 - dx * 13;
  base(c, 133, 230, 154, 15, 6, "#9aaf9c", 5);
  base(c, 191, 215, 38, 18, 5, "#c0aa83", 3);
  for (let i = 0; i < 9; i++) {
    let y = 224 - ((224 - capY) * i) / 8;
    c.beginPath();
    c.ellipse(x, y, 13, 4, 0.1, 0, tau);
    c.strokeStyle = i % 2 ? "#91a6a1" : "#778e88";
    c.lineWidth = 3.4;
    c.stroke();
    line(
      c,
      [
        [199, y - 2],
        [204, y - 3],
      ],
      "#dce5d7",
      1.2,
    );
  }
  base(c, 187, capY - 4, 46, 9, 4, inks[s.v], 3);
  const y = capY - 13 - dx * (58 + 42 * s.peak);
  bead(c, x, y, 10, "#e4b477");
  line(
    c,
    [
      [109, 210],
      [109, 76],
      [311, 76],
      [311, 211],
    ],
    "#ac8b68",
    7,
  );
  for (let i = 0; i < n; i++) {
    const bx = 210 + (i - Math.min(s.step, n - 1)) * 51,
      by = 90 + ((i + s.v) % 3) * 6;
    line(
      c,
      [
        [bx, 77],
        [bx, by],
      ],
      "#7a8c7a",
      1.4,
    );
    oval(c, bx, by + 14, 12, 5, "#817955");
    bead(c, bx, by + 16, 4, "#c6a270");
    c.beginPath();
    c.moveTo(bx - 13, by + 13);
    c.quadraticCurveTo(bx - 8, by + 8, bx - 8, by + 4);
    c.quadraticCurveTo(bx, by - 10, bx + 8, by + 4);
    c.quadraticCurveTo(bx + 9, by + 9, bx + 13, by + 13);
    c.closePath();
    c.fillStyle = grad(c, bx - 13, by, 25, 10, "#d69e68", "#f3d49b", "#ba8f63");
    c.fill();
  }
  if (!s.active && s.flight < 0 && !s.done) {
    ring(c, pt(210, 187), t, 22);
    dashed(c, [
      [236, 190],
      [236, 224],
    ]);
  }
}
function mix(c, t, s) {
  const colors = blend[s.v];
  for (let i = 0; i < 2; i++) {
    const x = 121 + i * 178;
    base(c, x - 23, 78, 46, 42, 12, "#c4aa8a", 4);
    oval(c, x, 98, 19, 17, shade(colors[i], -25));
    if (!s.loads[i]) bead(c, x, 98, 14, colors[i]);
    else oval(c, x, 99, 11, 9, colors[i] + "85");
  }
  oval(c, 211, 215, 77, 18, "#6a756437");
  oval(c, 210, 185, 83, 55, "#a9b8a5");
  oval(c, 210, 174, 86, 57, grad(c, 150, 122, 100, 100, "#f7f3d9", "#a5b7a3"));
  oval(c, 210, 174, 71, 45, "#f6ebd1");
  c.save();
  c.beginPath();
  c.ellipse(210, 174, 69, 43, 0, 0, tau);
  c.clip();
  if (s.loads.some(Boolean)) {
    oval(c, 210, 175, 70, 43, s.loads[0] ? colors[0] : colors[1]);
    if (s.loads.every(Boolean)) {
      oval(c, 232, 171, 43, 38, colors[1]);
      c.save();
      c.translate(210, 174);
      c.scale(1, 0.65);
      c.rotate(s.angle);
      for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc(0, 0, 12 + j * 12, j * 0.9, j * 0.9 + 3.2);
        c.strokeStyle = colors[j % 2];
        c.lineWidth = 8;
        c.stroke();
      }
      c.restore();
      c.globalAlpha = clamp((s.p - 0.3) / 0.7);
      oval(c, 210, 175, 71, 44, colors[2]);
      c.globalAlpha = 1;
    }
  }
  c.restore();
  if (s.loads.every(Boolean)) {
    let a = s.angle - 0.7;
    const x = 210 + Math.cos(a) * 41,
      y = 174 + Math.sin(a) * 27;
    line(
      c,
      [
        [x, y],
        [x + 23, y - 47],
      ],
      "#927657",
      9,
    );
    line(
      c,
      [
        [x - 1, y - 2],
        [x + 21, y - 45],
      ],
      "#d4ad7e",
      5,
    );
  } else ring(c, pt(s.loads[0] ? 299 : 121, 98), t, 23);
}
function cream(c, t, s) {
  const v = s.v;
  oval(c, 213, 174, 117, 84, "#9b8b682e");
  oval(c, 210, 162, 121, 86, "#c5bca0");
  oval(c, 210, 156, 122, 86, grad(c, 70, 60, 200, 150, "#fff9dc", "#d6dcc5"));
  oval(c, 210, 162, 105, 72, "#ab8155");
  oval(c, 210, 156, 105, 72, grad(c, 120, 90, 150, 124, "#edcf94", "#d1a56b"));
  for (let i = 0; i < 80; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 80);
    oval(
      c,
      210 + Math.cos(a) * r * 99,
      156 + Math.sin(a) * r * 66,
      1.3,
      1,
      "#b58c62",
    );
  }
  const cols = ["#fff0c9", "#edbaba", "#c2d3aa"];
  for (let i = 0; i < s.route.length; i++) {
    const p = s.route[i];
    if (i < s.step) flower(c, p.x, p.y, 9, cols[v]);
    else oval(c, p.x, p.y, 3, 2.5, "#9e7959");
  }
  if (!s.done) {
    const p = s.route[s.step];
    c.save();
    c.translate(p.x + 3, p.y - 2);
    c.rotate(0.54);
    shape(
      c,
      [
        [-4, -6],
        [4, -6],
        [1, 0],
        [-1, 0],
      ],
      "#899e9a",
    );
    shape(
      c,
      [
        [-4, -6],
        [-13, -42],
        [13, -42],
        [4, -6],
      ],
      grad(c, -14, -35, 25, 18, cols[v], "#fff7dc", cols[v]),
    );
    line(
      c,
      [
        [-12, -42],
        [13, -42],
      ],
      "#d09e78",
      4,
    );
    c.restore();
    if (!s.active) ring(c, p, t, 16);
  }
}
const draws = {
  3: sand,
  4: bubbleMat,
  5: organize,
  6: organize,
  7: marble,
  8: spring,
  9: mix,
  10: cream,
  11: organize,
};
export function drawExtra(c, t, s) {
  draws[s.id](c, t, s);
  for (const a of s.sparks) {
    c.globalAlpha = clamp(a.life / 0.43);
    oval(c, a.x, a.y, 2, 2, a.col);
  }
  c.globalAlpha = 1;
}
