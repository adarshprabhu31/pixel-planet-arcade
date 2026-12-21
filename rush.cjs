const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");

const arcade = pathToFileURL(join(__dirname, "index.html")).href;
const restart = '#actions [aria-label="Restart race"]';
const primary = "#actions .primary";

async function openRace(browser, mobile = false) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: "reduce",
  });
  const errors = [];
  p.setDefaultTimeout(3000);
  p.on("pageerror", (e) => errors.push(e.stack));
  await p.route("https://**", (r) => r.abort());
  // Install before navigation so the game and all of its callbacks use one clock.
  await p.clock.install();
  await p.clock.pauseAt(new Date(Date.now() + 2000));
  await p.goto(arcade + "#play/sunset-rush");

  const state = () => p.locator("#stage .rush-view").evaluate((el) => ({
    state: el.dataset.state,
    lane: Number(el.dataset.lane),
    lives: Number(el.dataset.lives),
    distance: Number(el.dataset.distance),
    nitro: Number(el.dataset.nitro),
    boost: el.dataset.boost,
  }));
  const ready = {
    state: "ready",
    lane: 0,
    lives: 3,
    distance: 0,
    nitro: 100,
    boost: "false",
  };
  const run = (ms) => p.clock.runFor(ms);
  const click = (selector) => p.locator(selector).evaluate((el) => el.click());
  assert.equal(await p.locator("#modalTitle").textContent(), "Sunset Rush");
  assert.deepEqual(
    await p.locator("#stage canvas").evaluate((canvas) => [canvas.width, canvas.height]),
    [480, 300],
  );
  await run(400);
  assert.deepEqual(await state(), ready);
  return { p, run, click, errors, state, ready };
}

async function keyboardRace(browser) {
  const { p, run, click, errors, state, ready } = await openRace(browser);
  // A direct game link switches the active ID before the old game cleans up.
  // Leave between score checkpoints and ensure only the race gets the points.
  await click(primary);
  await run(750);
  const racePoints = await p.locator(".rush-score b").evaluate((el) => Number(el.textContent));
  assert.ok(racePoints > 0);
  await p.evaluate(() => openGame(2));
  const saved = await p.evaluate(() => JSON.parse(localStorage.pixelPlanet).best);
  assert.equal(saved[2], undefined, "A race must not set a Memory Match record");
  assert.equal(saved[20], racePoints, "Save the final score when switching games");
  assert.equal(await p.locator(".rush-view, .rush-guide, .modal.racing").count(), 0);
  await p.evaluate(() => openGame(20));
  assert.deepEqual(await state(), ready);
  await click(primary);
  await run(300);
  assert.equal((await state()).state, "running");
  for (const [key, lane] of [["ArrowLeft", -1], ["a", -1], ["d", 0], ["ArrowRight", 1]]) {
    await p.keyboard.press(key);
    await run(240);
    assert.equal((await state()).lane, lane, key);
  }
  await p.keyboard.press("Space");
  await run(160);
  const boosted = await state();
  assert.equal(boosted.boost, "true");
  assert.ok(boosted.nitro >= 0 && boosted.nitro < 100);
  assert.ok(boosted.distance > 0);

  await p.keyboard.press("p");
  await run(60);
  const stopped = await state();
  assert.equal(stopped.state, "paused");
  await run(1500);
  assert.deepEqual(await state(), stopped, "Pause freezes distance and nitro");
  await click(primary);
  await run(350);
  assert.ok((await state()).distance > stopped.distance);
  await click(restart);
  assert.deepEqual(await state(), ready);

  // Idle traffic should cost three lives and produce one result dialog.
  await click(primary);
  let lives = 3;
  for (let ms = 0; ms < 60000; ms += 500) {
    await run(500);
    const next = await state();
    assert.ok(next.lives <= lives && lives - next.lives <= 1);
    lives = next.lives;
    if (next.state === "finished") break;
  }
  assert.equal((await state()).state, "finished");
  assert.equal(lives, 0);
  await run(900);
  assert.equal(await p.locator('#finale[open][data-kind="loss"]').count(), 1);
  const best = await p.evaluate(() => JSON.parse(localStorage.pixelPlanet).best[20]);
  assert.ok(best > 0);
  await click("#again");
  await run(300);
  assert.equal((await state()).state, "running");
  assert.equal((await state()).lives, 3);
  assert.ok(!(await p.locator("#finale").isVisible()));

  // Retain the previous view to catch stale animation callbacks after leaving.
  const oldView = await p.locator("#stage .rush-view").elementHandle();
  await click("#close");
  const lastDistance = await oldView.evaluate((el) => el.dataset.distance);
  assert.equal(await p.locator(".overlay.open").count(), 0);
  await click('[data-game="2"]');
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("p");
  await run(2000);
  assert.equal(await p.locator("#modalTitle").textContent(), "Memory Match");
  assert.equal(await p.locator(".rush-view, #finale[open]").count(), 0);
  assert.equal(await oldView.evaluate((el) => el.dataset.distance), lastDistance);
  assert.deepEqual(errors, []);
  await p.close();
}

async function touchRace(browser) {
  const { p, run, errors, state, ready } = await openRace(browser, true);
  async function tap(selector, fraction = 0.5) {
    const box = await p.locator(selector).boundingBox();
    assert.ok(box, selector + " should be visible");
    const x = box.x + box.width * fraction;
    const y = box.y + box.height / 2;
    assert.ok(x > 0 && x < 375 && y > 0 && y < 812, selector + " should fit on a phone");
    await p.touchscreen.tap(x, y);
    await run(250);
  }
  await tap(primary);
  await tap("#stage canvas", 0.18);
  assert.equal((await state()).lane, -1);
  await tap("#stage canvas", 0.82);
  assert.equal((await state()).lane, 0);
  await tap("#rushNitro");
  assert.equal((await state()).boost, "true");
  await tap(primary);
  assert.equal((await state()).state, "paused");
  await tap(restart);
  assert.deepEqual(await state(), ready);
  await tap("#close");
  assert.equal(await p.locator(".overlay.open").count(), 0);
  assert.deepEqual(errors, []);
  await p.close();
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await keyboardRace(browser);
    await touchRace(browser);
    console.log("Sunset Rush keyboard, touch, collisions, replay and cleanup passed");
  } finally {
    await browser.close();
  }
})();
