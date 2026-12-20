const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 1,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      console.log(e.stack);
      errors.push(e.message);
    });
    await p.route("https://**", (r) => r.abort());
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    p.setDefaultTimeout(2500);
    const tap = async (s, n = 0) => p.locator(s).nth(n).tap();
    const text = (s) => p.locator(s).textContent();
    const cell = (n) => tap(".matrix button", n);
    const open = (id) => p.evaluate((i) => openGame(i), id);
    const action = () => tap("#actions .primary");
    const client = await p.context().newCDPSession(p);
    async function drag(selector, dx, dy) {
      const r = await p.locator(selector).boundingBox();
      for (let j = 0; j <= 6; j++) {
        const touchPoints =
          j === 6
            ? []
            : [
                {
                  x: r.x + r.width / 2 + (dx * j) / 5,
                  y: r.y + r.height / 2 + (dy * j) / 5,
                },
              ];
        await p.waitForTimeout(55);
        await client.send("Input.dispatchTouchEvent", {
          type: j === 0 ? "touchStart" : j === 6 ? "touchEnd" : "touchMove",
          touchPoints,
        });
      }
    }
    assert.equal(await p.locator(".launch").count(), 50);
    for (let i = 0; i < 50; i++) {
      await tap('[data-game="' + i + '"]');
      assert.equal(await p.evaluate(() => current), i);
      const before = await p.evaluate(
        () => stage.scrollWidth - stage.clientWidth,
      );
      assert.ok(before <= 1, "Width " + i);
      if (i === 0 || i === 1) await drag("#stage", 75, 0);
      else if ([12, 13, 18, 22, 27].includes(i)) {
        await drag(".canvas", 45, 20);
        assert.equal(await text(".primary"), "Pause");
      } else if ([14, 20, 21, 23, 24, 25, 26, 28].includes(i)) {
        await tap(".canvas");
        assert.equal(await text(".primary"), "Pause");
      } else if ([8, 15, 19].includes(i)) {
        if (i === 19) await action();
        if (i === 15) {
          await tap(".keypad button");
          await tap("[aria-label=Submit]");
          assert.ok(await text("#result"));
        } else if (i === 19) {
          for (let c of await text("#w"))
            await tap('.keypad [aria-label="' + c + '"]');
          await tap(".keypad [aria-label=Submit]");
          assert.match(await text("#scoreline"), /WORDS 1/);
        } else {
          await tap(".keypad button");
          assert.equal(await p.locator("#ans").inputValue(), "Q");
        }
      } else if ([2, 6, 10, 11].includes(i)) await tap(".tile");
      else if ([3, 4, 9, 16, 17].includes(i)) await action();
      else if (i === 5) await tap("#react");
      else if (i === 7) await tap(".choice");
      else if (i === 33) await drag(".matrix", 70, 0);
      else if (i === 35) {
        for (let n of [1, 7, 9, 15]) await cell(n);
        assert.match(await text("#scoreline"), /P2/);
      } else if (i === 36) {
        for (let j of [1, 9, 17, 18, 26, 34]) await cell(j);
        assert.match(await text("#result"), /safe/);
      } else if (i === 46) {
        for (let j = 1; j <= 16; j++)
          await p
            .locator(".matrix")
            .getByText(String(j), { exact: true })
            .tap();
        assert.match(await text("#result"), /All 16/);
      } else if (i === 48) await tap("#actions button", 1);
      else if (i === 49) {
        async function tower(n, a, b, c) {
          if (!n) return;
          await tower(n - 1, a, c, b);
          await cell(a);
          await cell(b);
          await tower(n - 1, c, b, a);
        }
        await tower(4, 0, 2, 1);
        assert.match(await text("#result"), /15 moves/);
      } else if (i >= 39 && i <= 41) await tap(".options button");
      else await cell(i === 38 ? 7 : 0);
      await p.waitForTimeout(200);
      if(await p.locator("#finale").isVisible())await tap("#toLobby");else await tap("#close");
      assert.equal(await p.locator(".overlay.open").count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log("50 mobile launches and touch interactions passed");
  } finally {
    await browser.close();
  }
})();
