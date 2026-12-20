function bubble(d, x, y, r, k) {
  d.dot(x, y, r, k);
  d.dot(x, y, r * 0.89, "#1922605c");
  d.dot(x - r * 0.35, y - r * 0.4, r * 0.19, white);
  d.dot(x - r * 0.62, y, r * 0.09, white);
}
function extraArt(c, id) {
  const d = brush(c),
    { tile, dot, stamp, star, path, label, key, gem, ship } = d;
  const colors = [mint, rose, gold, blue, violet];
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  function block(x, y, w, k) {
    tile(x, y, w, 12, 3, k);
    tile(x + 3, y + 1, w - 6, 3, 1, "#ffffff80");
  }
  function crown(x, y) {
    stamp(x, y, -0.12, 1, () => {
      path([-33, -15, -14, -5, 0, -26, 14, -5, 33, -15, 24, 18, -24, 18], gold);
      for (let [a, b] of [
        [-33, -15],
        [0, -26],
        [33, -15],
      ])
        dot(a, b, 5, white);
      tile(-25, 19, 50, 6, 3, "#ff993b");
      stamp(0, 4, 0, 0.53, () => gem(rose));
    });
  }
  switch (id) {
    case 21:
      repeat(5, (i) => block(37 + i * 6, 70 - i * 14, 82 - i * 9, colors[i]));
      block(24, 0, 37, rose);
      break;
    case 22:
      repeat(3, (i) => {
        let x = 40 + i * 37,
          y = i === 1 ? 24 : 40;
        path([x + 14, y - 26, x, y], gold + "50", 9);
        star(x, y, 15, gold);
      });
      path([38, 60, 48, 83, 112, 83, 122, 60], rose);
      tile(34, 55, 92, 9, 4, white);
      tile(64, 68, 32, 6, 3, gold);
      break;
    case 23:
      dot(103, 34, 26, "#ffd982");
      repeat(12, (i) =>
        tile(i * 14, 55 - ((i * 13) % 26), 13, 60, 0, "#361c5066"),
      );
      tile(0, 75, 160, 19, 0, ink);
      tile(0, 75, 160, 3, 0, mint);
      for (let x of [88, 111]) {
        path([x - 13, 75, x, 39, x + 13, 75], rose);
        path([x - 13, 75, x, 39, x, 75], gold);
      }
      stamp(60, 40, -0.28, 1.35, () => {
        tile(-15, -15, 30, 30, 7, gold);
        d.face();
        tile(-33, -9, 19, 6, 2, rose);
        tile(-26, 0, 11, 6, 2, white);
      });
      break;
    case 24:
      for (let [x, y, r, k] of [
        [23, 53, 12, blue],
        [58, 42, 26, mint],
        [104, 56, 27, rose],
        [97, 17, 10, violet],
        [39, 82, 9, gold],
      ])
        bubble(d, x, y, r, k);
      break;
    case 25:
      dot(80, 47, 34, violet);
      dot(80, 47, 29, ink);
      star(80, 47, 19, gold);
      dot(108, 31, 9, mint);
      dot(52, 62, 7, rose);
      break;
    case 26:
      repeat(5, (i) =>
        dot(72, 48, 38 - i * 8, [rose, white, rose, white, gold][i]),
      );
      path([72, 48, 122, 17], ink, 5);
      path([102, 28, 107, 13, 127, 2, 121, 17, 122, 26, 103, 35], mint);
      break;
    case 27:
      repeat(16, (i) => {
        let a = 14 + 12 * Math.sin(i / 2);
        tile(i * 10, 0, 10, a, 0, "#76314c");
        tile(i * 10, 58 + a, 10, 40, 0, "#38193f");
      });
      stamp(83, 43, 1.21, 1.32, ship);
      break;
    case 28:
      path([80, 10, 115, 23, 108, 62, 80, 84, 52, 62, 45, 23], mint);
      path([80, 18, 107, 28, 101, 58, 80, 76, 59, 58, 53, 28], ink);
      stamp(80, 44, 0, 1.25, () => gem(rose));
      break;
    case 29:
    case 30:
    case 31:
    case 38:
    case 45:
      repeat(9, (i) => {
        let x = 54 + (i % 3) * 26,
          y = 20 + Math.floor(i / 3) * 26;
        if (id === 30 && i === 7) return;
        let k =
          id === 29
            ? [1, 3, 4, 5, 7].includes(i)
              ? gold
              : ink
            : id === 31
              ? colors[(i * 3) % 5]
              : id === 38
                ? [0, 2, 3, 4, 5, 7].includes(i)
                  ? rose
                  : white
                : id === 45
                  ? i === 5
                    ? gold
                    : rose
                  : gold;
        key(
          x,
          y,
          22,
          k,
          id === 30
            ? i === 8
              ? 8
              : i + 1
            : id === 29 && k === gold
              ? "✦"
              : "",
        );
      });
      break;
    case 32:
    case 46:
    case 47:
      repeat(3, (i) =>
        stamp(40 + i * 40, i === 1 ? 38 : 53, (i - 1) * 0.16, 1, () =>
          key(
            0,
            0,
            36,
            colors[i],
            (id === 32 ? "4+6" : id === 46 ? "123" : "Σ=9")[i],
          ),
        ),
      );
      break;
    case 33:
      path(
        [39, 80, 39, 14, 115, 14, 115, 34, 65, 34, 65, 58, 91, 58, 91, 80],
        ink,
        13,
      );
      path(
        [39, 80, 39, 14, 115, 14, 115, 34, 65, 34, 65, 58, 91, 58, 91, 80],
        mint,
        6,
      );
      star(92, 76, 15, gold);
      dot(39, 74, 10, rose);
      break;
    case 34:
    case 35:
    case 37:
      repeat(16, (i) => {
        let x = 52 + (i % 4) * 19,
          y = 18 + Math.floor(i / 4) * 19;
        if (id === 35) {
          if (i % 4 < 3) tile(x, y - 2, 19, 4, 1, mint);
          if (i < 12) tile(x - 2, y, 4, 19, 1, gold);
          dot(x, y, 4, white);
        } else {
          tile(
            x - 9,
            y - 9,
            18,
            18,
            2,
            (i + Math.floor(i / 4)) % 2 ? "#ffffff50" : ink,
          );
          if (id === 34 && ![0, 3, 7, 8, 12, 15].includes(i))
            dot(x, y, 7, i % 3 ? mint : gold);
        }
      });
      if (id === 37) {
        dot(81, 47, 29, ink);
        label("♞", 81, 49, 55, gold);
      }
      if (id === 35) {
        tile(55, 21, 13, 13, 2, mint);
        tile(74, 40, 13, 13, 2, gold);
      }
      break;
    case 36:
      crown(80, 47);
      break;
    case 39:
      for (let i of [-1, 1])
        stamp(80 + i * 20, 47, 0.25 * i, 1, () => {
          tile(-22, -30, 44, 60, 6, white);
          label(i === 1 ? "▲" : "▼", 0, 0, 29, i === 1 ? rose : ink);
        });
      break;
    case 40:
      for (let i of [-1, 1])
        stamp(80 + i * 22, 47 + i * 6, i * 0.22, 1, () => {
          tile(-22, -22, 44, 44, 8, i === 1 ? rose : white);
          for (let j of [-1, 1]) {
            dot(j * 11, j * 11, 4, ink);
            if (i === 1) dot(j * 11, -j * 11, 4, ink);
          }
          dot(0, 0, 4, ink);
        });
      break;
    case 41:
      repeat(3, (i) =>
        stamp(40 + 40 * i, i === 1 ? 32 : 59, 0.14 * i, 1.3, () =>
          gem(colors[i]),
        ),
      );
      break;
    case 42:
      tile(57, 10, 46, 63, 21, gold);
      tile(65, 18, 30, 44, 15, ink);
      tile(42, 36, 76, 43, 8, mint);
      label("• • •", 80, 58, 27, ink);
      break;
    case 43:
      stamp(80, 47, -0.13, 1, () => key(0, 0, 58, gold, "A"));
      star(119, 28, 12, white);
      star(35, 64, 9, mint);
      break;
    case 44:
      dot(70, 40, 28, gold);
      dot(70, 40, 22, ink);
      label("W", 70, 42, 27, white);
      path([91, 61, 113, 83], gold, 12);
      break;
    case 48:
      repeat(3, (i) => {
        let x = 36 + i * 44;
        tile(x - 18, i === 1 ? 17 : 37, 36, 36, 15, colors[i]);
        tile(x - 21, i === 1 ? 44 : 64, 42, 10, 4, colors[i]);
      });
      dot(80, 67, 10, white);
      break;
    case 49:
      for (let x of [33, 80, 127]) tile(x - 3, 21, 6, 58, 3, white);
      tile(12, 76, 136, 6, 3, white);
      block(10, 62, 46, rose);
      block(59, 62, 42, gold);
      block(65, 49, 30, mint);
      block(113, 62, 28, blue);
      break;
  }
}
