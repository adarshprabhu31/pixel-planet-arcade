function feature(n) {
  slide = (n + 6) % 6;
  let id = [20, 0, 23, 24, 27, 18][slide],
    g = games[id],
    c = $("#scene").getContext("2d");
  const resolution = slide ? 3 : 1;
  c.canvas.width = 480 * resolution;
  c.canvas.height = 132 * resolution;
  c.scale(resolution, resolution);
  c.fillStyle = "#211339";
  c.fillRect(0, 0, 480, 132);
  if (!slide) {
    sunset(c);
    car(c, 341, 86, 1.15);
  } else {
    let tmp = document.createElement("canvas");
    tmp.width = 800;
    tmp.height = 470;
    cover(tmp, id);
    c.imageSmoothingEnabled = true;
    c.drawImage(tmp, 197, -24, 300, 180);
    const blend = c.createLinearGradient(197, 0, 260, 0);
    blend.addColorStop(0, "#211339");
    blend.addColorStop(1, "#21133900");
    c.fillStyle = blend;
    c.fillRect(196, 0, 65, 132);
  }
  $("h1").innerHTML = g[0].replace(/ (.*)/, " <em>$1</em>");
  $(".copy p").textContent = g[1];
  $("#scene").style.imageRendering = slide ? "auto" : "pixelated";
  $("#play").onclick = () => openGame(id);
}
feature(0);
document
  .querySelectorAll(".slides button")
  .forEach((b, i) => (b.onclick = () => feature(slide + i * 2 - 1)));
const covers = new Map();
function render() {
  let ids =
    page === 2
      ? [...profile.recent]
      : order.filter((i) => page !== 1 || profile.saved.includes(i));
  ids = ids.filter(
    (i) =>
      (filter === "All games" || games[i][2] === filter) &&
      games[i][0]
        .toLowerCase()
        .includes($("#search").value.trim().toLowerCase()),
  );
  if ($("#sort").selectedIndex === 1)
    ids.sort((a, b) => games[a][0].localeCompare(games[b][0]));
  if ($("#sort").selectedIndex === 2)
    ids.sort((a, b) => (profile.plays[b] || 0) - (profile.plays[a] || 0));
  $("#count").textContent = ids.length;
  grid.innerHTML = ids.length
    ? ""
    : '<p style="grid-column:1/-1">' +
      (page === 1 && !profile.saved.length
        ? "Tap a heart to save a game here."
        : page === 2 && !profile.recent.length
          ? "Games you play will appear here."
          : "No matching games. Try another search or category.") +
      "</p>";
  for (let i of ids) {
    let g = games[i],
      a = document.createElement("article"),
      yes = profile.saved.includes(i);
    a.innerHTML =
      '<button class="launch"><canvas width="480" height="282"></canvas><span class="meta"><span>' +
      g[0] +
      "<small>" +
      g[2] +
      (profile.best[i]
        ? " · Best " +
          profile.best[i] +
          (i === 5 ? " ms" : i === 46 ? " s" : "")
        : "") +
      '</small></span><i>▶</i></span></button><button aria-label="Favorite ' +
      g[0] +
      '" aria-pressed="' +
      yes +
      '" class="heart ' +
      (yes ? "saved" : "") +
      '">' +
      (yes ? "♥" : "♡") +
      "</button>";
    const image = a.querySelector("canvas");
    if (covers.has(i)) image.replaceWith(covers.get(i));
    else {
      cover(image, i);
      covers.set(i, image);
    }
    a.firstChild.dataset.game = i;
    a.firstChild.onclick = () => openGame(i);
    a.lastChild.onclick = () => {
      profile.saved = yes
        ? profile.saved.filter((v) => v !== i)
        : [...profile.saved, i];
      save();
      render();
    };
    grid.append(a);
  }
}
$("#filters").innerHTML = [
  "All games",
  "Arcade",
  "Puzzle",
  "Strategy",
  "Quick play",
]
  .map(
    (v, i) =>
      '<button data-filter="' +
      v +
      '" class="filter ' +
      (!i ? "active" : "") +
      '">' +
      '<span aria-hidden="true">' +
      ["▦", "✦", "◆", "♟", "ϟ"][i] +
      " &nbsp;</span>" +
      (i ? v : "All") +
      "</button>",
  )
  .join("");
