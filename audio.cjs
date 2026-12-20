const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("https://**", (r) => r.abort());
    await p.addInitScript(() => {
      // Monitor the final mix without affecting the browser's output device.
      const connect = DynamicsCompressorNode.prototype.connect;
      DynamicsCompressorNode.prototype.connect = function (node) {
        window.meter = this.context.createAnalyser();
        meter.fftSize = 4096;
        meter.smoothingTimeConstant = 0;
        connect.call(this, meter);
        return connect.call(this, node);
      };
      window.level = () => {
        if (!window.meter) return 0;
        const data = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(data);
        return data.reduce((n, x) => Math.max(n, Math.abs(x)), 0);
      };
    });
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    const tap = (s) => p.locator(s).tap();
    const loud = () => p.waitForFunction(() => level() > 0.002);
    const silent = async () => {
      await p.waitForTimeout(280);
      assert.ok(await p.evaluate(() => level() < 0.0001));
    };
    await silent();
    await tap('[data-game="0"]');
    await loud();
    await p.waitForTimeout(950);
    await loud();
    await tap(".modal-head .soundSwitch");
    await silent();
    assert.equal(await p.locator(".soundSwitch[aria-pressed=true]").count(), 3);
    await p.reload();
    await tap('[data-game="0"]');
    await silent();
    await tap(".modal-head .soundSwitch");
    await loud();
    await tap("#actions .primary");
    await tap("#actions .primary");
    await silent();
    await tap("#actions .primary");
    await loud();
    await tap("#close");
    await silent();
    const peaks = {};
    for (let kind of ["win", "loss", "time", "draw"]) {
      await p.evaluate((k) => {
        openGame(6);
        roundOver("Sound check", k);
      }, kind);
      await loud();
      await p.waitForTimeout(100);
      peaks[kind] = await p.evaluate(() => {
        const bins = new Float32Array(meter.frequencyBinCount);
        meter.getFloatFrequencyData(bins);
        return Math.round(
          (bins.indexOf(Math.max(...bins)) * meter.context.sampleRate) /
            meter.fftSize,
        );
      });
      await tap("#finale .soundSwitch");
      await silent();
      await tap("#toLobby");
      await tap(".bar .soundSwitch");
    }
    assert.notEqual(peaks.win, peaks.loss);
    console.log("Result peak frequencies in Hz", peaks);
    await p.evaluate(() => {
      for (let i = 0; i < 50; i++) {
        openGame(i);
        closeGame();
      }
    });
    await silent();
    assert.deepEqual(errors, []);
    console.log("Audio checks passed");
  } finally {
    await browser.close();
  }
})();
