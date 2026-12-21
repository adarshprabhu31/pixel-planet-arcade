// A fixed simulation step keeps speeds consistent across display refresh rates.
function cabinet(w, h, step, paint, move, delay = 1000 / 60) {
  const c = canvas(w * 2, h * 2),
    surface = c.canvas;
  c.scale(2, 2);
  let active = false,
    finished = false,
    frame,
    last = 0,
    bank = 0;
  const held = new Set();
  function draw() {
    worlds.paint(c, current, w, h);
    paint(c, brush(c));
  }
  function stop(message, kind = "loss") {
    active = false;
    finished = true;
    toggle.textContent = "Play again";
    roundOver(message, kind);
  }
  function loop(now) {
    if (!active) return;
    bank += pace * Math.min(85, now - last);
    last = now;
    while (bank >= delay && active) {
      bank -= delay;
      step(held, stop);
    }
    draw();
    if (active) frame = requestAnimationFrame(loop);
  }
  function toggleRun() {
    if (finished) {
      openGame(current);
      actions.firstChild.click();
      return;
    }
    if (active) {
      active = false;
      cancelAnimationFrame(frame);
      held.clear();
      arcadeAudio.pause();
      say("Paused");
      toggle.textContent = "Resume";
      return;
    }
    active = true;
    arcadeAudio.resume();
    last = performance.now();
    toggle.textContent = "Pause";
    say("");
    frame = requestAnimationFrame(loop);
  }
  const toggle = btn("Start", toggleRun, true);
  btn("Restart", () => openGame(current));
  const dirs = {
    ArrowLeft: "Left",
    ArrowRight: "Right",
    ArrowUp: "Up",
    ArrowDown: "Down",
    a: "Left",
    d: "Right",
    w: "Up",
    s: "Down",
  };
  function press(d) {
    if (finished) return;
    if (!active) toggleRun();
    held.add(d);
    move(d);
  }
  document.onkeydown = (e) => {
    let d = dirs[e.key];
    if (e.code === "Space" && current === 14) d = "Flap";
    if (
      (current === 12 && !["Up", "Down"].includes(d)) ||
      ([13, 18].includes(current) && !["Left", "Right"].includes(d))
    )
      return;
    if (d) {
      e.preventDefault();
      if (!e.repeat) press(d);
    } else if (e.key === "p" || e.key === "P") {
      if (!e.repeat) toggleRun();
    }
  };
  document.onkeyup = (e) => held.delete(dirs[e.key]);
  const pause = () => {
    if (active) toggleRun();
  };
  window.addEventListener("blur", pause);
  cleanup = () => {
    active = false;
    cancelAnimationFrame(frame);
    window.removeEventListener("blur", pause);
  };
  if (current === 14) surface.onpointerdown = () => press("Flap");
  if ([12, 13, 18].includes(current)) {
    const steer = (e) => {
      const r = surface.getBoundingClientRect();
      move(
        "pointer",
        ((e.clientX - r.left) * w) / r.width,
        ((e.clientY - r.top) * h) / r.height,
      );
    };
    surface.onpointerdown = (e) => {
      surface.setPointerCapture(e.pointerId);
      if (!active && !finished) toggleRun();
      steer(e);
    };
    surface.onpointermove = (e) => {
      if (active) steer(e);
    };
  }
  draw();
}
function snake() {
  let body = [112, 111, 110, 109],
    dir = 1,
    queue = [],
    food = 116,
    pts = 0;
  const dirs = { Left: -1, Right: 1, Up: -15, Down: 15 };
  function turn(d) {
    let v = dirs[d],
      prev = queue.at(-1) || dir;
    if (v && v !== prev && v !== -prev && queue.length < 2) {
      queue.push(v);
      arcadeAudio.effect("switch");
    }
  }
  function step(keys, stop) {
    dir = queue.shift() || dir;
    let head = body[0],
      x = head % 15,
      y = Math.floor(head / 15);
    x = (x + (dir % 15) + 15) % 15;
    y = (y + Math.trunc(dir / 15) + 15) % 15;
    let next = x + y * 15;
    if (body.slice(0, -1).includes(next)) {
      stop("You caught your own tail. Leave room for that next turn!");
      return;
    }
    body.unshift(next);
    if (next !== food) body.pop();
    else {
      arcadeAudio.effect("collect");
      score("APPLES " + ++pts);
      if (body.length === 225) {
        food = -1;
        stop("Perfect game! All 225 squares filled.", "win");
        return;
      }
      do {
        food = rng(225);
      } while (body.includes(food));
    }
  }
  function paint(c, { tile, dot, stamp, apple, path }) {
    for (let i = 0; i < 225; i++)
      tile(
        (i % 15) * 24,
        Math.floor(i / 15) * 24,
        24,
        24,
        0,
        i % 2 ? "#0a433be6" : "#082d30ce",
      );
    for (let i = body.length - 1; i >= 0; i--) {
      let n = body[i],
        x = (n % 15) * 24 + 12,
        y = Math.floor(n / 15) * 24 + 12;
      if (i) {
        let k = body[i - 1],
          a = (k % 15) * 24 + 12,
          b = Math.floor(k / 15) * 24 + 12;
        if (Math.hypot(a - x, b - y) < 25) path([x, y, a, b], "#98e94c", 18);
        dot(x, y, 9, i % 2 ? "#88dd49" : "#aaff58");
        dot(x - 2, y - 3, 3, "#c7ff75");
      } else
        stamp(
          x,
          y,
          { 1: 0, "-1": Math.PI, 15: Math.PI / 2, "-15": -Math.PI / 2 }[dir],
          1,
          () => {
            tile(-11, -11, 22, 22, 7, "#ccff60");
            for (let y of [-5, 5]) {
              dot(4, y, 3.5, ink);
              dot(5, y - 1, 1, white);
            }
            path([11, 0, 15, 0], rose, 2);
          },
        );
    }
    if (food >= 0)
      stamp(
        (food % 15) * 24 + 12,
        Math.floor(food / 15) * 24 + 12,
        0,
        0.8,
        apple,
      );
  }
  score("APPLES 0");
  say("Collect apples. Cross any edge to appear on the opposite side.");
  cabinet(360, 360, step, paint, turn, 152);
}
function sky(draw, t) {
  for (let i = 0; i < 80; i++)
    draw.dot(
      (i * 113) % 520,
      (i * 37 + t * (1 + (i % 3)) * 0.2) % 300,
      (i % 3) * 0.45 + 0.4,
      "#ffffff77",
    );
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
function asteroid() {
  let t = 0,
    x = 260,
    shield = 1,
    immune = 0,
    rocks = [];
  function step(keys, stop) {
    t++;
    x = clamp(x + 5 * (keys.has("Right") - keys.has("Left")), 17, 503);
    if (immune > 0) immune--;
    if (t % 900 === 0) shield = 1;
    if (t % 33 === 1)
      rocks.push({
        x: 20 + rng(480),
        y: -23,
        r: 11 + rng(13),
        v: 1.7 + rng(3) + Math.min(2, t / 1300),
      });
    for (let r of rocks) {
      r.y += r.v;
      if (!immune && Math.hypot(x - r.x, 249 - r.y) < r.r + 10) {
        if (shield) {
          shield = 0;
          immune = 90;
          arcadeAudio.effect("miss");
          continue;
        }
        stop("An asteroid clipped your ship.");
        return;
      }
    }
    rocks = rocks.filter((r) => r.y < 330);
    if (t % 300 === 0) arcadeAudio.effect("collect");
    if (t % 6 === 0) score("DISTANCE " + t / 6 + " m");
  }
  function paint(c, d) {
    if (shield || immune) {
      c.strokeStyle = shield ? mint : rose;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, 249, 28, 0, Math.PI * 2);
      c.stroke();
    }
    d.tile(12, 282, 100, 6, 3, ink);
    d.tile(12, 282, shield ? 100 : (t % 900) / 9, 6, 3, mint);
    sky(d, t);
    for (let r of rocks) d.stamp(r.x, r.y, t / 60, 1, () => d.rock(r.r));
    d.stamp(x, 249, 0, 0.9, d.ship);
  }
  say("Your shield absorbs one hit and recharges every 150 m.");
  score("DISTANCE 0 m");
  cabinet(520, 300, step, paint, (d, v) => {
    if (d === "pointer") x = clamp(v, 17, 503);
  });
}
function paddleGame(vertical) {
  let balls = 3,
    rally = 0;
  let p = vertical ? 121 : 215,
    cpu = 121,
    x = 260,
    y = 150,
    vx = 3.2,
    vy = vertical ? 1.9 : -3.2,
    points = 0,
    opponent = 0;
  let bricks = Array.from({ length: 32 }, (_, i) => ({
    x: 21 + (i % 8) * 60,
    y: 20 + Math.floor(i / 8) * 23,
    on: true,
  }));
  function update() {
    score(
      vertical
        ? "YOU " + points + " · CPU " + opponent
        : "BRICKS " + points + " / 32 · " + balls + " balls",
    );
  }
  function step(keys, stop) {
    p = clamp(
      p +
        5 *
          (keys.has(vertical ? "Down" : "Right") -
            keys.has(vertical ? "Up" : "Left")),
      0,
      vertical ? 242 : 430,
    );
    let oldY = y;
    x += vx;
    y += vy;
    if (y < 6) {
      vy = Math.abs(vy);
      y = 6;
    }
    if (vertical) {
      cpu = clamp(cpu + clamp(y - cpu - 29, -2.1, 2.1), 0, 242);
      if (y > 294) {
        vy = -Math.abs(vy);
        y = 294;
      }
      if (
        (x <= 30 && x >= 20 && vx < 0 && y >= p - 5 && y <= p + 63) ||
        (x >= 490 && x <= 500 && vx > 0 && y >= cpu - 5 && y <= cpu + 63)
      ) {
        rally++;
        arcadeAudio.effect("paddle", vx > 0);
        vy = clamp(vy * 0.4 + (y - (vx < 0 ? p : cpu) - 29) * 0.14, -5, 5);
        vx = -Math.sign(vx) * Math.min(7, Math.abs(vx) + 0.2);
      }
      if (x < 0 || x > 520) {
        arcadeAudio.effect(x < 0 ? "miss" : "collect");
        rally = 0;
        if (x < 0) opponent++;
        else points++;
        update();
        if (points === 5 || opponent === 5)
          stop(
            points === 5
              ? "You beat the CPU to five points!"
              : "The CPU got to five first.",
            points === 5 ? "win" : "loss",
          );
        vx = x < 0 ? 3.2 : -3.2;
        vy = rng(2) ? 2 : -2;
        x = 260;
        y = 150;
      }
    } else {
      if (x < 6 || x > 514) {
        x = clamp(x, 6, 514);
        vx = -vx;
      }
      if (vy > 0 && oldY <= 266 && y >= 266 && x >= p - 5 && x <= p + 95) {
        arcadeAudio.effect("paddle");
        vx = clamp((x - p - 45) / 11, -4, 4);
        vy = -Math.sqrt(24 - vx * vx);
        y = 266;
      }
      for (let b of bricks)
        if (
          b.on &&
          x > b.x - 6 &&
          x < b.x + 61 &&
          y > b.y - 6 &&
          y < b.y + 23
        ) {
          if (oldY <= b.y - 6 || oldY >= b.y + 23) vy = -vy;
          else vx = -vx;
          b.on = false;
          arcadeAudio.effect("brick", points % 7);
          points++;
          update();
          if (points === 32) stop("All 32 bricks cleared!", "win");
          break;
        }
      if (y > 308) {
        if (--balls === 0) stop("The last ball slipped past your paddle.");
        else {
          arcadeAudio.effect("miss");
          x = 260;
          y = 190;
          vx = rng(2) ? 3 : -3;
          vy = -3;
          update();
        }
      }
    }
  }
  function paint(c, d) {
    sky(d, 0);
    if (vertical) {
      d.label(points, 196, 103, 62, "#4affcb44");
      d.label(opponent, 324, 103, 62, "#ff668844");
      if (rally >= 2) d.label("RALLY " + rally, 260, 256, 15, white);
      for (let i = 0; i < 300; i += 17) d.tile(259, i, 2, 10, 1, "#ffffff55");
      d.tile(14, p, 10, 58, 5, mint);
      d.tile(496, cpu, 10, 58, 5, rose);
    } else {
      bricks.forEach((b, i) => {
        if (b.on) {
          d.tile(b.x, b.y, 55, 17, 4, [rose, gold, mint, blue][i >> 3]);
          d.tile(b.x + 4, b.y + 2, 47, 2, 1, "#ffffff55");
        }
      });
      d.tile(p, 272, 90, 10, 5, rose);
      d.tile(p + 9, 272, 72, 10, 5, white);
    }
    for (let i = 4; i > 0; i--)
      d.dot(x - i * vx, y - i * vy, 6 - i, "#ffffff44");
    d.dot(x, y, 13, "#ffdd7744");
    d.dot(x, y, 6, white);
  }
  update();
  cabinet(520, 300, step, paint, (d, x, y) => {
    if (d === "pointer")
      p = vertical ? clamp(y - 29, 0, 242) : clamp(x - 45, 0, 430);
  });
}
function flappy() {
  let y = 150,
    v = 0,
    t = 0,
    pts = 0,
    gates = [{ x: 390, y: 84 }];
  function step(keys, stop) {
    t++;
    v += 0.235;
    y += v;
    if (t % 101 === 0)
      gates.push({ x: 540, y: clamp(gates.at(-1).y + rng(131) - 65, 32, 160) });
    for (let g of gates) {
      g.x -= 2.2 + Math.min(0.55, pts * 0.035);
      if (g.x < 132 && g.x + 42 > 108 && (y < g.y + 12 || y > g.y + 96))
        stop("You clipped a gate. Aim for the middle of the gap.");
      if (!g.passed && g.x + 42 <= 108) {
        g.passed = true;
        arcadeAudio.effect("collect");
        score("GATES " + ++pts);
      }
    }
    gates = gates.filter((g) => g.x > -42);
    if (y < 12 || y > 288) stop("You flew off the map. Try shorter taps.");
  }
  function paint(c, d) {
    sky(d, 0);
    for (let i = 0; i < 10; i++)
      d.dot(i * 80 - ((t * 0.35) % 80), 302, 42 + (i % 3) * 16, "#869bff25");
    for (let g of gates) {
      for (let [top, h] of [
        [0, g.y],
        [g.y + 108, 300 - g.y - 108],
      ]) {
        d.tile(g.x + 4, top, 34, h, 4, "#118f96");
        d.tile(g.x + 9, top, 6, h, 3, mint);
        d.tile(g.x, top ? top : top + h - 14, 42, 14, 4, mint);
      }
    }
    for (let i = 1; i < 5; i++) d.star(120 - 13 * i, y - i * v, 7 - i, gold);
    d.stamp(120, y, v * 0.05, 1, () => {
      d.star(0, 0, 17, gold);
      d.face();
    });
  }
  score("GATES 0");
  say("Tap the playfield or press Space to fly.");
  cabinet(520, 300, step, paint, () => {
    arcadeAudio.effect("jump");
    v = -4.65;
  });
}
