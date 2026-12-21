// Original, eight-bar arrangements. Each column is one eighth note.
// The audio clock schedules the next few notes independently of game frames.
const arcadeAudio = (() => {
  const tracks = [
    // Night drive
    {
      bpm: 116,
      key: 45,
      chords: [0, -4, -2, -5, 0, -4, 3, -2],
      minor: [0, 4],
      melody: [
        12,
        null,
        19,
        21,
        null,
        19,
        15,
        null,
        19,
        15,
        null,
        12,
        14,
        null,
        19,
        null,
        19,
        null,
        22,
        24,
        22,
        null,
        19,
        15,
        12,
        null,
        14,
        15,
        null,
        19,
        14,
        null,
      ],
    },
    // Glass garden
    {
      bpm: 82,
      key: 48,
      chords: [0, 5, 9, 7, 4, 5, 2, 7],
      minor: [2, 4, 6],
      melody: [
        16,
        null,
        null,
        19,
        24,
        null,
        23,
        null,
        21,
        null,
        19,
        null,
        null,
        16,
        null,
        null,
        12,
        null,
        16,
        19,
        null,
        21,
        null,
        24,
        23,
        null,
        null,
        19,
        14,
        null,
        null,
        null,
      ],
    },
    // Satellites
    {
      bpm: 98,
      key: 43,
      chords: [0, 3, -2, 5, 0, 7, 3, 5],
      minor: [0, 4, 5],
      melody: [
        19,
        null,
        22,
        null,
        24,
        22,
        null,
        19,
        15,
        17,
        null,
        19,
        null,
        null,
        12,
        null,
        14,
        null,
        17,
        22,
        null,
        19,
        null,
        null,
        17,
        null,
        19,
        17,
        14,
        null,
        12,
        null,
      ],
    },
    // Boardwalk
    {
      bpm: 109,
      key: 46,
      chords: [0, 7, 9, 5, 0, 4, 5, 7],
      minor: [2, 5],
      melody: [
        12,
        null,
        16,
        null,
        19,
        21,
        19,
        null,
        14,
        null,
        null,
        16,
        14,
        null,
        11,
        null,
        12,
        16,
        null,
        21,
        19,
        null,
        16,
        null,
        17,
        null,
        16,
        14,
        null,
        12,
        14,
        null,
      ],
    },
    // Afterglow
    {
      bpm: 90,
      key: 50,
      chords: [0, -5, -3, -2, 0, 3, -5, -2],
      minor: [0, 3, 4, 7],
      melody: [
        12,
        null,
        null,
        15,
        19,
        null,
        17,
        null,
        15,
        null,
        12,
        null,
        10,
        null,
        null,
        null,
        12,
        null,
        15,
        17,
        null,
        19,
        22,
        null,
        19,
        null,
        null,
        17,
        15,
        null,
        14,
        null,
      ],
    },
  ];
  // Arrangement by permanent catalog ID, with a per-game key and tempo variation.
  const sets = [
    0, 1, 4, 3, 3, 2, 1, 3, 4, 3, 1, 4, 0, 0, 3, 1, 3, 2, 2, 0, 0, 2, 4, 0, 3,
    2, 1, 0, 2, 4, 1, 3, 1, 4, 2, 1, 4, 2, 1, 3, 3, 2, 4, 1, 4, 3, 0, 1, 3, 4,
  ];
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  let ctx,
    master,
    noise,
    channel,
    music,
    echo,
    clock,
    game = null,
    beat = 0,
    next = 0;
  let paused = false,
    ended = false,
    muted = false;
  try {
    muted = localStorage.getItem("pixelPlanet.muted") === "1";
  } catch {}
  const speaker = '<path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor"/>';
  const switches = [];
  function refresh() {
    for (const button of switches) {
      button.title = muted ? "Unmute sound" : "Mute sound";
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(muted));
      button.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        speaker +
        (muted
          ? '<path d="m16 9 6 6m0-6-6 6"/>'
          : '<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>') +
        "</svg>";
    }
  }
  function mount(parent, before) {
    const button = document.createElement("button");
    button.className = "soundSwitch";
    button.type = "button";
    button.addEventListener("keydown", (e) => {
      if (e.code === "Space") e.stopPropagation();
    });
    button.onclick = () => {
      muted = !muted;
      try {
        localStorage.setItem("pixelPlanet.muted", muted ? "1" : "0");
      } catch {}
      refresh();
      if (muted) quiet();
      else {
        sync();
        effect("ready");
      }
    };
    parent.insertBefore(button, before);
    switches.push(button);
    refresh();
  }
  function init() {
    if (ctx) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = 0.72;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.ratio.value = 5;
      master.connect(limiter).connect(ctx.destination);
      noise = ctx.createBuffer(
        1,
        Math.ceil(ctx.sampleRate * 0.2),
        ctx.sampleRate,
      );
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
      return true;
    } catch {
      ctx = null;
      return false;
    }
  }
  function bus() {
    if (!channel) {
      channel = ctx.createGain();
      channel.connect(master);
    }
    return channel;
  }
  function fade(node) {
    if (!node) return;
    const t = ctx.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(0, t, 0.006);
    setTimeout(() => node.disconnect(), 55);
  }
  function quiet() {
    clearInterval(clock);
    clock = null;
    fade(channel);
    channel = music = echo = null;
  }
  function tone(out, f, t, d, level, type = "sine", end = 0, attack = 0.008) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, t + d * 0.85);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + d + 0.01);
  }
  function air(out, t, level, cutoff, d = 0.09) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = noise;
    filter.type = "highpass";
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(filter).connect(gain).connect(out);
    src.start(t);
    src.stop(t + d);
  }
  function schedule() {
    if (!music || ctx.state !== "running") return;
    const song = tracks[sets[game]],
      step = 30 / (song.bpm + (game % 7) - 3);
    const root = song.key + [0, 2, -2, 3, -1][game % 5];
    if (next < ctx.currentTime) next = ctx.currentTime + 0.015;
    while (next < ctx.currentTime + 0.16) {
      const bar = Math.floor(beat / 8) % 8,
        k = beat % 8,
        t = next + (k % 2 ? step * 0.055 : 0);
      const chord = root + song.chords[bar],
        third = song.minor.includes(bar) ? 3 : 4;
      if (k === 0) {
        for (const n of [0, third, 7])
          tone(music, hz(chord + n + 12), t, step * 8, 0.024, "sine", 0, 0.16);
      }
      if (k === 0 || k === 4 || (k === 7 && bar % 2)) {
        tone(
          music,
          hz(chord + (k === 7 ? 7 : 0)),
          t,
          step * 2.4,
          0.105,
          "triangle",
        );
      }
      if (k === 0 || (k === 4 && song.bpm > 95))
        tone(music, 125, t, 0.22, 0.112, "sine", 42, 0.003);
      if (k === 4) air(music, t, 0.028, 1550, 0.14);
      if (k % 2 === 1)
        air(music, t, k === 7 ? 0.024 : 0.014, 6200, k === 7 ? 0.105 : 0.052);
      const note = song.melody[beat % 32];
      if (note !== null && ![3, 17].includes(game)) {
        const f = hz(root + note + (bar >= 4 && k === 0 ? 12 : 0));
        tone(music, f, t, step * 2, 0.054, "triangle");
        tone(music, f * 2.002, t, 0.17, 0.011);
        tone(echo, f, t, step * 1.8, 0.015);
      }
      beat = (beat + 1) % 64;
      next += step;
    }
  }
  function sync() {
    if (muted || paused || document.hidden || !init()) return;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (ended || game === null || clock) return;
    music = ctx.createGain();
    music.gain.value = 0.65;
    music.connect(bus());
    echo = ctx.createDelay(1);
    echo.delayTime.value = 45 / tracks[sets[game]].bpm;
    echo.connect(music);
    next = ctx.currentTime + 0.04;
    schedule();
    clock = setInterval(schedule, 60);
  }
  function effect(name, index = 0) {
    if (muted || document.hidden || paused || ended || !ctx) return;
    const t = ctx.currentTime + 0.005,
      out = bus();
    const blip = (f, end, d = 0.12, g = 0.11) =>
      tone(out, f, t, d, g, "sine", end, 0.003);
    const notes = (ns, spacing = 0.065) =>
      ns.forEach((n, i) =>
        tone(out, hz(n), t + i * spacing, 0.25, 0.115, "triangle"),
      );
    switch (name) {
      case "rushStart":
        tone(out,68,t,.74,.12,"triangle",210,.07);
        tone(out,110,t+.14,.56,.07,"triangle",285,.12);
        break;
      case "rushBoost":
        air(out,t,.08,940,.2);
        tone(out,115,t,.56,.13,"triangle",600,.03);
        notes([67,74,79,86],.066);
        break;
      case "rushPass":
        air(out,t,.043,650,.18);
        blip(214,82,.2,.08);
        break;
      case "rushHit":
        air(out,t,.17,330,.19);
        tone(out,110,t,.42,.26,"triangle",29);
        break;
      case "ready":
        notes([67, 74, 79]);
        break;
      case "collect":
        notes([76, 83]);
        break;
      case "correct":
        notes([69, 73, 76]);
        break;
      case "miss":
        blip(260, 110, 0.19);
        break;
      case "jump":
        blip(310, 880, 0.2);
        break;
      case "pop":
        blip(510 + index * 30, 1250, 0.11, 0.14);
        break;
      case "paddle":
        blip(index ? 480 : 350, 200, 0.09);
        break;
      case "brick":
        notes([72 + index, 79 + index], 0.045);
        break;
      case "switch":
        blip(245, 520, 0.085);
        break;
      case "wind":
        air(out, t, 0.06, 1100, 0.18);
        blip(190, 95, 0.16, 0.06);
        break;
      case "pad":
        tone(
          out,
          hz([60, 64, 67, 72, 74, 76, 79, 81, 84][index]),
          t,
          0.36,
          0.16,
          "triangle",
        );
        break;
      case "drop":
        blip(330, 105, 0.15, 0.13);
        air(out, t, 0.07, 500, 0.07);
        break;
      case "dice":
        for (let i = 0; i < 5; i++) air(out, t + i * 0.037, 0.075, 1500, 0.043);
        break;
      case "go":
        notes([84, 91], 0.045);
        break;
      case "tile":
        tone(
          out,
          hz(60 + [0, 4, 7, 9, 12][index % 5]),
          t,
          0.13,
          0.09,
          "triangle",
        );
        break;
      default:
        blip(650, 360, 0.065, 0.061);
    }
  }
  function finish(kind) {
    if (ended) return;
    ended = true;
    quiet();
    if (muted || document.hidden || !ctx) return;
    const out = bus(),
      t = ctx.currentTime + 0.025;
    const tunes = {
      win: [[60, 64, 67, 72, 76, 79, 84], 0.095, [48, 55, 64, 72]],
      loss: [[67, 63, 60, 55, 48], 0.145, [36, 48, 51]],
      draw: [[60, 67, 64, 67], 0.13, [48, 55, 62]],
      time: [[76, 72, 79, 76], 0.105, [48, 60, 67]],
    };
    const [melody, gap, chord] = tunes[kind];
    melody.forEach((n, i) => {
      const time = t + i * gap,
        last = i === melody.length - 1;
      tone(
        out,
        hz(n),
        time,
        last ? 0.84 : 0.29,
        0.17,
        "triangle",
        kind === "loss" ? hz(n - 2) : 0,
      );
      if (kind === "win") tone(out, hz(n + 12), time, 0.23, 0.044);
      if (last)
        for (const key of chord)
          tone(out, hz(key), time, 1.1, 0.066, "sine", 0, 0.035);
    });
    if (kind === "loss") {
      tone(out, 155, t, 0.58, 0.17, "sine", 45);
      air(out, t, 0.1, 670, 0.19);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) quiet();
    else if (game !== null && !ended) sync();
  });
  window.addEventListener("pagehide", quiet);
  window.addEventListener("pageshow", () => {
    if (game !== null && !ended) sync();
  });
  // Mobile Safari may suspend the context after an interruption.
  function unlock() {
    if (ctx && ctx.state !== "running" && game !== null && !muted && !paused)
      ctx.resume().catch(() => {});
  }
  window.addEventListener("touchend", unlock, { passive: true });
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock);
  document.addEventListener(
    "click",
    (e) => {
      if (game === null) return;
      const b = e.target.closest("button");
      if (!b || b.matches(".soundSwitch,#close,.dir")) return;
      if (ended && (b.closest("#actions") || b.id === "react")) resetRound();
      if (b.closest("#actions")) effect("tap");
      if (!b.closest("#stage") || [3, 17, 29, 31, 33, 40, 48].includes(game))
        return;
      if ([10, 34, 35, 36, 37, 49].includes(game)) effect("drop");
      else
        effect(
          "tile",
          Math.max(
            0,
            Array.prototype.indexOf.call(b.parentElement.children, b),
          ),
        );
    },
    true,
  );
  function resetRound() {
    if (ended) {
      quiet();
      ended = false;
      beat = 0;
      sync();
    }
  }
  return {
    mount,
    effect,
    finish,
    open(id) {
      game = id;
      paused = ended = false;
      beat = 0;
      sync();
      effect("ready");
    },
    close() {
      game = null;
      quiet();
    },
    pause() {
      paused = true;
      quiet();
    },
    resume() {
      if (paused) {
        paused = false;
        sync();
      }
    },
    reset: resetRound,
  };
})();