$("#sort").onchange = render;
$("#random").onclick = () => openGame(rng(games.length));
document.querySelectorAll("nav button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("nav .on").classList.remove("on");
      b.classList.add("on");
      page = i;
      $("h2").textContent = ["All games", "Favorites", "Recent"][i];
      $("#banner").hidden = !!i;
      $("#search").value = "";
      $("#sort").selectedIndex = 0;
      $(".filter").click();
    }),
);
function race() {
  let c = canvas(270, 132),
    lane = 0,
    traffic = [],
    tick = 0,
    live = false,
    done = false;
  c.canvas.style.width = "100%";
  c.canvas.style.imageRendering = "pixelated";
  function draw() {
    c.save();
    c.translate(-210, 0);
    sunset(c, tick);
    for (let o of traffic) {
      let s = o.z / 100;
      car(c, 345 + o.lane * s * 88, 82 + s * 8, s, "#54dbff");
    }
    car(c, 345 + lane * 88, 92, 1);
    c.restore();
    score("SCORE " + Math.floor(tick / 5));
  }
  function move(d) {
    if (done) return;
    live = true;
    arcadeAudio.resume();
    if (d) arcadeAudio.effect("wind");
    pause.textContent = "Pause";
    say("");
    lane = Math.max(-1, Math.min(1, lane + d));
  }
  document.onkeydown = (e) => {
    if (!e.repeat && ["ArrowLeft", "ArrowRight", "a", "d"].includes(e.key))
      move(["a", "ArrowLeft"].includes(e.key) ? -1 : 1);
  };
  c.canvas.onpointerdown = (e) =>
    move(e.offsetX < c.canvas.clientWidth / 2 ? -1 : 1);
  btn("◀", () => move(-1));
  const pause = btn(
    "Start",
    () => {
      if (done) {
        openGame(20);
        return;
      }
      if (!live) {
        move(0);
        return;
      }
      live = false;
      pause.textContent = "Resume";
      arcadeAudio.pause();
      say("Paused");
    },
    true,
  );
  btn("▶", () => move(1));
  btn("Restart", () => openGame(20));
  const blur = () => {
    if (live) pause.click();
  };
  window.addEventListener("blur", blur);
  cleanup = () => window.removeEventListener("blur", blur);
  draw();
  say("Steer to start. Avoid the blue cars.");
  timer = setInterval(() => {
    if (!live) return;
    if (tick++ % 65 === 0) traffic.push({ lane: rng(3) - 1, z: 9 });
    for (let o of traffic) {
      o.z += Math.min(2.6, 1.1 + tick / 1200);
      if (o.z >= 78 && o.z < 110 && o.lane === lane) {
        live = false;
        done = true;
        pause.textContent = "Retry";
        roundOver("A blue car caught you on the highway.", "loss");
        clearInterval(timer);
      }
    }
    traffic = traffic.filter((o) => o.z < 110);
    draw();
  }, 20);
}
function controls(id) {
  if (![0, 1, 12, 18, 13].includes(id)) return;
  const send = (dir, type = "keydown") =>
    document.dispatchEvent(new KeyboardEvent(type, { key: "Arrow" + dir }));
  for (let d of id === 12
    ? ["Up", "Down"]
    : [13, 18].includes(id)
      ? ["Left", "Right"]
      : ["Left", "Up", "Down", "Right"]) {
    let b = btn({ Left: "←", Up: "↑", Down: "↓", Right: "→" }[d], () =>
      send(d),
    );
    b.classList.add("dir");
    b.setAttribute("aria-label", d);
    if ([12, 13, 18].includes(id)) {
      b.onclick = (e) => {
        if (!e.detail) {
          send(d);
          later(() => send(d, "keyup"), 100);
        }
      };
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        send(d);
      };
      b.onlostpointercapture = () => send(d, "keyup");
    }
  }
}
