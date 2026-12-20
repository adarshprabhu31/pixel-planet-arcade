const hues = [
  "#13a378",
  "#ed843a",
  "#8956e7",
  "#375bd2",
  "#c85a42",
  "#eb4362",
  "#2464d7",
  "#b94689",
  "#705ad9",
  "#217e98",
  "#414ade",
  "#c44a38",
  "#007e86",
  "#2359ba",
  "#078aba",
  "#dc4c74",
  "#9250d3",
  "#375dda",
  "#5434b5",
  "#b05271",
  "#da425e",
];
const gold = "#ffcf43",
  rose = "#ff476b",
  mint = "#49efbb",
  blue = "#4dbaff",
  violet = "#aa87ff",
  white = "#fff6df",
  ink = "#141133";
function brush(c) {
  function tile(x, y, w, h, r, k) {
    c.fillStyle = k;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x, y, r, k) {
    tile(x - r, y - r, r * 2, r * 2, r, k);
  }
  function path(points, k, width = 0) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    if (width) {
      c.lineWidth = width;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = k;
      c.stroke();
    } else {
      c.fillStyle = k;
      c.fill();
    }
  }
  function stamp(x, y, angle, scale, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function star(x, y, r, k) {
    let p = [];
    for (let i = 0; i < 10; i++) {
      let a = (i * Math.PI) / 5,
        s = i % 2 ? r * 0.55 : r;
      p.push(x + s * Math.sin(a), y - s * Math.cos(a));
    }
    path(p, k);
  }
  function label(v, x, y, s, k) {
    c.font = "900 " + s + "px Arial";
    c.fillStyle = k;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(v, x, y);
  }
  function key(x, y, w, k, v) {
    tile(x - w / 2, y - w / 2 + 4, w, w, w * 0.18, ink);
    tile(x - w / 2, y - w / 2, w, w, w * 0.18, k);
    tile(x - w * 0.36, y - w * 0.44, w * 0.72, w * 0.06, 2, "#ffffff66");
    if (v) label(v, x, y + 1, w * 0.62, ink);
  }
  function ship() {
    path([-8, 10, 0, 31, 8, 10], rose);
    path([-5, 10, 0, 25, 5, 10], gold);
    path([-7, -3, -17, 7, -18, 19, 0, 11, 18, 19, 17, 7, 7, -3], rose);
    tile(-10, -19, 20, 34, 8, white);
    path([-10, -10, 0, -26, 10, -10], rose);
    dot(0, -2, 7, ink);
    dot(0, -2, 5, blue);
    dot(-2, -4, 1.7, white);
    tile(-8, 11, 16, 4, 2, violet);
  }
  function rock(r) {
    let pts = [];
    for (let j = 0; j < 10; j++) {
      let a = j * 0.628,
        s = r * (j % 3 ? 0.95 : 1.1);
      pts.push(s * Math.cos(a), s * Math.sin(a));
    }
    path(pts, "#7966a4");
    path(pts.slice(0, 12), "#524279");
    dot(-r * 0.28, -r * 0.27, r * 0.26, "#4b396e");
    dot(r * 0.37, r * 0.26, r * 0.16, "#322656");
    dot(r * 0.29, -r * 0.52, r * 0.09, "#c5a5ef");
  }
  function apple() {
    path([0, 0, 1, -9, 5, -13], ink, 3);
    path([1, -8, -7, -9, -10, -15, -2, -14], mint);
    dot(-4, 1, 9, rose);
    dot(4, 1, 9, rose);
    tile(-9, 0, 18, 12, 6, rose);
    dot(-6, -3, 2.5, white);
  }
  function face() {
    for (let x of [-5, 5]) tile(x - 1.6, -2, 3.2, 6, 2, ink);
  }
  function mole() {
    tile(-17, -14, 34, 33, 16, "#ad593d");
    dot(-12, -10, 6, "#d58352");
    dot(12, -10, 6, "#d58352");
    tile(-14, -9, 28, 27, 13, "#ffb471");
    face();
    tile(-9, 4, 18, 12, 6, white);
    dot(0, 5, 4, ink);
    dot(-14, 16, 5, "#ffb471");
    dot(14, 16, 5, "#ffb471");
  }
  function gem(k) {
    path([-17, -4, -10, -13, 10, -13, 17, -4, 0, 16], k);
    path([-17, -4, 17, -4, 0, 16], "#160c452e");
    path([-7, -4, 0, -13, 7, -4, 0, 16], "#ffffff80");
  }
  function hand(i) {
    if (i === 0) rock(16);
    if (i === 1) {
      tile(-12, -15, 24, 30, 3, white);
      for (let y = -7; y < 11; y += 6) tile(-8, y, 16, 2, 1, blue);
    }
    if (i === 2) {
      for (let d of [-1, 1]) {
        path([d * 10, -14, -d * 6, 9], white, 4);
        dot(d * 7, 9, 7, rose);
        dot(d * 7, 9, 3, ink);
      }
    }
  }
  return {
    tile,
    dot,
    path,
    stamp,
    star,
    label,
    key,
    ship,
    rock,
    apple,
    face,
    mole,
    gem,
    hand,
  };
}
function cover(el, id) {
  const c = el.getContext("2d");
  c.save();
  c.scale(el.width / 160, el.height / 94);
  const {
    tile,
    dot,
    path,
    stamp,
    star,
    label,
    key,
    ship,
    rock,
    apple,
    face,
    mole,
    gem,
    hand,
  } = brush(c);
  let g = c.createRadialGradient(62, 26, 6, 90, 64, 118);
  g.addColorStop(0, hues[id]);
  g.addColorStop(1, ink);
  tile(0, 0, 160, 94, 0, g);
  for (let i = 0; i < 52; i++) {
    let x = (i * 73 + id * 19) % 160,
      y = (i * 37 + i * i) % 94;
    if (i % 9) dot(x, y, (i % 2) + 0.45, "#fff6df49");
    else star(x, y, 3, "#fff6df99");
  }
  c.shadowColor = "#120d304a";
  c.shadowOffsetY = el.width / 60;
  const colors = [rose, gold, mint, blue, violet];
  if(id>=21) extraArt(c,id);
  switch (id) {
    case 0:
      path([-5, 67, 34, 67, 34, 27, 72, 27, 72, 59, 102, 59], "#134e53", 20);
      path([-5, 65, 34, 65, 34, 25, 72, 25, 72, 57, 102, 57], "#a4f546", 16);
      for (let [x, y] of [
        [12, 64],
        [34, 49],
        [52, 24],
        [72, 43],
      ])
        dot(x, y, 3, "#63ce41");
      tile(92, 42, 28, 27, 9, "#caff55");
      dot(111, 49, 4, ink);
      dot(111, 61, 4, ink);
      path([119, 55, 126, 55], rose, 2);
      stamp(140, 54, 0.15, 0.9, apple);
      break;
    case 1:
      stamp(80, 47, -0.14, 1, () => {
        tile(-52, -29, 104, 62, 11, "#ae4716");
        tile(-52, -32, 104, 59, 11, gold);
        label("2048", 0, 2, 38, "#ca6324");
        label("2048", 0, -1, 38, white);
      });
      break;
    case 2:
      for (let d of [-1, 1])
        stamp(80 + d * 19, 47, d * 0.22, 1, () => {
          tile(-24, -32, 48, 64, 6, white);
          tile(-21, -29, 42, 58, 4, d === 1 ? ink : violet);
          gem(mint);
        });
      break;
    case 3:
      for (let i = 0; i < 4; i++)
        stamp(80, 47, (i * Math.PI) / 2, 1, () => {
          tile(2, 2, 32, 32, [5, 5, 29, 5], colors[i]);
        });
      dot(80, 47, 13, ink);
      star(80, 47, 9, white);
      break;
    case 4:
      tile(33, 62, 94, 18, 9, ink);
      stamp(80, 42, 0, 1.65, mole);
      break;
    case 5:
      dot(80, 47, 34, "#ff905e");
      dot(80, 47, 30, ink);
      path([84, 9, 54, 51, 75, 51, 68, 85, 106, 38, 84, 38, 97, 9], gold);
      break;
    case 6:
      for (let i of [-1, 1]) path([34, 45 + i * 19, 72, 45 - i * 19], rose, 11);
      dot(106, 47, 25, mint);
      dot(106, 47, 15, ink);
      break;
    case 7:
      for (let i = 0; i < 3; i++)
        stamp(35 + i * 45, i === 1 ? 35 : 55, (i - 1) * 0.3, 1.25, () =>
          hand(i),
        );
      break;
    case 8:
    case 19:
      for (let i = 0; i < 3; i++)
        stamp(40 + i * 40, i === 1 ? 40 : 52, (i - 1) * 0.2, 1, () =>
          key(0, 0, 37, colors[i], (id === 8 ? "CAB" : "GO!")[i]),
        );
      break;
    case 9:
    case 17:
      for (let i = 0; i < 9; i++) {
        let x = 54 + (i % 3) * 26,
          y = 20 + Math.floor(i / 3) * 26;
        key(
          x,
          y,
          22,
          id === 9
            ? colors[i % 5]
            : [0, 3, 4, 5, 8].includes(i)
              ? mint
              : "#363473",
          id === 9 ? "7+34×12=9"[i] : "",
        );
      }
      break;
    case 10:
      tile(25, 14, 110, 68, 7, "#526aff");
      for (let i = 0; i < 15; i++)
        dot(
          38 + (i % 5) * 21,
          27 + Math.floor(i / 5) * 21,
          8,
          i < 4 || i === 9 ? ink : [5, 6, 8, 12].includes(i) ? gold : rose,
        );
      break;
    case 11:
      for (let i = 0; i < 8; i++)
        stamp(79, 48, i * 0.785, 1, () => tile(-3, -34, 6, 16, 2, ink));
      dot(79, 48, 27, ink);
      dot(70, 37, 6, white);
      star(109, 22, 12, gold);
      break;
    case 12:
      for (let i = 0; i < 10; i++) tile(79, i * 10, 2, 5, 1, "#ffffff60");
      tile(20, 16, 8, 40, 4, mint);
      tile(132, 41, 8, 40, 4, rose);
      path([55, 22, 98, 47], "#ffffff55", 6);
      dot(98, 47, 7, white);
      break;
    case 13:
      for (let i = 0; i < 32; i++) {
        let j = i >> 3;
        if ([19, 26, 27, 28].includes(i)) continue;
        tile((i % 8) * 21 - 3, j * 12 + 3, 19, 10, 2, colors[j]);
      }
      tile(56, 78, 52, 7, 4, rose);
      tile(62, 78, 40, 7, 3, white);
      path([73, 46, 98, 66], "#ffffff66", 5);
      dot(98, 66, 5, white);
      break;
    case 14:
      for (let i = 0; i < 4; i++)
        star(9 + i * 14, 48 + 10 * Math.sin(i), 4, white);
      stamp(85, 48, 0.16, 1, () => {
        star(0, 0, 37, "#ed8528");
        star(0, -4, 37, gold);
        face();
      });
      break;
    case 15:
      for (let i = 0; i < 4; i++) dot(80, 47, 35 - i * 8, i % 2 ? rose : white);
      label("?", 80, 49, 47, ink);
      break;
    case 16:
      for (let i = 0; i < 5; i++)
        stamp(80, 47, i * 1.257, 1, () => dot(0, -20, 17, colors[i]));
      dot(80, 47, 12, white);
      break;
    case 18:
      for (let [x, y, r] of [
        [21, 23, 12],
        [122, 21, 9],
        [132, 68, 17],
        [40, 77, 6],
      ])
        stamp(x, y, 0, 1, () => rock(r));
      stamp(80, 45, 0.59, 1.42, ship);
      break;
    case 20:
      c.shadowColor = "transparent";
      c.scale(0.73, 0.73);
      c.translate(-235, -4);
      sunset(c);
      car(c, 345, 86, 1);
      break;
  }
  c.restore();
}
