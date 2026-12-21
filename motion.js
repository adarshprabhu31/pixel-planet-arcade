function motion(id) {
  const c = canvas(720, 600),
    el = c.canvas;
  c.scale(2, 2);
  const d = brush(c),
    { tile, dot, star, stamp, ship, rock, gem, label, path } = d;
  let airJump = false;
  let active = false,
    done = false,
    t = 0,
    points = 0,
    lives = 3,
    frame,
    previous,
    bank = 0;
  let x = 180,
    y = 213,
    v = 0,
    target = 1.7,
    angle = -1.3,
    width = 118,
    left = 121,
    direction = 1;
  let stack = [[121, 118]],
    objects = [],
    shots = 5,
    guard = 0,
    mark = null;
  const shades = [mint, rose, gold, blue, violet];
  const toggle = btn(
    "Start",
    () => {
      if (done) {
        openGame(id);
        actions.firstChild.click();
        return;
      }
      if (active) pause();
      else begin();
    },
    true,
  );
  btn("Restart", () => openGame(id));
  const held = new Set();
  function begin() {
    if (active || done) return;
    active = true;
    arcadeAudio.resume();
    previous = performance.now();
    toggle.textContent = "Pause";
    say("");
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (!active) return;
    active = false;
    held.clear();
    cancelAnimationFrame(frame);
    toggle.textContent = "Resume";
    arcadeAudio.pause();
    say("Paused");
  }
  function end(s) {
    active = false;
    done = true;
    toggle.textContent = "Play again";
    roundOver(s + ".", id === 26 ? "time" : "loss");
    cancelAnimationFrame(frame);
  }
  function update() {
    score(
      "SCORE " +
        points +
        ([22, 24].includes(id)
          ? " · " + lives + " lives"
          : id === 26
            ? " · " + shots + " shots"
            : ""),
    );
  }
  function hit(n = 1) {
    if (id !== 27 || points % 10 === 9)
      arcadeAudio.effect(
        id === 24 ? "pop" : id === 21 || id === 26 ? "drop" : "collect",
        points % 5,
      );
    points += n;
    update();
  }
  function lose() {
    arcadeAudio.effect("miss");
    lives--;
    update();
    if (!lives) end("Out of lives");
  }
  function gap(z) {
    return 150 + 56 * Math.sin(z / 93) + 25 * Math.sin(z / 48);
  }
  function aim() {
    return [180 + 117 * Math.sin(t * 0.036), 150 + 82 * Math.cos(t * 0.051)];
  }
  function arcDist() {
    return Math.abs(
      Math.atan2(Math.sin(angle - target), Math.cos(angle - target)),
    );
  }
  function act(px, py) {
    if (done) return;
    if (!active) {
      begin();
      if (![22, 24, 27].includes(id)) return;
    }
    if (id === 21) {
      const a = Math.max(x, left),
        b = Math.min(x + width, left + width);
      if (a >= b) end("Missed the tower");
      else {
        if (Math.abs(x - left) < 5) {
          say("Perfect landing!");
          width = Math.min(118, width + 6);
          left = Math.min(left, 360 - width);
        } else say("");
        width = Math.abs(x - left) < 5 ? width : b - a;
        left = Math.abs(x - left) < 5 ? left : a;
        stack.push([left, width]);
        if (stack.length > 10) stack.shift();
        direction *= -1;
        x = direction > 0 ? 0 : 360 - width;
        hit();
      }
    }
    if (id === 22) x = clamp(px, 34, 326);
    if (id === 23 && (y === 213 || !airJump)) {
      arcadeAudio.effect("jump");
      if (y !== 213) airJump = true;
      v = -10.6;
    }
    if (id === 24) {
      let i = objects.findLastIndex(
        (o) => Math.hypot(px - o.x, py - o.y) <= o.r + 5,
      );
      if (i >= 0) {
        const popped = objects[i];
        for (const near of objects)
          if (
            near !== popped &&
            near.k === popped.k &&
            Math.hypot(near.x - popped.x, near.y - popped.y) < 110
          ) {
            near.linked = true;
            hit();
          }
        objects.splice(i, 1);
        objects = objects.filter((o) => !o.linked);
        hit();
      }
    }
    if (id === 25) {
      if (arcDist() < 0.36) {
        hit();
        direction *= -1;
        target = angle + direction * (1.4 + rng(30) / 10);
      } else end("Outside the arc");
    }
    if (id === 26) {
      let [a, b] = aim();
      mark = [a, b, t];
      say(
        "Shot " +
          (6 - shots) +
          "  ·  " +
          Math.max(0, 10 - Math.floor(Math.hypot(a - 180, b - 150) / 10)) +
          " points",
      );
      shots--;
      hit(Math.max(0, 10 - Math.floor(Math.hypot(a - 180, b - 150) / 10)));
      if (!shots) end("Five shots complete");
    }
    if (id === 27) y = clamp(py, 10, 290);
    if (id === 28) {
      arcadeAudio.effect("switch");
      guard = 1 - guard;
    }
    draw();
  }
  function step() {
    t++;
    switch (id) {
      case 21:
        x += direction * Math.min(5, 1.9 + points * 0.16);
        if (x < 0 || x + width > 360) {
          x = clamp(x, 0, 360 - width);
          direction *= -1;
        }
        break;
      case 22:
        x = clamp(
          x + 5 * (held.has("ArrowRight") - held.has("ArrowLeft")),
          34,
          326,
        );
        if (t % 53 === 1)
          objects.push({ x: 22 + rng(316), y: -14, bad: rng(4) === 0 });
        for (let o of objects) {
          o.y += 2 + Math.min(2, t / 1300);
          if (o.y > 237 && o.y < 265 && Math.abs(o.x - x) < 38) {
            o.out = true;
            if (o.bad) lose();
            else hit();
          } else if (o.y > 297) {
            o.out = true;
            if (!o.bad) lose();
          }
        }
        objects = objects.filter((o) => !o.out);
        break;
      case 23:
        v += 0.54;
        y += v;
        if (y >= 213) {
          y = 213;
          airJump = false;
          v = 0;
        }
        if (t % 80 === 1) objects.push({ x: 380, h: 28 + rng(26) });
        for (let o of objects) {
          o.x -= 3.7 + Math.min(2, t / 1000);
          if (Math.abs(o.x - 69) < 21 && y + 13 > 228 - o.h)
            end("Crystal collision");
          if (o.x < 46 && !o.scored) {
            hit();
            o.scored = true;
          }
        }
        objects = objects.filter((o) => o.x > -20);
        break;
      case 24:
        if (t % 42 === 1)
          objects.push({
            x: 32 + rng(296),
            y: 323,
            r: 19 + rng(10),
            k: rng(5),
          });
        objects.forEach((o) => {
          o.y -= 1.25 + o.k * 0.18 + Math.min(2, t / 1100);
          if (o.y < -o.r) lose();
        });
        objects = objects.filter((o) => o.y >= -o.r);
        break;
      case 25:
        angle += direction * Math.min(0.078, 0.032 + points * 0.002);
        break;
      case 27:
        y = clamp(
          y + (held.has("ArrowDown") - held.has("ArrowUp")) * 4,
          10,
          290,
        );
        if (Math.abs(gap(t * 1.7) - y) > 61) end("Canyon wall hit");
        else if (t % 30 === 0) hit();
        break;
      case 28:
        if (t % 72 === 1) objects.push({ y: 0, k: rng(2) });
        for (let o of objects) {
          o.y += 2.4 + Math.min(3, t / 800);
          if (o.y > 238) {
            if (o.k === guard) hit();
            else end("Shield mismatch");
          }
        }
        objects = objects.filter((o) => o.y <= 238);
    }
  }
  function draw() {
    worlds.paint(c, id, 360, 300);
    if (id !== 24) sky(d, t * 0.2);
    switch (id) {
      case 21:
        tile(0, 271, 360, 30, 0, ink);
        [...stack, [x, width]].forEach(([a, w], i) => {
          let top = 252 - i * 20;
          tile(a, top, w, 19, 4, shades[(i + points + 1 - stack.length) % 5]);
          tile(a, top, w, 4, 2, "#ffffff66");
          for (let j = 6; j < w - 5; j += 12)
            tile(a + j, top + 7, 6, 8, 1, "#25194366");
        });
        break;
      case 22:
        objects.forEach((o) =>
          stamp(o.x, o.y, t / 50, 1, () =>
            o.bad ? rock(14) : star(0, 0, 15, gold),
          ),
        );
        path([x - 33, 250, x - 23, 280, x + 23, 280, x + 33, 250], rose);
        tile(x - 36, 245, 72, 9, 4, white);
        tile(x - 15, 259, 30, 5, 2, gold);
        break;
      case 23:
        tile(0, 228, 360, 72, 0, ink);
        d.label(
          airJump ? "LAND TO REFILL" : "DOUBLE JUMP",
          180,
          275,
          13,
          airJump ? violet : mint,
        );
        tile(0, 228, 360, 5, 1, mint);
        for (let i = 0; i < 10; i++)
          tile(i * 45 - ((t * 4) % 45), 244, 22, 4, 2, violet);
        objects.forEach((o) => {
          path([o.x - 14, 228, o.x, 228 - o.h, o.x + 14, 228], rose);
          path([o.x - 14, 228, o.x, 228 - o.h, o.x, 228], gold);
        });
        stamp(69, y, 0, 1, () => {
          tile(-14, -14, 28, 28, 8, gold);
          tile(-20, -7, 8, 7, 2, rose);
          d.face();
        });
        break;
      case 24:
        objects.forEach((o) => bubble(d, o.x, o.y, o.r, shades[o.k]));
        break;
      case 25:
        dot(180, 150, 101, violet);
        dot(180, 150, 94, "#080932bb");
        for (let i = 0; i < 48; i++)
          dot(
            180 + 84 * Math.cos((i * Math.PI) / 24),
            150 + 84 * Math.sin((i * Math.PI) / 24),
            i % 4 ? 1 : 2,
            "#b89fee",
          );
        c.beginPath();
        c.arc(180, 150, 97, target - 0.36, target + 0.36);
        c.strokeStyle = gold;
        c.lineWidth = 17;
        c.lineCap = "butt";
        c.stroke();
        dot(180 + 97 * Math.cos(angle), 150 + 97 * Math.sin(angle), 11, mint);
        label(points, 180, 150, 56, white);
        break;
      case 26:
        for (let i = 10; i > 0; i--)
          dot(180, 150, i * 10, i < 3 ? gold : i % 2 ? rose : white);
        let [a, b] = aim();
        if (mark && t - mark[2] < 36) dot(mark[0], mark[1], 6, ink);
        path([a - 15, b, a + 15, b], ink, 4);
        path([a, b - 15, a, b + 15], ink, 4);
        dot(a, b, 3, mint);
        break;
      case 27:
        for (let i = 0; i < 360; i += 4) {
          let h = gap(i - 68 + t * 1.7);
          tile(i, 0, 4, h - 73, 0, "#602745");
          tile(i, h + 73, 4, 300, 0, "#432048");
          tile(i, h + 94 + 6 * Math.sin(i / 8 + t / 6), 4, 15, 0, "#f4636144");
          tile(i, h - 110, 4, 19, 0, "#ed9b4644");
          tile(i, h - 77, 4, 5, 0, gold);
          tile(i, h + 73, 4, 5, 0, rose);
        }
        stamp(68, y, Math.PI / 2, 0.72, ship);
        break;
      case 28:
        for (let o of objects)
          stamp(180, o.y, 0, 1, () => {
            gem(shades[o.k]);
            label(o.k ? "B" : "A", 0, 0, 14, ink);
          });
        path([180, 0, 180, 250], shades[guard] + "55", 3);
        tile(119, 249, 122, 30, 12, shades[guard]);
        label(guard ? "B" : "A", 180, 264, 20, ink);
    }
  }
  function loop(now) {
    if (!active) return;
    bank += pace * Math.min(80, now - previous);
    previous = now;
    while (active && bank >= 1000 / 60) {
      step();
      bank -= 1000 / 60;
    }
    draw();
    if (active) frame = requestAnimationFrame(loop);
  }
  function position(e) {
    const r = el.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * 360) / r.width,
      ((e.clientY - r.top) * 300) / r.height,
    ];
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    act(...position(e));
  };
  el.onpointermove = (e) => {
    if (active && e.buttons && (id === 22 || id === 27)) act(...position(e));
  };
  document.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      held.add(e.key);
      begin();
    }
    if (e.code === "Space") {
      e.preventDefault();
      if (!e.repeat) act(x, y);
    }
  };
  document.onkeyup = (e) => held.delete(e.key);
  window.addEventListener("blur", pause);
  cleanup = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("blur", pause);
  };
  if (id === 21) x = 0;
  if (id === 27) y = 150;
  if (id === 24)
    objects = [
      { x: 95, y: 137, r: 28, k: 0 },
      { x: 255, y: 190, r: 24, k: 1 },
      { x: 190, y: 69, r: 20, k: 2 },
    ];
  update();
  draw();
}
