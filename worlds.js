// Landscape layers are painted once per game, then reused behind the live pieces.
const worlds = (() => {
  const biomes = [
    "forest",
    "mesa",
    "space",
    "city",
    "forest",
    "storm",
    "city",
    "mesa",
    "space",
    "storm",
    "ocean",
    "mesa",
    "grid",
    "grid",
    "cloud",
    "forest",
    "city",
    "grid",
    "space",
    "space",
    "",
    "city",
    "space",
    "city",
    "ocean",
    "space",
    "forest",
    "mesa",
    "grid",
    "city",
    "mesa",
    "ocean",
    "forest",
    "forest",
    "forest",
    "city",
    "mesa",
    "space",
    "ocean",
    "city",
    "space",
    "space",
    "grid",
    "mesa",
    "forest",
    "ocean",
    "city",
    "grid",
    "ocean",
    "mesa",
  ];
  const palettes = {
    forest: ["#071b33", "#157769", "#e7c775", "#185459", "#0d3744", "#062537"],
    mesa: ["#3c236c", "#f16461", "#ffc978", "#b44654", "#602252", "#2c1645"],
    space: ["#080e2f", "#462781", "#c24e94", "#4a226f", "#28164e", "#140e36"],
    city: ["#16113d", "#8d368d", "#ff8269", "#6c326d", "#371d58", "#171331"],
    grid: ["#090e2f", "#3c1f83", "#ac4dd5", "#331b63", "#21173e", "#0f1036"],
    ocean: ["#17649a", "#20b3bf", "#9ce09f", "#165b90", "#113e71", "#071d47"],
    cloud: ["#34368f", "#f181ac", "#ffce92", "#c6719e", "#914888", "#4c326c"],
    storm: ["#141646", "#58337c", "#e0519b", "#602067", "#32205c", "#201044"],
  };
  const cache = new Map();
  function create(id) {
    const theme = biomes[id],
      pal = palettes[theme],
      el = document.createElement("canvas");
    el.width = 520;
    el.height = 300;
    const c = el.getContext("2d"),
      { dot, path, star } = brush(c);
    let seed = id + 31;
    const rand = (n) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed >>> 0) % n;
    };
    const box = (x, y, w, h, k) => {
      c.fillStyle = k;
      c.fillRect(Math.floor(x), Math.floor(y), w, h);
    };
    const g = c.createLinearGradient(0, 0, 0, 218);
    pal.slice(0, 3).forEach((k, i) => g.addColorStop(i / 2, k));
    box(0, 0, 520, 300, g);
    for (let i = 0; i < 145; i++) {
      const x = rand(520),
        y = rand(185);
      if (i % 15) box(x, y, 1, 1, "#fffccc90");
      else {
        box(x - 2, y, 5, 1, "#fffdea99");
        box(x, y - 2, 1, 5, "#fffdea99");
      }
    }
    const sx = id === 23 ? 395 : id % 2 ? 85 : 431,
      sy = 55 + rand(40),
      r = 32 + rand(22);
    for (let i = 4; i > 0; i--) dot(sx, sy, r + i * 10, "#ffd9900b");
    dot(sx, sy, r, "#ffe89b");
    if (theme === "space") {
      dot(sx + 9, sy - 4, r - 2, "#c35dac");
      dot(sx + 17, sy - 9, r - 7, "#673d95");
      c.save();
      c.translate(sx, sy);
      c.rotate(-0.36);
      c.strokeStyle = "#ffd691";
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(0, 0, r * 1.6, r * 0.22, 0, -0.38, Math.PI + 0.35);
      c.stroke();
      c.restore();
      for (let i = 0; i < 16; i++) {
        let x = rand(520),
          y = rand(280);
        path([x, y, x - 15, y + 6], "#ffecff35", 1);
      }
    } else if (theme === "city" || theme === "grid") {
      for (let i = 1; i < r; i += 5)
        box(sx - r, sy + i, r * 2, 1 + Math.floor(i / 14), pal[1]);
    } else {
      for (let i = 0; i < 22; i++) {
        let x = rand(520),
          y = rand(124) + 25;
        for (let j = 0; j < 5; j++)
          box(
            x + rand(30),
            y + rand(6),
            rand(33) + 8,
            rand(3) + 1,
            "#fff2df27",
          );
      }
    }
    for (let l = 0; l < 3; l++) {
      const col = pal[l + 3],
        base = 155 + l * 52;
      for (let x = 0; x < 520; x += 2) {
        let h =
          base +
          17 * Math.sin(x * 0.024 + l + id) +
          10 * Math.sin(x * 0.052 + id) +
          rand(4);
        if (theme === "city" || theme === "grid") h += 40;
        if (theme === "mesa") h = Math.round(h / 12) * 12;
        box(x, h, 2, 300, col);
      }
      if (theme === "city") {
        for (let x = 0; x < 520; ) {
          let w = rand(21) + 10,
            h = base - rand(82) + 18;
          box(x, h, w, 300, col);
          box(x + 4, h - 5, w - 8, 6, col);
          if (rand(3) === 0) {
            box(x + 5, h - 20, 1, 20, col);
            box(x + 5, h - 20, 2, 2, "#ffa581");
          }
          for (let j = 3; j < w - 2; j += 5)
            for (let k = h + 5; k < 278; k += 7)
              if (rand(4) === 0)
                box(x + j, k, 2, 3, rand(2) ? "#ffae7499" : "#81eaff77");
          x += w + 2;
        }
      }
      if (theme === "cloud")
        for (let x = 0; x < 540; x += 16)
          dot(x, base + rand(25), rand(18) + 20, col);
      if (theme === "forest" || theme === "storm") {
        for (let x = 0; x < 520; x += 6) {
          let y = base + 18 * Math.sin(x * 0.024 + l + id),
            h = rand(36) + 20;
          box(x, y - h, 2, h + 22, col);
          for (let j = 0; j < 5; j++) {
            let a = y - h + j * 7;
            path([x, a, x - 5 - j * 2, a + 19, x + 5 + j * 2, a + 19], col);
          }
        }
      }
    }
    if (theme === "grid") {
      box(0, 165, 520, 135, "#161039");
      for (let x = -900; x < 1500; x += 95)
        path([260 + (x - 260) * 0.08, 165, x, 300], "#9c51fc66", 1);
      for (let i = 0; i < 14; i++)
        box(0, 165 + i * i * 0.78, 520, 1, "#de59ff77");
    }
    if (theme === "ocean") {
      box(0, 118, 520, 182, "#00386797");
      for (let i = 0; i < 170; i++)
        box(rand(520), 118 + rand(180), 5 + rand(28), 1, "#a5fffd40");
      for (let x = 0; x < 520; x += 10) {
        let h = rand(58);
        for (let y = 0; y < h; y += 2)
          box(x + Math.sin(y / 10 + x) * 4, 300 - y, 4, 3, "#1a8190");
      }
    }
    if (theme === "storm")
      path(
        [sx, 12, sx - 33, 64, sx - 11, 61, sx - 42, 104, sx + 18, 48, sx, 48],
        "#fff185",
      );
    box(0, 0, 520, 300, hues[id] + "18");
    return el;
  }
  function get(id) {
    if (!cache.has(id)) {
      if (cache.size >= 6) cache.delete(cache.keys().next().value);
      cache.set(id, create(id));
    }
    return cache.get(id);
  }
  function paint(c, id, w, h) {
    c.imageSmoothingEnabled = false;
    c.drawImage(get(id), 0, 0, w, h);
    c.fillStyle = [12, 13, 18, 22, 25, 26, 28].includes(id)
      ? "#08082278"
      : "#13062722";
    c.fillRect(0, 0, w, h);
  }
  return { get, paint };
})();

