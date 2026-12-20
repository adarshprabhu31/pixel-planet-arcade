const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("https://**", (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    await p.clock.install();
    await p.clock.pauseAt(new Date(Date.now() + 2000));
    await p.evaluate(() => {
      const check = (ok, msg) => {
        if (!ok) throw Error(current + " " + msg);
      };
      const matrix = () => Array.from(stage.querySelectorAll(".matrix button"));
      const won = () => actions.firstChild.textContent === "Play again";
      const cells = (i) => matrix()[i].click();
      check(
        new Set(order).size === 50 &&
          games.length === 50 &&
          new Set(games.map((v) => v[0])).size === 50,
        "catalog",
      );
      for (let cycle = 0; cycle < 5; cycle++) {
        openGame(32);
        while (!won()) {
          const remaining = matrix().filter((b) => !b.disabled);
          const b = remaining[0],
            pair = remaining.find(
              (o) =>
                o !== b && Number(o.textContent) + Number(b.textContent) === 10,
            );
          check(pair, "missing pair");
          b.click();
          pair.click();
        }
        openGame(33);
        const paths = matrix(),
          q = [[0]],
          seen = new Set();
        while (q.length) {
          let route = q.shift(),
            i = route.at(-1);
          if (i === 80) {
            route.slice(1).forEach(cells);
            break;
          }
          for (let j of [i + 1, i - 1, i + 9, i - 9])
            if (
              paths[j]?.className === "pathway" &&
              Math.abs((i % 9) - (j % 9)) <= 1 &&
              !seen.has(j)
            ) {
              seen.add(j);
              q.push([...route, j]);
            }
        }
        check(won(), "maze unreachable");
        openGame(34);
        for (let i = 0; i < 34 && !won(); i++) {
          const next = matrix().find((b) => b.textContent === "·");
          check(next, "no moves");
          next.click();
        }
        check(won(), "disk duel");
        openGame(35);
        stage.querySelectorAll(".edge").forEach((b) => b.click());
        check(
          won() &&
            Array.from(stage.querySelectorAll(".box")).every(
              (b) => b.textContent,
            ),
          "incomplete boxes",
        );
        openGame(44);
        for (let word of stage
          .querySelector(".prompt")
          .textContent.split(" · ")) {
          const a = matrix().map((b) => b.textContent);
          for (let step of [1, 7]) {
            const i = a.findIndex(
              (v, i) =>
                [...word].every((c, j) => a[i + step * j] === c) &&
                (step === 7 || (i % 7) + word.length <= 7),
            );
            if (i !== -1) {
              cells(i);
              cells(i + step * (word.length - 1));
              break;
            }
          }
        }
        check(won(), "missing words");
        openGame(47);
        for (let n = 0; n < 5; n++) {
          let target = Number(
            stage.querySelector(".prompt").textContent.split(" ")[1],
          );
          let v = matrix().map((b) => Number(b.textContent));
          outer: for (let a = 0; a < 7; a++)
            for (let b = a + 1; b < 8; b++)
              for (let c = b + 1; c < 9; c++)
                if (v[a] + v[b] + v[c] === target) {
                  [a, b, c].forEach(cells);
                  break outer;
                }
        }
        check(won(), "sum sprint");
      }
      openGame(38);
      const shapes = [
        "0111011111111110111000100",
        "0101011111111110111000100",
        "0010001110111110010000100",
        "1111110001101011000111111",
      ];
      for (let pic of shapes) {
        for (let i = 0; i < 25; i++) {
          let j = 7 + Math.floor(i / 5) * 6 + (i % 5);
          if (matrix()[j].classList.contains("sun") !== (pic[i] === "1"))
            cells(j);
        }
        if (won()) break;
      }
      check(won(), "bad clues");
      openGame(42);
      for (let i = 0; i < 6 && !won(); i++) {
        [0, 1, 2].forEach(cells);
        stage.querySelector(".options button:last-child").click();
      }
      check(won(), "code guess limit");
      openGame(43);
      matrix().forEach((b) => b.click());
      check(won(), "letters");
      openGame(45);
      for (let j = 0; j < 3; j++) {
        const cells = matrix();
        cells
          .find(
            (b) =>
              cells.filter((c) => c.style.background === b.style.background)
                .length > 1,
          )
          .click();
      }
      check(won(), "shade shift");
      openGame(48);
      actions.lastChild.click();
      closeGame();
    });
    await p.clock.runFor(6000);
    for (let id = 21; id <= 28; id++) {
      await p.evaluate((i) => {
        openGame(i);
        actions.firstChild.click();
      }, id);
      await p.clock.runFor(400);
      if (id === 26)
        for (let j = 0; j < 5; j++) await p.keyboard.press("Space");
      else if (id === 21 || id === 25) await p.keyboard.press("Space");
      else await p.clock.runFor(7200);
      await p.evaluate(() => {
        actions.children[1].click();
        if (actions.firstChild.textContent !== "Start") throw Error("Restart");
        closeGame();
      });
    }
    assert.deepEqual(errors, []);
    console.log("Extended gameplay tests passed");
  } finally {
    await browser.close();
  }
})();
