function sprite(draw) {
  const el = document.createElement("canvas");
  el.width = el.height = 144;
  let c = el.getContext("2d");
  c.translate(72, 72);
  c.scale(3, 3);
  draw(brush(c));
  return el;
}
function memory() {
  let peeking = false;
  let cards = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((n) => [n, n]),
    pair = [],
    turns = 0,
    found = 0;
  for (let i = 15; i > 0; i--) {
    let j = rng(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  let icons = [
    (d) => d.apple(),
    (d) => d.gem(mint),
    (d) => d.star(0, 0, 19, gold),
    (d) => d.stamp(0, 0, 0.3, 0.7, d.ship),
    (d) => d.mole(),
    (d) => d.rock(16),
    (d) => d.key(0, 0, 32, violet, "?"),
    (d) => d.hand(2),
  ];
  stage.innerHTML = '<div class="tiles board-4 memory"></div>';
  for (let i of cards) {
    let card = document.createElement("button");
    card.className = "tile";
    card.textContent = "✦";
    card.onclick = () => {
      if (peeking || pair.length === 2 || card.disabled) return;
      card.disabled = true;
      card.classList.add("revealed");
      card.replaceChildren(sprite(icons[i]));
      pair.push([i, card]);
      if (pair.length === 2) {
        turns++;
        if (pair[0][0] === i) {
          pair.forEach(([, el]) => el.classList.add("matched"));
          pair = [];
          found++;
          arcadeAudio.effect("correct");
          if (found === 8) roundOver("All eight pairs in " + turns + " turns!");
        } else
          later(() => {
            for (let [, el] of pair) {
              el.disabled = false;
              el.textContent = "✦";
              el.classList.remove("revealed");
            }
            pair = [];
          }, 750);
        score("PAIRS " + found + "/8 · TURNS " + turns);
      }
    };
    stage.firstChild.append(card);
  }
  score("PAIRS 0/8");
  btn("Shuffle", () => openGame(current), true);
  const peek = btn("Peek once", () => {
    if (pair.length || found === 8) return;
    peek.disabled = peeking = true;
    const hidden = [...stage.querySelectorAll(".memory button")].filter(
      (el, i) => {
        if (el.disabled) return false;
        el.replaceChildren(sprite(icons[cards[i]]));
        el.classList.add("revealed");
        return true;
      },
    );
    later(() => {
      hidden.forEach((el) => {
        el.textContent = "✦";
        el.classList.remove("revealed");
      });
      peeking = false;
    }, 1300);
  });
}
function sequence(count) {
  let seq = [],
    step = 0,
    locked = true;
  stage.innerHTML = '<div class="tiles board-' + Math.sqrt(count) + '"></div>';
  const pads = Array.from({ length: count }, (_, i) => {
    let b = document.createElement("button");
    b.className = "tile";
    b.textContent = count === 4 ? ["✦", "◆", "●", "▲"][i] : i + 1;
    b.style.setProperty(
      "--key",
      count === 4 ? [rose, gold, mint, blue][i] : blue,
    );
    b.onclick = () => {
      if (locked) return;
      if (i !== seq[step]) {
        locked = true;
        roundOver(
          "Sequence broken. You completed " +
            (seq.length - 1) +
            (seq.length === 2 ? " round." : " rounds."),
          "loss",
        );
        return;
      }
      flash(b, 140);
      if (++step === seq.length) {
        locked = true;
        score("ROUNDS " + seq.length);
        say("Correct!");
        later(show, 680);
      }
    };
    stage.firstChild.append(b);
    return b;
  });
  function flash(b, ms) {
    arcadeAudio.effect("pad", pads.indexOf(b));
    b.classList.add("lit");
    later(() => b.classList.remove("lit"), ms);
  }
  function show() {
    locked = true;
    step = 0;
    seq.push(rng(count));
    say("Watch the sequence");
    seq.forEach((v, i) => later(() => flash(pads[v], 340), 320 + i * 525));
    later(
      () => {
        locked = false;
        say("Your turn");
      },
      320 + seq.length * 525,
    );
  }
  let start = btn(
    "Start",
    () => {
      pendingTimers.forEach(clearTimeout);
      pendingTimers.clear();
      pads.forEach((b) => b.classList.remove("lit"));
      seq = [];
      start.textContent = "Restart";
      score("ROUNDS 0");
      show();
    },
    true,
  );
}
function rps() {
  let player = 0,
    cpu = 0;
  const names = ["Rock", "Paper", "Scissors"];
  stage.innerHTML =
    '<div><div class="big-text">First to five</div><div class="choices"></div></div>';
  names.forEach((name, i) => {
    let b = document.createElement("button");
    b.className = "choice";
    b.append(
      sprite((d) => d.hand(i)),
      name,
    );
    b.onclick = () => {
      let j = rng(3),
        v = (i - j + 3) % 3;
      if (v === 1) player++;
      if (v === 2) cpu++;
      score("YOU " + player + " · CPU " + cpu);
      stage.querySelector(".big-text").textContent = name + " vs " + names[j];
      arcadeAudio.effect(["tap", "correct", "miss"][v]);
      say(["Tie!", "You win this round.", "CPU wins this round."][v]);
      if (player === 5 || cpu === 5) {
        stage.querySelectorAll("button").forEach((el) => (el.disabled = true));
        roundOver(
          player === 5
            ? "You beat the CPU to five wins!"
            : "The CPU got five wins first.",
          player === 5 ? "win" : "loss",
        );
      }
    };
    stage.querySelector(".choices").append(b);
  });
  btn("New match", () => openGame(current), true);
}
function scramble() {
  let pts = 0,
    word = "",
    mixed,
    locked = false;
  const pool = Array.from(new Set([...words, ...blitzWords]));
  stage.innerHTML =
    '<div><div class="big-text"></div><p>Unscramble the space word</p><input class="number-input" id="ans" aria-label="Your word" autocomplete="off"></div>';
  const input = $("#ans");
  function next() {
    let last = word;
    do {
      word = pool[rng(pool.length)];
    } while (last === word);
    do {
      mixed = [...word].sort(() => Math.random() - 0.5).join("");
    } while (mixed === word);
    stage.querySelector(".big-text").textContent = mixed;
    locked = false;
    input.value = "";
    if (!matchMedia("(pointer: coarse)").matches) input.focus();
    say("");
  }
  function check() {
    if (locked) return;
    if (input.value.trim().toUpperCase() === word) {
      locked = true;
      score("WORDS " + ++pts);
      arcadeAudio.effect("correct");
      say("Correct! " + word);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        result.animate(
          [
            { transform: "scale(.85)", opacity: 0 },
            { transform: "scale(1.12)", color: "#72ffd6" },
            { transform: "scale(1)", opacity: 1 },
          ],
          { duration: 390 },
        );
      }
      later(next, 900);
    } else {
      arcadeAudio.effect("miss");
      say("Try a different order.");
      input.select();
    }
  }
  input.onkeydown = (e) => {
    if (e.key === "Enter") check();
  };
  btn("Check word", check, true);
  btn("Reveal", () => {
    if (!locked) {
      locked = true;
      say("The word was " + word);
      later(next, 1600);
    }
  });
  next();
}
function decorate(id) {
  const icons = [5, 8, 9, 15, 16, 19];
  if (icons.includes(id)) {
    const art = document.createElement("canvas");
    art.width = 480;
    art.height = 282;
    art.className = "badge";
    cover(art, id);
    stage.prepend(art);
  }
  if ([0, 1].includes(id)) {
    let start;
    stage.onpointerdown = (e) => {
      start = [e.clientX, e.clientY];
    };
    stage.onpointerup = (e) => {
      if (!start) return;
      let x = e.clientX - start[0],
        y = e.clientY - start[1];
      start = null;
      if (Math.max(Math.abs(x), Math.abs(y)) > 14) {
        const d =
          Math.abs(x) > Math.abs(y)
            ? x > 0
              ? "Right"
              : "Left"
            : y > 0
              ? "Down"
              : "Up";
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Arrow" + d }),
        );
      }
    };
  }
}
function touchKeys(id) {
  if (![8, 15, 19].includes(id) || !matchMedia("(pointer: coarse)").matches)
    return;
  let input = stage.querySelector("input");
  input.readOnly = true;
  input.inputMode = "none";
  const keyboard = document.createElement("div");
  keyboard.className = "keypad";
  input.parentElement.append(keyboard);
  const keys =
    id === 15
      ? ["123", "456", "789", "⌫0✓"]
      : ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM", "⌫✓"];
  keys.forEach((chars) => {
    const line = document.createElement("div");
    for (const ch of chars) {
      const key = document.createElement("button");
      key.textContent = ch;
      key.type = "button";
      key.setAttribute(
        "aria-label",
        ch === "✓" ? "Submit" : ch === "⌫" ? "Backspace" : ch,
      );
      key.onclick = () => {
        if (input.disabled) return;
        if (ch === "✓")
          input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        else if (ch === "⌫") input.value = input.value.slice(0, -1);
        else if (input.value.length < (id === 15 ? 3 : 12)) input.value += ch;
      };
      line.append(key);
    }
    keyboard.append(line);
  });
}
