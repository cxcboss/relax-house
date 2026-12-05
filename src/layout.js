export const pt = (x, y) => ({ x, y });
export const around = (n, cx, cy, rx, ry, start = -Math.PI / 2) =>
  Array.from({ length: n }, (_, i) =>
    pt(
      cx + rx * Math.cos(start + (2 * Math.PI * i) / n),
      cy + ry * Math.sin(start + (2 * Math.PI * i) / n),
    ),
  );
export function cuts(v) {
  return v === 0
    ? [[pt(95, 161), pt(327, 161)]]
    : v === 1
      ? [[pt(99, 116), pt(323, 200)]]
      : [
          [pt(96, 133), pt(324, 133)],
          [pt(96, 188), pt(324, 188)],
        ];
}
export function bubbles(v) {
  if (v === 0)
    return Array.from({ length: 15 }, (_, i) =>
      pt(118 + (i % 5) * 46, 104 + Math.floor(i / 5) * 53),
    );
  if (v === 1)
    return [4, 5, 4, 3].flatMap((n, j) =>
      Array.from({ length: n }, (_, i) =>
        pt(210 + (i - (n - 1) / 2) * 45, 86 + j * 45),
      ),
    );
  return [
    pt(210, 160),
    ...around(6, 210, 160, 42, 38),
    ...around(10, 210, 160, 91, 76),
  ];
}
export function pieces(id, v) {
  const n = (id === 11 ? 2 : 3) + v;
  return Array.from({ length: n }, (_, i) => {
    const x = 100 + 220 * (n === 1 ? 0.5 : i / (n - 1)),
      perm = (n - i - 1 + v) % n;
    const dest =
      id === 11
        ? pt(210 + (i - (n - 1) / 2) * 46, 133 + (i % 2) * 12)
        : id === 5
          ? around(n, 210, 121, 74, 34)[i]
          : pt(98 + (224 * perm) / (n - 1), 112 - (v === 2 ? perm * 4 : 0));
    return {
      x,
      y: id === 6 ? 218 - (i % 2) * 13 : 222,
      home: pt(x, id === 6 ? 218 - (i % 2) * 13 : 222),
      dest,
      locked: false,
      i,
    };
  });
}
export function track(v) {
  return [
    [
      [76, 202],
      [113, 180],
      [140, 124],
      [195, 104],
      [254, 124],
      [299, 162],
      [345, 131],
    ],
    [
      [76, 115],
      [150, 103],
      [260, 102],
      [329, 126],
      [300, 158],
      [150, 160],
      [98, 183],
      [155, 213],
      [330, 214],
    ],
    [
      [76, 203],
      [115, 140],
      [172, 103],
      [268, 102],
      [327, 137],
      [315, 193],
      [247, 216],
      [174, 196],
      [169, 155],
      [211, 132],
      [258, 151],
      [240, 175],
    ],
  ][v].map(([x, y]) => pt(x, y));
}
export function piping(v) {
  if (v === 0) return around(17, 210, 157, 82, 59);
  if (v === 1)
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i * Math.PI) / 11;
      return pt(
        210 + 5.8 * 16 * Math.sin(a) ** 3,
        157 -
          4.8 *
            (13 * Math.cos(a) -
              5 * Math.cos(2 * a) -
              2 * Math.cos(3 * a) -
              Math.cos(4 * a)),
      );
    });
  return Array.from({ length: 25 }, (_, i) => {
    const a = i * 0.34;
    return pt(
      210 + Math.cos(a) * (10 + i * 3.4),
      155 + Math.sin(a) * (7 + i * 2.3),
    );
  });
}
export const blend = [
  ["#df7762", "#efd16f", "#e99d61"],
  ["#6aa8bd", "#e5ce6b", "#96b87c"],
  ["#da829d", "#8497c9", "#ae8eb8"],
];
