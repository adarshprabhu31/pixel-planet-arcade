const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e.stack);
      errors.push(e.message);
    });
    await p.route("https://**", (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    await p.clock.install();
    await p.clock.pauseAt(new Date(Date.now() + 2000));
    p.setDefaultTimeout(2000);
    const open = (id) => p.evaluate((i) => openGame(i), id);
    const click = (s) =>
      p.evaluate((sel) => document.querySelector(sel).click(), s);
    const text = (s) => p.locator(s).textContent();
    const run = (t) => p.clock.runFor(t);
    const start = () => click(".actions .primary");
    for (const width of [1280, 375, 320]) {
      await p.setViewportSize({ width, height: width === 320 ? 640 : 800 });
      for (let i = 0; i < 50; i++) {
        await open(i);
        const sizes = await p.evaluate(() => [
          stage.scrollWidth - stage.clientWidth,
          $(".modal").scrollHeight - $(".modal").clientHeight,
          stage.childElementCount,
          document.body.scrollWidth - innerWidth,
        ]);
        if (sizes[0] > 1 || sizes[1] > 1 || !sizes[2] || sizes[3] > 1)
          assert.fail(
            "Layout issue at width " + width + ", game " + i + " — " + sizes,
          );
        await click("#close");
      }
    }
    await p.setViewportSize({ width: 1280, height: 800 });

    await click(".heart");
    await p.reload();
    assert.equal(await p.locator(".saved").count(), 1);
    await click(".slides button:last-child");
    assert.equal(await text("h1"), "Neon Snake");
    await click("#play");
    await start();
    await run(1300);
    assert.match(await text("#scoreline"), /APPLES 1/);
    assert.equal(await text(".primary"), "Pause");
    for (let key of ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"]) {
      await p.keyboard.press(key);
      await run(2350);
      assert.equal(await text(".primary"), "Pause");
    }
    await start();
    assert.equal(await text(".primary"), "Resume");
    await open(0);
    await start();
    await run(660);
    for (let d of ["ArrowUp", "ArrowLeft", "ArrowDown"]) {
      await p.keyboard.press(d);
      await run(152);
    }
    assert.match(await text("#result"), /tail/);
    await open(1);
    await p.keyboard.press("ArrowDown");
    await open(2);
    await click(".tile");
    await click(".tile:not(:disabled)");
    await run(800);
    for (let i of [3, 17]) {
      await open(i);
      await start();
      await run(400);
      const n = await p.evaluate(() =>
        [...stage.querySelectorAll(".tile")].findIndex((b) =>
          b.classList.contains("lit"),
        ),
      );
      assert.ok(n >= 0);
      await run(500);
      await click(".tile:nth-child(" + (n + 1) + ")");
      assert.match(await text("#scoreline"), /ROUNDS 1/);
      await start();
      await start();
      await run(200);
      await click("#close");
      await run(1400);
    }
    await open(4);
    await start();
    await click(".up");
    assert.match(await text("#scoreline"), /SCORE 1/);
    await open(5);
    await click("#react");
    await run(3500);
    await click("#react");
    assert.match(await text("#result"), /ms/);
    await open(6);
    await click(".tile");
    assert.equal((await text("#stage")).length, 2);
    await open(7);
    await click(".choice");
    assert.match(await text("#scoreline"), /YOU/);
    await open(8);
    await click("#actions button:last-child");
    await run(1700);
    await open(9);
    await start();
    await click(".choice");
    await run(31000);
    await start();
    await open(10);
    for (let col of [0, 1, 0, 1, 0, 1, 0])
      await click('[data-i="' + col + '"]');
    assert.match(await text("#result"), /Red connects/);
    await open(11);
    await click("#actions button");
    await click(".tile");
    assert.match(await text("#scoreline"), /FLAGS 1/);
    for (let i of [12, 13, 14, 18, 20]) {
      await open(i);
      await start();
      await run(260);
      await start();
      assert.equal(await text("#result"), "Paused");
    }
    await open(15);
    await p.fill("#guess", "3.5");
    await start();
    assert.match(await text("#result"), /Pick/);
    await open(16);
    await start();
    await click("#actions button");
    await run(21000);
    await start();
    await open(19);
    await start();
    await p.fill("#type", await text("#w"));
    await p.keyboard.press("Enter");
    assert.match(await text("#scoreline"), /WORDS 1/);
    await run(31000);
    await start();
    assert.ok(await text("#w"));
    assert.deepEqual(errors, []);
    console.log("Gameplay checks passed");
  } finally {
    await browser.close();
  }
})();
