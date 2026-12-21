const additions = [
  [
    "Sky Stack",
    "Arcade",
    "Tap to drop the block. Keep the overlapping part.",
    "#3764cf",
  ],
  [
    "Comet Catch",
    "Arcade",
    "Drag the basket to catch stars. Avoid meteors.",
    "#923abe",
  ],
  [
    "Moon Runner",
    "Arcade",
    "Tap to jump over crystals. Tap again for a double jump.",
    "#de5262",
  ],
  [
    "Bubble Bay",
    "Quick play",
    "Pop bubbles before they escape. You have three lives.",
    "#007cb8",
  ],
  [
    "Orbit Lock",
    "Arcade",
    "Tap when the satellite crosses the yellow arc.",
    "#4840c2",
  ],
  [
    "Bullseye",
    "Quick play",
    "Tap to shoot as the crosshairs move. Five shots.",
    "#ca423b",
  ],
  [
    "Canyon Jet",
    "Arcade",
    "Drag up and down to fly through the canyon.",
    "#ed7940",
  ],
  [
    "Prism Guard",
    "Arcade",
    "Tap to match the shield to each falling crystal.",
    "#165fa3",
  ],
  [
    "Lights Out",
    "Puzzle",
    "Tap a light to flip it and its neighbors. Turn all lights off.",
    "#165598",
  ],
  [
    "Slide Nine",
    "Puzzle",
    "Tap tiles beside the gap to arrange 1–8 in order.",
    "#ae5937",
  ],
  [
    "Color Tide",
    "Puzzle",
    "Flood from the top left. Unite the board in 16 moves.",
    "#9e348e",
  ],
  [
    "Perfect Ten",
    "Puzzle",
    "Remove pairs adding up to ten. Clear the board.",
    "#116f71",
  ],
  [
    "Maze Trek",
    "Puzzle",
    "Swipe or tap a neighboring square to reach the star.",
    "#15895c",
  ],
  [
    "Disk Duel",
    "Strategy",
    "Two players. Trap opposing disks between yours to flip them.",
    "#237e74",
  ],
  [
    "Box Lines",
    "Strategy",
    "Two players. Claim an edge. Complete a box for another turn.",
    "#4e50be",
  ],
  [
    "Six Queens",
    "Strategy",
    "Place six queens. No shared row, column or diagonal.",
    "#873eae",
  ],
  [
    "Knight Trail",
    "Strategy",
    "Visit all squares once using L-shaped knight moves.",
    "#3765a7",
  ],
  [
    "Pixel Logic",
    "Puzzle",
    "Numbers show runs of filled cells, separated by a gap.",
    "#2c9098",
  ],
  [
    "High or Low",
    "Quick play",
    "Predict the next card from 1 to 13. Ties draw again.",
    "#ba3549",
  ],
  [
    "Dice Dash",
    "Strategy",
    "Race the CPU to 30. Roll a one and lose unbanked points.",
    "#7046b0",
  ],
  [
    "Last Crystal",
    "Strategy",
    "Take 1–3 crystals. Whoever takes the last one wins.",
    "#0782aa",
  ],
  [
    "Code Quest",
    "Puzzle",
    "Find the three distinct digits in six guesses.",
    "#247b66",
  ],
  [
    "Letter Rescue",
    "Puzzle",
    "Reveal the hidden word before six misses.",
    "#d46826",
  ],
  [
    "Word Safari",
    "Puzzle",
    "Tap the first and last letters of each hidden word.",
    "#398044",
  ],
  [
    "Shade Shift",
    "Quick play",
    "Find the different shade. Three mistakes end the game.",
    "#c3387b",
  ],
  [
    "Number Rush",
    "Quick play",
    "Tap 1 through 16 in order as fast as you can.",
    "#2e56bc",
  ],
  [
    "Sum Sprint",
    "Puzzle",
    "Pick three numbers to reach each target. Five rounds.",
    "#177984",
  ],
  [
    "Shell Shuffle",
    "Quick play",
    "Follow the pearl through the swaps. Pick its shell.",
    "#077db0",
  ],
  [
    "Tower Transfer",
    "Strategy",
    "Move the tower to the right. Only smaller disks fit on larger ones.",
    "#a44f97",
  ],
];
additions.forEach(([name, genre, hint, color], i) => {
  games.push([name, hint, genre, "", "", "", hint]);
  hues.push(color);
  order.push(21 + i);
});
// Mix the new titles through the first rows without changing saved game IDs.
order.splice(
  0,
  order.length,
  0,
  23,
  1,
  22,
  20,
  24,
  35,
  13,
  18,
  31,
  27,
  38,
  ...order.filter(
    (i) => ![0, 23, 1, 22, 20, 24, 35, 13, 18, 31, 27, 38].includes(i),
  ),
);
function expansion(id) {
  if (id <= 28) return motion(id);
  const area = document.createElement("div");
  area.className = "playArea";
  stage.append(area);
  let done = false;
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      let j = rng(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const list = (n) => Array.from({ length: n }, (_, i) => i);
  function item(parent, text, fn, cls = "") {
    const e = document.createElement(fn ? "button" : "div");
    e.textContent = text;
    e.className = cls;
    if (fn)
      e.onclick = () => {
        if (!done) fn(e);
      };
    parent.append(e);
    return e;
  }
  const title = (text) => item(area, text, null, "prompt");
  const row = () => item(area, "", null, "options");
  function board(n, total, fn) {
    const grid = item(area, "", null, "matrix");
    grid.style.setProperty("--n", n);
    return list(total).map((i) => {
      let b = item(grid, "", () => fn(i));
      b.setAttribute("aria-label", "Square " + (i + 1));
      return b;
    });
  }
  const nearby = (i, n) =>
    [i - n, i + n, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1].filter(
      (j) => j >= 0 && j < n * n,
    );
  const status = (s) => (scoreline.textContent = s);
  const restart = btn("Restart", () => openGame(id), id !== 48);
  function finish(text, kind = "win") {
    done = true;
    restart.textContent = "Play again";
    restart.classList.add("primary");
    roundOver(text, kind);
    area.querySelectorAll("button").forEach((b) => (b.disabled = true));
  }
  const colors = [rose, gold, mint, blue, violet];
  const history = [];
  function undo(restore) {
    btn("Undo", () => {
      if (done || !history.length) return;
      restore(history.pop());
      arcadeAudio.effect("switch");
    });
  }
  if (id === 29) {
    undo((i) => {
      flip(i);
      status(--moves + " moves");
    });
    const cells = board(5, 25, (i) => {
      arcadeAudio.effect("switch");
      history.push(i);
      flip(i);
      status(++moves + " moves");
      if (!on.size) finish("All lights out in " + moves + " moves!");
    });
    let moves = 0,
      on = new Set();
    function flip(i) {
      for (let j of [i, ...nearby(i, 5)]) {
        if (on.has(j)) on.delete(j);
        else on.add(j);
        cells[j].classList.toggle("sun", on.has(j));
        cells[j].textContent = on.has(j) ? "✦" : "·";
      }
    }
    shuffle(list(25)).slice(0, 7).forEach(flip);
    if (!on.size) flip(0);
  } else if (id === 30) {
    let nums = list(9).map((i) => (i + 1) % 9),
      moves = 0;
    function shift(i) {
      let gap = nums.indexOf(0);
      nums[gap] = nums[i];
      nums[i] = 0;
    }
    const solved = () => nums.every((x, i) => x === (i + 1) % 9);
    do {
      for (let i = 0; i < 90; i++)
        shift(shuffle(nearby(nums.indexOf(0), 3))[0]);
    } while (solved());
    const cells = board(3, 9, (i) => {
      if (!nearby(nums.indexOf(0), 3).includes(i)) return;
      history.push(nums.indexOf(0));
      shift(i);
      draw();
      status(++moves + " moves");
      if (solved()) finish("In order! " + moves + " moves.");
    });
    function draw() {
      cells.forEach((b, i) => {
        b.classList.toggle("placed", nums[i] === i + 1);
        b.textContent = nums[i] || "";
        b.classList.toggle("sun", !!nums[i]);
      });
    }
    draw();
    undo((i) => {
      shift(i);
      draw();
      status(--moves + " moves");
    });
  } else if (id === 31) {
    undo((previous) => {
      a = previous;
      moves++;
      draw();
    });
    let a = list(49).map(() => rng(5)),
      moves = 16;
    const cells = board(7, 49, (i) => flood(a[i])),
      r = row();
    const symbols = "●▲◆■✦";
    function draw() {
      cells.forEach((b, i) => {
        b.style.background = colors[a[i]];
        b.textContent = symbols[a[i]];
      });
      status(moves + " moves left");
    }
    function flood(k) {
      const old = a[0];
      if (old === k) return;
      history.push(a.slice());
      arcadeAudio.effect("pad", k);
      let q = [0];
      while (q.length) {
        let i = q.pop();
        if (a[i] !== old) continue;
        a[i] = k;
        q.push(...nearby(i, 7));
      }
      moves--;
      draw();
      if (a.every((v) => v === k)) finish("One color! Board cleared.");
      else if (!moves) finish("Out of moves. Try another tide.", "loss");
    }
    colors.forEach(
      (v, i) => (item(r, symbols[i], () => flood(i)).style.background = v),
    );
    draw();
  } else if (id === 32) {
    let nums = shuffle(
        list(8).flatMap(() => {
          let n = rng(9) + 1;
          return [n, 10 - n];
        }),
      ),
      pick = -1,
      left = 16;
    const cells = board(4, 16, (i) => {
      if (pick < 0) {
        pick = i;
        cells[i].classList.add("chosen");
        return;
      }
      cells[pick].classList.remove("chosen");
      if (i !== pick && nums[i] + nums[pick] === 10) {
        for (let j of [i, pick]) {
          cells[j].disabled = true;
          cells[j].textContent = "";
          cells[j].style.opacity = 0.16;
        }
        left -= 2;
        score("PAIRS " + (16 - left) / 2);
        say("");
        if (!left) finish("Eight perfect pairs!");
      } else if (i !== pick)
        say("That pair makes " + (nums[i] + nums[pick]) + ". Try again.");
      pick = -1;
    });
    cells.forEach((b, i) => (b.textContent = nums[i]));
  } else if (id === 33) {
    const n = 9,
      pass = new Set([0]),
      stack = [0];
    while (stack.length) {
      let i = stack.at(-1),
        next = shuffle(
          nearby(i, n)
            .map((j) => 2 * j - i)
            .filter(
              (j) =>
                j >= 0 &&
                j < n * n &&
                Math.abs((j % n) - (i % n)) <= 2 &&
                !pass.has(j),
            ),
        )[0];
      if (next === undefined) stack.pop();
      else {
        stack.push(next);
        pass.add(next);
        pass.add((next + i) / 2);
      }
    }
    let pos = 0,
      moves = 0;
    const cells = board(n, 81, walk);
    cells.forEach((b, i) => {
      b.className = pass.has(i) ? "pathway" : "wall";
      b.textContent = i === 0 ? "●" : i === 80 ? "★" : "";
    });
    function walk(i) {
      if (done || !nearby(pos, n).includes(i) || !pass.has(i)) return;
      arcadeAudio.effect("tile", i);
      cells[pos].textContent = "·";
      pos = i;
      cells[i].textContent = "●";
      status(++moves + " steps");
      if (pos === 80) finish("You found the star!");
    }
    document.onkeydown = (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 9, ArrowUp: -9 }[
        e.key
      ];
      if (d) {
        e.preventDefault();
        walk(pos + d);
      }
    };
    let start;
    area.onpointerdown = (e) => {
      start = [e.clientX, e.clientY];
    };
    area.onpointerup = (e) => {
      if (!start) return;
      let dx = e.clientX - start[0],
        dy = e.clientY - start[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 12)
        walk(
          pos +
            (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 9 * Math.sign(dy)),
        );
      start = null;
    };
  } else if (id === 34) {
    let a = Array(36).fill(0),
      player = 1;
    a[14] = a[21] = 1;
    a[15] = a[20] = 2;
    function flips(i) {
      if (a[i]) return [];
      const out = [];
      for (let dx of [-1, 0, 1])
        for (let dy of [-1, 0, 1]) {
          if (!dx && !dy) continue;
          let line = [],
            x = (i % 6) + dx,
            y = Math.floor(i / 6) + dy;
          while (x >= 0 && x < 6 && y >= 0 && y < 6) {
            let j = y * 6 + x;
            if (!a[j]) break;
            if (a[j] === player) {
              out.push(...line);
              break;
            }
            line.push(j);
            x += dx;
            y += dy;
          }
        }
      return out;
    }
    const cells = board(6, 36, (i) => {
      let f = flips(i);
      if (!f.length) return;
      for (let j of [i, ...f]) a[j] = player;
      player = 3 - player;
      if (!a.some((_, j) => flips(j).length)) player = 3 - player;
      draw();
    });
    function draw() {
      let moves = 0;
      cells.forEach((b, i) => {
        let legal = flips(i).length;
        moves += legal;
        b.textContent = a[i] ? "●" : legal ? "·" : "";
        b.style.color = a[i] === 1 ? gold : mint;
      });
      let x = a.filter((v) => v === 1).length,
        y = a.filter((v) => v === 2).length;
      status((player === 1 ? "Gold" : "Mint") + " to play · " + x + " – " + y);
      if (!moves) {
        status(x + " – " + y);
        finish(
          x === y
            ? "Both colors claimed the same number of disks."
            : (x > y ? "Gold" : "Mint") + " wins!",
          x === y ? "draw" : "win",
        );
      }
    }
    draw();
  } else if (id === 35) {
    const edges = new Set(),
      totals = [0, 0];
    let who = 0;
    const cells = board(7, 49, (i) => {
      let x = i % 7,
        y = Math.floor(i / 7);
      if ((x + y) % 2 === 0 || edges.has(i)) return;
      edges.add(i);
      cells[i].style.background = colors[who + 1];
      let gain = 0;
      for (let j of nearby(i, 7))
        if ((j % 7) % 2 === 1 && nearby(j, 7).every((k) => edges.has(k))) {
          cells[j].style.background = colors[who + 1];
          cells[j].textContent = who + 1;
          totals[who]++;
          gain++;
        }
      if (!gain) who = 1 - who;
      display();
      if (edges.size === 24)
        finish("Player " + (totals[0] > totals[1] ? 1 : 2) + " wins!");
    });
    cells.forEach((b, i) => {
      let x = i % 7,
        y = Math.floor(i / 7);
      b.className = (x + y) % 2 ? "edge" : x % 2 ? "box" : "pin";
      if (b.className === "pin") b.textContent = "●";
    });
    function display() {
      status(
        "P1 " +
          totals[0] +
          " – " +
          totals[1] +
          " P2 · " +
          (who ? "Mint" : "Gold") +
          " plays",
      );
    }
    display();
  } else if (id === 36) {
    const queens = new Set();
    const attacked = (i) =>
      [...queens].some((j) => {
        let x = (i % 6) - (j % 6),
          y = Math.floor(i / 6) - Math.floor(j / 6);
        return !x || !y || Math.abs(x) === Math.abs(y);
      });
    const cells = board(6, 36, (i) => {
      if (queens.delete(i)) {
        cells[i].textContent = "";
        say("");
      } else {
        if (attacked(i)) {
          say("A queen attacks this square.");
          return;
        }
        queens.add(i);
        cells[i].textContent = "♛";
        say("");
      }
      cells.forEach((cell, i) =>
        cell.classList.toggle("threat", !queens.has(i) && attacked(i)),
      );
      status(queens.size + " / 6 queens");
      if (queens.size === 6) finish("All six queens are safe!");
    });
  } else if (id === 37) {
    let trail = [];
    const valid = (i) =>
      !trail.length ||
      (!trail.includes(i) &&
        Math.abs((i % 5) - (trail.at(-1) % 5)) *
          Math.abs(Math.floor(i / 5) - Math.floor(trail.at(-1) / 5)) ===
          2);
    const cells = board(5, 25, (i) => {
      if (valid(i)) {
        trail.push(i);
        draw();
      }
    });
    function draw() {
      cells.forEach((b, i) => {
        b.textContent =
          i === trail.at(-1)
            ? "♞"
            : trail.includes(i)
              ? trail.indexOf(i) + 1
              : valid(i)
                ? "·"
                : "";
        b.classList.toggle("chosen", trail.includes(i));
      });
      status(trail.length + " / 25 squares");
      say(
        !trail.length
          ? "Choose a starting square."
          : list(25).some(valid)
            ? ""
            : "No moves left. Undo to try another path.",
      );
      if (trail.length === 25) finish("A perfect tour!");
    }
    btn("Undo", () => {
      if (!done) {
        trail.pop();
        draw();
      }
    });
    draw();
  } else if (id === 38) {
    const solution = [
      "0111011111111110111000100",
      "0101011111111110111000100",
      "0010001110111110010000100",
      "1111110001101011000111111",
    ][rng(4)];
    const a = Array(25).fill(0);
    const runs = (s) =>
      s
        .split(/0+/)
        .filter(Boolean)
        .map((t) => t.length)
        .join(" ") || "0";
    const cells = board(6, 36, (i) => {
      if (i < 6 || i % 6 === 0) return;
      let k = (Math.floor(i / 6) - 1) * 5 + (i % 6) - 1;
      a[k] = 1 - a[k];
      cells[i].classList.toggle("sun", !!a[k]);
      if (
        list(5).every(
          (j) =>
            runs(a.slice(j * 5, j * 5 + 5).join("")) ===
              runs(solution.slice(j * 5, j * 5 + 5)) &&
            runs(
              list(5)
                .map((y) => a[y * 5 + j])
                .join(""),
            ) ===
              runs(
                list(5)
                  .map((y) => solution[y * 5 + j])
                  .join(""),
              ),
        )
      )
        finish("Every row and column matches its clues.");
    });
    for (let i = 0; i < 5; i++) {
      cells[i + 1].textContent = runs(
        list(5)
          .map((y) => solution[y * 5 + i])
          .join(""),
      );
      cells[(i + 1) * 6].textContent = runs(solution.slice(i * 5, i * 5 + 5));
    }
    cells.forEach((b, i) => {
      if (i < 6 || i % 6 === 0) b.className = "clue";
    });
  } else
    party(id, {
      area,
      item,
      row,
      title,
      finish,
      shuffle,
      list,
      status,
      colors,
      board,
    });
}
function party(
  id,
  { area, item, row, title, finish, shuffle, list, status, colors, board },
) {
  if (id === 39) {
    let card = 1 + rng(13),
      points = 0;
    const panel = title(card),
      buttons = row();
    for (let [name, d] of [
      ["Lower", -1],
      ["Higher", 1],
    ])
      item(buttons, name, () => {
        let old = card;
        while (card === old) card = 1 + rng(13);
        panel.textContent = card;
        if (Math.sign(card - old) === d) {
          score("STREAK " + ++points);
          say(old + " → " + card);
        } else
          finish(
            old + " → " + card + ". The next card went the other way.",
            "loss",
          );
      });
  } else if (id === 40) {
    let bank = 0,
      cpu = 0,
      risk = 0;
    const dice = title("Roll to start"),
      buttons = row();
    function show() {
      status("You " + bank + " · CPU " + cpu + " · Unbanked " + risk);
    }
    function turn() {
      risk = 0;
      if (bank >= 30) {
        show();
        finish("You win the race!");
        return;
      }
      let sum = 0;
      while (sum < 10 && cpu + sum < 30) {
        let d = rng(6) + 1;
        if (d === 1) {
          sum = 0;
          break;
        }
        sum += d;
      }
      cpu += sum;
      show();
      say("CPU banked " + sum + ". Your turn.");
      if (cpu >= 30) finish("CPU reached " + cpu + " and won.", "loss");
    }
    item(buttons, "Roll", () => {
      arcadeAudio.effect("dice");
      let d = rng(6) + 1;
      dice.textContent = "Rolled " + d;
      say("");
      if (d === 1) turn();
      else {
        risk += d;
        show();
      }
    });
    item(buttons, "Bank", () => {
      if (risk) {
        bank += risk;
        dice.textContent = "Banked " + risk;
        turn();
      } else say("Roll first.");
    });
    show();
  } else if (id === 41) {
    let n = 17;
    const gems = title(""),
      buttons = row();
    function draw() {
      gems.replaceChildren(
        ...list(n).map((i) => sprite((d) => d.gem(colors[i % 5]))),
      );
      status(n + " crystals left");
    }
    for (let k of [1, 2, 3])
      item(buttons, "Take " + k, () => {
        if (k > n) {
          say("Only " + n + " left.");
          return;
        }
        n -= k;
        draw();
        if (!n) {
          finish("You took the last crystal!");
          return;
        }
        let take = n % 4 || 1 + rng(3);
        n -= take;
        draw();
        say("CPU took " + take + ".");
        if (!n) finish("CPU took the last crystal.", "loss");
      });
    draw();
  } else if (id === 42) {
    const secret = shuffle(list(6)).slice(0, 3).join("");
    let guess = "",
      tries = 0;
    const history = item(area, "", null, "history"),
      panel = title("– – –");
    const keys = board(3, 6, (i) => {
      if (!guess.includes(i) && guess.length < 3) {
        guess += i;
        draw();
      }
    });
    keys.forEach((k, i) => (k.textContent = i));
    function draw() {
      panel.textContent = guess.padEnd(3, "–").split("").join(" ");
    }
    const buttons = row();
    item(buttons, "Delete", () => {
      guess = guess.slice(0, -1);
      draw();
    });
    item(buttons, "Check", () => {
      if (guess.length < 3) {
        say("Select three different digits.");
        return;
      }
      say("");
      tries++;
      let exact = [...guess].filter((v, i) => secret[i] === v).length,
        wrong = [...guess].filter((v) => secret.includes(v)).length - exact;
      item(history, guess + " · " + exact + " exact · " + wrong + " misplaced");
      if (exact === 3)
        finish(
          "You found " +
            secret +
            " in " +
            tries +
            (tries === 1 ? " try!" : " tries!"),
        );
      else if (tries === 6) finish("The code was " + secret + ".", "loss");
      guess = "";
      draw();
    });
  } else if (id === 43) {
    const word = shuffle([
      "PANTHER",
      "ROBOT",
      "CLOUD",
      "SAPPHIRE",
      "FALCON",
      "ORANGE",
      "SUNSET",
      "CANDLE",
      "JUNGLE",
      "VOLCANO",
      "PENGUIN",
      "ZEBRA",
      "FOREST",
      "DOLPHIN",
      "SUNFLOWER",
    ])[0];
    const seen = new Set(),
      panel = title("");
    let misses = 0;
    function draw() {
      panel.textContent = [...word]
        .map((c) => (seen.has(c) ? c : "_"))
        .join(" ");
      status(6 - misses + " chances");
    }
    const keys = board(6, 26, (i) => {
      let c = keys[i].textContent;
      seen.add(c);
      keys[i].disabled = true;
      if (!word.includes(c)) misses++;
      draw();
      if (misses === 6) finish("The word was " + word + ".", "loss");
      else if ([...word].every((c) => seen.has(c)))
        finish("You uncovered " + word + "!");
    });
    keys.forEach((b, i) => (b.textContent = String.fromCharCode(i + 65)));
    draw();
  } else if (id === 44) {
    const words = shuffle([
      "BEAR",
      "WOLF",
      "CAT",
      "FOX",
      "LYNX",
      "LION",
      "SEAL",
      "DEER",
      "OWL",
      "HAWK",
      "CROW",
    ]).slice(0, 4);
    const found = new Set(),
      letters = list(49).map(() => String.fromCharCode(65 + rng(26)));
    const vertical = rng(2);
    shuffle(list(7))
      .slice(0, 4)
      .forEach((r, i) => {
        const x = rng(8 - words[i].length);
        [...words[i]].forEach(
          (v, j) => (letters[vertical ? (x + j) * 7 + r : r * 7 + x + j] = v),
        );
      });
    const hints = title(words.join(" · "));
    let first = -1;
    const cells = board(7, 49, (i) => {
      if (first === -1) {
        first = i;
        cells[i].classList.add("chosen");
        return;
      }
      const a = first;
      first = -1;
      cells[a].classList.remove("chosen");
      if (a === i) return;
      if (a % 7 !== i % 7 && Math.floor(a / 7) !== Math.floor(i / 7)) {
        say("Select one row or column.");
        return;
      }
      let step = a % 7 === i % 7 ? 7 : 1;
      const line = list(Math.abs(i - a) / step + 1).map(
          (k) => Math.min(a, i) + k * step,
        ),
        s = line.map((j) => letters[j]).join("");
      if (!words.includes(s)) {
        say("Try another word.");
        return;
      }
      say("");
      found.add(s);
      line.forEach((j) => cells[j].classList.add("sun"));
      hints.textContent = words.filter((v) => !found.has(v)).join(" · ");
      if (found.size === 4) finish("All animals found!");
    });
    cells.forEach((b, i) => (b.textContent = letters[i]));
  } else if (id === 45) {
    let correct = 0,
      miss = 0,
      odd;
    const cells = board(4, 16, (i) => {
      if (i === odd) {
        score("FOUND " + ++correct);
        draw();
      } else if (++miss === 3) {
        cells[odd].textContent = "★";
        finish("Three misses. You found " + correct + ".", "loss");
      } else status(correct + " found · " + (3 - miss) + " chances");
    });
    function draw() {
      odd = rng(16);
      const hue = rng(360);
      cells.forEach(
        (b, i) =>
          (b.style.background =
            "hsl(" +
            hue +
            " 74% " +
            (i === odd ? 52 + Math.max(7, 24 - correct) : 52) +
            "%)"),
      );
    }
    draw();
  } else if (id === 46) {
    let start,
      next = 1;
    const nums = shuffle(list(16).map((v) => v + 1));
    const cells = board(4, 16, (i) => {
      if (nums[i] !== next) {
        say("Find " + next + ".");
        return;
      }
      if (next === 1) start = performance.now();
      cells[i].classList.add("sun");
      cells[i].disabled = true;
      say("");
      if (++next === 17) {
        const elapsed = Math.max(
          0.01,
          Number(((performance.now() - start) / 1000).toFixed(2)),
        );
        if (!profile.best[id] || elapsed < profile.best[id]) {
          profile.best[id] = elapsed;
          save();
        }
        status("Best " + profile.best[id] + " s");
        finish("All 16 in " + elapsed + " seconds!");
      } else status("Next · " + next);
    });
    cells.forEach((b, i) => (b.textContent = nums[i]));
    status("Tap 1 to start");
  } else if (id === 47) {
    let round = 1,
      target,
      nums,
      picked;
    const panel = title("");
    const cells = board(3, 9, (i) => {
      if (picked.has(i)) picked.delete(i);
      else picked.add(i);
      cells[i].classList.toggle("chosen");
      let sum = [...picked].reduce((s, j) => s + nums[j], 0);
      say("Sum " + sum + " · " + picked.size + " of 3");
      if (picked.size === 3) {
        if (sum === target) {
          if (round === 5) {
            finish("All five sums solved!");
            return;
          }
          round++;
          draw();
          say("Correct! Next target.");
        } else {
          say("That makes " + sum + ". Try again.");
          picked.clear();
          cells.forEach((b) => b.classList.remove("chosen"));
        }
      }
    });
    function draw() {
      picked = new Set();
      nums = shuffle(list(18).map((v) => v + 1)).slice(0, 9);
      target = shuffle([...nums])
        .slice(0, 3)
        .reduce((a, b) => a + b);
      status("Round " + round + " / 5");
      panel.textContent = "Make " + target;
      cells.forEach((b, i) => {
        b.className = "";
        b.classList.toggle("placed", nums[i] === i + 1);
        b.textContent = nums[i];
      });
    }
    draw();
  } else if (id === 48) {
    let slots = [0, 1, 2],
      winner,
      locked = true,
      points = 0;
    const tray = item(area, "", null, "tray");
    const shells = list(3).map((i) =>
      item(
        tray,
        "",
        () => {
          if (locked) return;
          locked = true;
          shells[winner].textContent = "●";
          if (i !== winner) {
            finish(
              "The pearl was under shell " + (slots.indexOf(winner) + 1) + ".",
              "loss",
            );
            return;
          }
          score("STREAK " + ++points);
          arcadeAudio.effect("correct");
          say("Found it!");
          later(round, 1000);
        },
        "shellPiece",
      ),
    );
    function place() {
      slots.forEach((k, j) => (shells[k].style.left = j * 33.333 + "%"));
    }
    function round() {
      winner = rng(3);
      shells.forEach((b, i) => (b.textContent = i === winner ? "●" : ""));
      say("Watch the pearl.");
      later(() => {
        shells[winner].textContent = "";
        swap(Math.min(8, 3 + points));
      }, 1250);
    }
    function swap(n) {
      if (!n) {
        locked = false;
        say("Pick a shell.");
        return;
      }
      let a = rng(3),
        b = (a + 1 + rng(2)) % 3;
      arcadeAudio.effect("wind");
      [slots[a], slots[b]] = [slots[b], slots[a]];
      place();
      later(() => swap(n - 1), 640);
    }
    place();
    const go = btn(
      "Shuffle",
      () => {
        go.disabled = true;
        round();
      },
      true,
    );

    say("Tap Shuffle to begin.");
  } else {
    const stacks = [[4, 3, 2, 1], [], []];
    let from = -1,
      moves = 0;
    const pegs = board(3, 3, (i) => {
      if (from === -1) {
        if (stacks[i].length) from = i;
      } else {
        if (from !== i) {
          if (stacks[i].at(-1) < stacks[from].at(-1)) {
            say("A larger disk cannot sit on a smaller one.");
            return;
          }
          stacks[i].push(stacks[from].pop());
          moves++;
          say("");
        }
        from = -1;
      }
      draw();
      if (stacks[2].length === 4)
        finish(
          "Tower transferred in " +
            moves +
            " moves!" +
            (moves === 15 ? " That’s the minimum." : ""),
        );
    });
    function draw() {
      status(moves + " moves");
      pegs.forEach((b, i) => {
        b.replaceChildren();
        b.classList.toggle("chosen", i === from);
        stacks[i].forEach((v) => {
          let disk = item(b, "", null, "disk");
          disk.style.width = 23 * v + "%";
          disk.style.background = colors[v - 1];
        });
      });
    }
    draw();
  }
}