// Progress belongs to the current run, independently of the all-time score.
const missions = {
  0: [10, "apples"],
  1: [512, "points"],
  2: [8, "pairs"],
  3: [8, "rounds"],
  4: [15, "hits"],
  7: [5, "wins"],
  8: [5, "words"],
  9: [10, "correct"],
  12: [5, "points"],
  13: [32, "bricks"],
  14: [10, "gates"],
  16: [12, "points"],
  17: [6, "rounds"],
  18: [250, "m"],
  19: [8, "words"],
  21: [12, "floors"],
  22: [15, "stars"],
  23: [12, "jumps"],
  24: [25, "bubbles"],
  25: [10, "locks"],
  26: [30, "points"],
  27: [40, "points"],
  28: [15, "blocks"],
  32: [8, "pairs"],
  39: [5, "calls"],
  45: [10, "shades"],
  48: [5, "rounds"],
};
let missionReached = false,
  pace = 1;
function missionProgress(n) {
  const target = missions[current],
    meter = document.querySelector(".mission");
  if (!target || !meter || !Number.isFinite(n)) return;
  const [goal, label] = target;
  meter.style.setProperty("--percent", Math.min(100, (n / goal) * 100) + "%");
  meter.textContent = (n >= goal ? "★ " : "") + n + " / " + goal + " " + label;
  meter.classList.toggle("achieved", n >= goal);
  if (n >= goal && !missionReached) {
    missionReached = true;
    arcadeAudio.effect("correct");
    sparkle(stage);
  }
}
function sparkle(el) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = stage.parentNode,
    rect = el.getBoundingClientRect(),
    base = root.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const piece = document.createElement("i");
    piece.className = "spark";
    piece.style.left = rect.x - base.x + rect.width / 2 + "px";
    piece.style.top = rect.y - base.y + rect.height / 2 + "px";
    piece.style.background = [gold, mint, rose, blue][i % 4];
    root.append(piece);
    const angle = (i * Math.PI) / 6;
    const anim = piece.animate(
      [
        { transform: "scale(.5)" },
        {
          transform:
            "translate(" +
            Math.cos(angle) * 65 +
            "px," +
            (Math.sin(angle) * 65 + 16) +
            "px) rotate(260deg)",
          opacity: 0,
        },
      ],
      { duration: 470, easing: "ease-out" },
    );
    anim.onfinish = () => piece.remove();
  }
}
function setupWorld(id) {
  const shell = stage.parentNode,
    modal = shell.parentNode;
  modal.classList.add("world");
  const layer = document.createElement("canvas");
  layer.className = "landscape";
  layer.width = 520;
  layer.height = 300;
  layer.getContext("2d").drawImage(worlds.get(id), 0, 0);
  shell.prepend(layer);
  const badge = document.createElement("canvas");
  badge.width = 240;
  badge.height = 141;
  badge.className = "world-badge";
  cover(badge, id);
  modal.querySelector(".modal-head").prepend(badge);
  const status = document.createElement("div");
  status.className = "world-status";
  const target = missions[id];
  if (target) {
    const bar = document.createElement("div");
    bar.className = "mission";
    status.append(bar);
  }
  const action = !!stage.querySelector("canvas.canvas");
  if (action) {
    const selector = document.createElement("select");
    selector.setAttribute("aria-label", "Game speed");
    selector.innerHTML =
      '<option value=".75">Relaxed</option><option value="1" selected>Classic</option><option value="1.25">Turbo</option>';
    selector.onchange = () => {
      pace = Number(selector.value);
      selector.blur();
    };
    status.append(selector);
  }
  if (status.childElementCount) shell.insertBefore(status, actions);
  if (target)
    missionProgress(Number(scoreline.textContent.match(/\d+/)?.[0] || 0));
  const pulse = (e) => {
    const button = e.target.closest("button");
    if (
      button &&
      !button.disabled &&
      button.closest("#stage") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      button.animate(
        [
          { transform: "scale(.91)", filter: "brightness(1.5)" },
          { transform: "scale(1)" },
        ],
        { duration: 160 },
      );
    }
  };
  stage.addEventListener("pointerdown", pulse);
  const previous = cleanup;
  cleanup = () => {
    previous();
    pace = 1;
    missionReached = false;
    stage.removeEventListener("pointerdown", pulse);
    layer.remove();
    badge.remove();
    status.remove();
    modal.classList.remove("world");
    shell.querySelectorAll(".spark").forEach((e) => e.remove());
  };
}
