// Pan separate pixel-art layers as the coast bends. Day and dusk are painted
// once per course so that the hundreds of skyline windows cost no draw calls.
function makeRushScenery() {
  const horizon = 126, sunX = 268, margin = 40, width = 480 + 2 * margin;
  let seed;
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function paint(height, fn) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const g = canvas.getContext("2d");
    g.translate(margin, 0);
    const box = (x, y, w, h, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const gradient = (top, bottom, colors) => {
      const fill = g.createLinearGradient(0, top, 0, bottom);
      colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
      return fill;
    };
    fn(g, box, gradient);
    return canvas;
  }

  function sky(dusk) {
    return paint(horizon, (g, box, gradient) => {
      seed = 79;
      box(-margin, 0, width, horizon, gradient(0, horizon, dusk
        ? ["#0d1239", "#272064", "#542692", "#953896", "#ef568c", "#ff9066"]
        : ["#171448", "#532377", "#bf417f", "#ff765c", "#ffc664", "#fff098"]));
      for (let i = 0; i < 100; i++) {
        const x = random(width) - margin, y = random(70);
        if (dusk || (y < 42 && i % 2)) box(x, y, 1, 1, i % 3 ? "#ffe8fa77" : "#fff9e6cc");
      }
      // Long cirrus streaks with light catching their stepped lower edges.
      for (const [x, y, length, h] of [
        [-12, 42, 58, 8], [63, 54, 42, 6], [152, 59, 36, 4],
        [212, 49, 22, 2], [367, 39, 49, 5], [461, 48, 66, 8],
        [136, 70, 60, 3], [330, 68, 32, 3], [393, 61, 48, 4]
      ]) {
        for (let i = 0; i < length; i += 2) {
          const f = i / length;
          const rise = Math.round(Math.sin(Math.PI * f)
            * h * (0.77 + Math.sin(f * 16 + y) * 0.19 + random(4) / 10));
          box(x + i - length / 2, y - rise, 2, rise, dusk ? "#9d67dd55" : "#ffb19a55");
        }
        box(x - length * .66, y, length, 1, dusk ? "#fa839679" : "#ffbd8b94");
        box(x, y + 3, Math.ceil(length * .72), 1, dusk ? "#fda4e152" : "#ffd19069");
      }
    });
  }

  function sun(dusk) {
    return paint(210, (g, box, gradient) => {
      const glow = g.createRadialGradient(sunX, 105, 24, sunX, 105, 103);
      glow.addColorStop(0, dusk ? "#ff6579aa" : "#ffe278c9");
      glow.addColorStop(.5, dusk ? "#ff477944" : "#ff9a4259");
      glow.addColorStop(1, "#ff624000");
      box(sunX - 105, 0, 210, 210, glow);
      const fill = gradient(65, 145, dusk
        ? ["#fff8bf", "#ffbf67", "#ff645b"]
        : ["#ffffdc", "#fff3a5", "#ffc75f"]);
      for (let y = -40; y < 40; y++) {
        if (y >= -6 && (y + 6) % 7 < Math.min(4, 1 + Math.floor((y + 6) / 11))) continue;
        const radius = Math.round(Math.sqrt(1600 - (y + .5) ** 2));
        box(sunX - radius, 105 + y, radius * 2, 1, fill);
      }
    });
  }

  function mountains(dusk) {
    return paint(horizon, (g, box, gradient) => {
      seed = 555;
      // Each profile uses a two-pixel staircase and a separate sunlit face.
      function ridge(points, colors, rim) {
        const fill = gradient(62, horizon, colors);
        for (let i = 1; i < points.length; i++) {
          const [a, y1] = points[i - 1], [b, y2] = points[i];
          for (let x = a; x < b; x += 2) {
            const y = Math.round(y1 + (x - a) / (b - a) * (y2 - y1)
              + Math.sin(x * .47) * 1.2 + Math.sin(x * .18) * 2 + random(2));
            box(x, y, 2, horizon - y, fill);
            if ((sunX - x) * (y2 - y1) > 0) {
              const edge = Math.min(x - a, b - x);
              box(x, y, 2, 1 + Math.round(edge * .46) + random(3), rim);
            }
          }
        }
      }
      ridge([[-40,76],[6,83],[40,62],[58,71],[72,68],[114,90],[152,81],
        [178,89],[190,84],[220,101],[254,112],[290,107],[320,92],[334,94],
        [362,72],[388,85],[406,74],[422,80],[454,62],[478,70],[520,65]],
        dusk ? ["#67309a", "#c65399"] : ["#a63774","#ff8561"],
        dusk ? "#ff718c5e" : "#ffbc776e");
      ridge([[-40,70],[0,75],[22,84],[46,79],[88,95],[104,87],[128,98],
        [168,94],[204,108],[226,110],[246,118],[274,121],[316,110],[336,97],
        [350,103],[392,90],[442,92],[490,72],[520,80]],
        dusk ? ["#2d2173", "#713681"] : ["#742a77","#d55070"],
        dusk ? "#bb569658" : "#ff996658");
      for (let x = -margin; x < width - margin; x += 3) {
        const h = 2 + random(8) + Math.round(8 * Math.abs(Math.cos(x * .021)));
        box(x, horizon - h, 3, h, dusk ? "#582c77" : "#a73766");
      }
    });
  }

  function coast(dusk) {
    return paint(300, (g, box, gradient) => {
      seed = 4257;
      const base = dusk ? "#1a174c" : "#371a57";
      const shine = dusk ? "#3a3d8b" : "#6c2c73";
      const windows = dusk ? ["#48d4ff", "#ff78c5", "#fff9b6"] : ["#ff905c", "#ff6189", "#ffcb74"];
      function tower(x, h, w, style) {
        const y = horizon - h;
        const lit = windows[random(3)];
        const side = x < sunX ? x + w - 3 : x;
        box(x, y, w, h, base);
        box(side, y, 3, h, shine);
        if (style === 1) {
          box(x + 2, y - 4, w - 4, 4, base);
          box(x + w / 2, y - 13, 1, 9, base);
          box(x + w / 2, y - 13, 1, 1, "#ff614b");
        }
        if (style === 2) {
          box(x + 1, y - 3, w - 2, 3, base);
          box(x + 2, y - 6, w - 4, 3, base);
          box(side + 1, y, 1, h - 6, lit);
        }
        for (let r = 3; r < h - 1; r += 4) {
          if (style === 3) box(x + 1, y + r, w - 2, 1, random(3) ? shine : lit);
          else for (let i = 1; i < w - 2; i += 3) {
            const chance = random(9);
            if (chance < 5) box(x + i, y + r, 1, 2, chance < 2 ? lit : shine);
          }
        }
      }
      for (let x = -margin; x < width - margin;) {
        const h = 4 + Math.floor(Math.min(1, Math.abs(x - sunX) / 100) * random(20));
        const w = 4 + random(7);
        tower(x, h, w, h > 16 ? random(4) : 0);
        x += w + random(3);
      }
      for (const args of [[12,27,10,2],[49,30,9,1],[78,27,14,3],[93,41,12,2],
        [112,53,9,1],[123,38,11,3],[141,22,10,0],[174,29,7,2],
        [335,20,10,3],[367,35,13,2],[383,26,10,0],[403,44,10,1],[426,32,14,3],
        [442,38,8,2],[470,25,8,0]]) tower(...args);
      box(-margin, horizon - 3, width, 3, "#23113d");
      for (let i = 0; i < 97; i++)
        box(random(width) - margin, horizon - 2, random(3) + 1, 1, windows[i % 3]);

      box(-margin, horizon, width, 300 - horizon, gradient(horizon, 252, dusk
        ? ["#673ca2", "#292c72", "#191840", "#131433"]
        : ["#db557a", "#783782", "#482462", "#211742"]));
      // Fragmented reflection of the buildings and their neon signs.
      g.globalAlpha = .54;
      for (let i = 0; i < 44; i++) {
        const shift = random(8) - 4;
        g.drawImage(g.canvas, 0, horizon - 1 - i, width, 1, -margin + shift, horizon + i, width, 1);
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 550; i++) {
        const x = random(width) - margin;
        const y = Math.round(169 * random(100) ** 2 / 10000);
        box(x, horizon + y, random(13) + 2, 1, i % 2 ? "#ff9eba47" : "#1e124350");
      }
    });
  }

  const layers = [sky, sun, mountains, coast].map(make => [make(false), make(true)]);
  const glints = Array.from({ length: 85 }, () => [random(52), random(22) - 11]);
  return function drawScenery(ctx, distance = 0, bend = 0, phase = 0) {
    const dusk = Math.min(1, Math.max(0, phase));
    const pan = Math.max(-1, Math.min(1, bend));
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    function layer(index, shift, y = 0) {
      const x = -margin - Math.round(pan * shift);
      ctx.drawImage(layers[index][0], x, y);
      if (dusk > 0) {
        ctx.globalAlpha = dusk;
        ctx.drawImage(layers[index][1], x, y);
        ctx.globalAlpha = 1;
      }
    }
    layer(0, 4);
    layer(1, 4, -29 + Math.round(dusk * 14));
    layer(2, 14);
    layer(3, 30);
    // The solar reflection shares the sun's parallax, not the nearer shore's.
    ctx.fillStyle = `rgba(255,${Math.round(208 - dusk * 64)},${Math.round(120 + dusk * 54)},.72)`;
    for (let i = 0; i < glints.length; i++) {
      const [size, offset] = glints[i];
      const length = size + 14 + Math.round(i * .4 + 9 * Math.sin(i * 27 + distance * .05));
      ctx.fillRect(Math.round(sunX - pan * 4 - length / 2 + offset), horizon + i * 2, length, 1);
    }
    ctx.fillStyle = dusk > .6 ? "#ffbcda77" : "#ffd2979c";
    for (let i = 1; i < 38; i++) {
      const t = ((i * 19 + distance * .16) % 83) / 83;
      const x = (i * 137 % 480) - Math.round(pan * 30);
      ctx.fillRect(x + Math.round(Math.sin(i + distance * .04) * 6),
        horizon + 2 + Math.floor(t * t * 110), 2 + Math.floor(t * 11), 1);
    }
    ctx.restore();
  };
}
