const $ = (s) => document.querySelector(s);
games.push([
  "Sunset Rush",
  "Dodge traffic and chase the horizon.",
  "Arcade",
  "🏎",
  "",
  "",
  "Left / right arrows or tap either side to steer",
]);
const order = [
  0, 18, 1, 13, 20, 2, 14, 12, 4, 6, 11, 3, 7, 8, 9, 10, 5, 15, 16, 17, 19,
];
let profile = { saved: [], recent: [], plays: {}, best: {} };
try {
  Object.assign(profile, JSON.parse(localStorage.pixelPlanet));
} catch {}
function save() {
  try {
    localStorage.pixelPlanet = JSON.stringify(profile);
  } catch {}
}
let page = 0,
  current,
  slide = 0;
function sunset(c, t = 0) {
  const box = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  };
  const sky = c.createLinearGradient(0, 0, 0, 85);
  ["#47288a", "#bd488e", "#ff795c", "#ffcc72"].forEach((v, i) =>
    sky.addColorStop(i / 3, v),
  );
  box(0, 0, 480, 132, sky);
  for (let i = 0; i < 60; i++)
    box((i * 79) % 480, (i * 37) % 45, 1, 1, "#ffe1b5");
  for (let y = -31; y < 31; y++) {
    let r = Math.round(Math.sqrt(961 - y * y));
    if (y < 0 || y % 5 > 0)
      box(345 - r, 53 + y, 2 * r, 1, y < 6 ? "#fff7ab" : "#ffda70");
  }
  for (let i = 0; i < 36; i++)
    box(
      (i * 67) % 480,
      15 + ((i * 17) % 45),
      5 + (i % 28),
      1 + (i % 2),
      "#ffaca569",
    );
  for (let x = 0; x < 480; x += 2) {
    let h = Math.floor(
      13 +
        6 * Math.sin(x * 0.09) +
        5 * Math.sin(x * 0.16) +
        3 * Math.sin(x * 0.32),
    );
    box(x, 81 - h, 2, h, "#ae467e");
  }
  for (let i = 0; i < 75; i++) {
    let x = i * 7,
      h = 5 + ((i * 17) % 23);
    if (Math.abs(x - 345) < 38) h /= 3;
    box(x, 84 - h, 8, h + 1, "#54296a");
    for (let j = 2; j < h; j += 4)
      box(x + 2, 84 - h + j, 2, 2, j % 3 ? "#ff9274" : "#bc5486");
  }
  const ink = "#180f32";
  function palm(x, y, s) {
    for (let i = 0; i < 50; i++)
      box(x + (i * i * s) / 360, y + i * s, Math.ceil(4 * s), 2, ink);
    for (let d of [-1, 1])
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 26; i++) {
          let h = (i * i * 0.04 - i * (1.6 - j * 0.5)) * s;
          box(
            x + d * i * s * (1 - j * 0.21),
            y + h,
            2,
            Math.ceil((i % 4 ? 5 : 3) * s),
            ink,
          );
        }
  }
  palm(438, 25, 1.35);
  palm(408, 50, 0.77);
  palm(391, 63, 0.5);
  palm(254, 37, 1.1);
  palm(286, 57, 0.65);
  box(0, 83, 480, 49, ink);
  for (let i = 0; i < 49; i++) {
    let w = 16 + i * 4;
    box(345 - w, 83 + i, w * 2, 1, i % 4 ? "#392451" : "#442857");
    for (let d of [-1, 1]) {
      box(345 + d * w, 83 + i, 3 + i / 6, 1, "#ff7384");
      if ((i + t) % 21 < 12)
        box(345 + d * w * 0.48, 83 + i, 1 + i / 8, 1, "#ffdda2");
    }
  }
  for (let i = 0; i < 40; i++)
    box((i * 89) % 480, 87 + ((i * 27) % 45), 4 + (i % 15), 1, "#f35b9859");
}
function car(c, x, y, s, color = "#fb304a") {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  function b(w, y, h, k) {
    c.fillStyle = k;
    c.fillRect(-w, y, w * 2, h);
  }
  let dark = "#130f2a";
  b(42, 32, 3, dark);
  b(31, 20, 15, dark);
  b(35, 12, 18, dark);
  b(31, 9, 17, color);
  for (let i = 0; i < 12; i++) {
    b(20 + i, i, 1, color);
    if (i > 1) b(17 + i, i, 1, i < 5 ? "#704481" : "#201539");
  }
  b(19, 0, 1, "#ffbc7e");
  b(32, 12, 15, color);
  b(34, 15, 12, color);
  b(32, 16, 8, dark);
  b(31, 25, 3, "#a61042");
  b(28, 28, 3, dark);
  b(7, 23, 4, "#ffdb97");
  b(12, 13, 1, "#771446");
  for (let d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    for (let [a, z, w, h, k] of [
      [29, 9, 7, 3, dark],
      [30, 9, 5, 2, color],
      [11, 17, 19, 5, "#ff2d5c"],
      [12, 18, 16, 2, "#fff4b6"],
      [19, 17, 2, 5, dark],
      [21, 29, 6, 2, "#c487a0"],
      [24, 12, 8, 1, "#ffbb83"],
    ]) {
      c.fillStyle = k;
      c.fillRect(a, z, w, h);
    }
    c.restore();
  }
  c.restore();
}
