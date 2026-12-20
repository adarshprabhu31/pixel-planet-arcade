const finale = document.createElement("dialog");
finale.id = "finale";
finale.setAttribute("aria-labelledby", "finishTitle");
finale.setAttribute("aria-describedby", "finishDetail");
finale.innerHTML = `
  <div class="finishCard">
    <div class="skyBurst" aria-hidden="true"></div>
    <div class="sprinkles" aria-hidden="true"></div>
    <button id="review" aria-label="View the game board" title="View board">×</button>
    <div id="finishGame"></div>
    <svg viewBox="0 0 240 136" aria-hidden="true" id="award"></svg>
    <h2 id="finishTitle"></h2>
    <p id="finishDetail"></p>
    <div id="finishStats"></div>
    <div id="finishButtons">
      <button id="again" autofocus><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2 8M3 3v7h7"/></svg><span>Play again</span></button>
      <button id="toLobby">Lobby</button>
    </div>
  </div>`;
document.body.append(finale);
arcadeAudio.mount($(".bar"), $("#random"));
arcadeAudio.mount($(".modal-head"), $("#close"));
arcadeAudio.mount($(".finishCard"), $("#review"));
const trophies = {
  win: `<g stroke="#361e3d" stroke-width="4" stroke-linejoin="round">
 <path d="M89 39H51l12 14h-6l13 12h-5l18 13h16m52-39h38l-12 14h6l-13 12h5l-18 13h-16" fill="#fff2b8"/>
 <path d="M108 74h24v25l14 8H94l14-8z" fill="#ff9633"/>
 <rect x="86" y="104" width="68" height="16" rx="4" fill="#f48338"/>
 <rect x="93" y="105" width="54" height="9" rx="2" fill="#ffdc50" stroke="none"/>
 <path d="M82 26h76l-5 39Q148 89 120 92Q92 89 87 65z" fill="#ffab22"/>
 <path d="M86 28h58l-4 36q-3 21-25 23-22-6-25-23z" fill="#ffda37" stroke="none"/>
 <rect x="76" y="16" width="88" height="16" rx="6" fill="#ffc322"/>
 <path d="M84 22h50m-41 18 2 14" stroke="#fffac7" stroke-linecap="round"/>
 <path d="m120 40 6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#fffed2" stroke="#e37f24" stroke-width="3"/>
 </g>`,
  loss: `<g stroke="#241635" stroke-linejoin="round" stroke-width="4">
 <path d="m114 34-3-14 18 1 2-13" fill="none"/><circle cx="132" cy="10" r="7" fill="#ff657d"/>
 <path d="M81 69q-25 9-24 31l31-8m70-23q25 9 24 31l-31-8" fill="#a095fd"/>
 <rect x="77" y="91" width="34" height="29" rx="10" fill="#7771d8"/><rect x="129" y="91" width="34" height="29" rx="10" fill="#7771d8"/>
 <rect x="70" y="31" width="100" height="76" rx="24" fill="#9784ff"/>
 <rect x="75" y="35" width="90" height="62" rx="21" stroke="none" fill="#c7baff"/>
 <rect x="81" y="49" width="78" height="43" rx="14" fill="#241635"/>
 <path d="m94 62 11 11m-11 0 11-11m30 0 11 11m-11 0 11-11m-32 9q6-5 12 0" stroke="#ff809f" stroke-width="4" stroke-linecap="round"/>
 <g transform="rotate(24 154 42)"><rect x="138" y="35" width="34" height="14" rx="5" fill="#ffc78a" stroke-width="2.5"/><path d="M151 42h8" stroke="#d47a59"/></g></g>`,
  draw: `<g stroke="#1a1747" stroke-width="5" stroke-linejoin="round"><path d="M55 54 85 21l29 31-30 34z" fill="#66e6ff"/><path d="M127 54 157 21l29 31-30 34z" fill="#afa5ff"/><path d="M52 100h136" stroke="#ffe895" stroke-width="10" stroke-linecap="round"/><path d="m120 102 17 21h-34z" fill="#ffe895"/></g>`,
  time: `<g stroke="#171837" stroke-width="5" stroke-linejoin="round"><rect x="108" y="8" width="24" height="18" rx="4" fill="#f9ce58"/><circle cx="120" cy="74" r="51" fill="#50ded2"/><circle cx="120" cy="73" r="40" fill="#23204a"/><path d="M120 39a34 34 0 0 1 34 34h-34z" fill="#fc8a78" stroke="none"/><path d="M120 48v25l-18 14" stroke="white" stroke-linecap="round"/><circle cx="120" cy="73" r="6" fill="#ffe76d" stroke="none"/></g>`,
};
const finishNames = {
  win: {
    0: "Grid legend!",
    1: "2048 unlocked!",
    2: "Perfect pairs!",
    6: "Three in a row!",
    7: "Match point!",
    10: "Four in a row!",
    11: "Field cleared!",
    12: "Rally champion!",
    13: "Wall demolished!",
    15: "Nailed it!",
    29: "Lights out!",
    30: "All lined up!",
    31: "One color!",
    32: "Perfect ten!",
    33: "Star found!",
    36: "Royal lineup!",
    37: "Perfect tour!",
    38: "Picture perfect!",
    40: "First to 30!",
    41: "Last crystal!",
    42: "Code cracked!",
    43: "Word rescued!",
    44: "Safari complete!",
    46: "Speed run!",
    47: "Sum master!",
    49: "Tower complete!",
  },
  loss: {
    0: "Tail trouble!",
    1: "Grid locked!",
    3: "Signal lost!",
    6: "Outplayed!",
    7: "CPU takes it!",
    11: "Kaboom!",
    12: "Rally over!",
    13: "Ball down!",
    14: "Rough landing!",
    17: "Pattern lost!",
    18: "Ship down!",
    20: "Wipeout!",
    21: "Tower toppled!",
    22: "Stars slipped by!",
    23: "Crystal crash!",
    24: "Bubble trouble!",
    25: "Missed the orbit!",
    27: "Jet down!",
    28: "Shield down!",
    31: "Out of moves!",
    39: "Streak over!",
    40: "CPU takes it!",
    41: "Outplayed!",
    42: "Locked out!",
    43: "Out of letters!",
    45: "Tricky shade!",
    48: "Shell surprise!",
  },
  time: {
    4: "Time’s up!",
    5: "Quick draw!",
    9: "Sprint finished!",
    16: "Time’s up!",
    19: "Blitz finished!",
    26: "Shots fired!",
  },
};
let bestAtStart = 0;
function roundOver(message, kind = "win") {
  if (finale.open) return;
  say(message);
  const game = current;
  const before = bestAtStart;
  // Some games finish scoring after their last move has been drawn.
  queueMicrotask(() => {
    if (
      game !== current ||
      !overlay.classList.contains("open") ||
      finale.open ||
      result.textContent !== message
    )
      return;
    const best = profile.best[game] || 0;
    const newBest = best > 0 && best !== before;
    finale.dataset.kind = kind;
    $("#finishGame").textContent = games[game][0];
    $("#award").innerHTML =
      trophies[kind] +
      [
        [39, 27, 8],
        [197, 86, 9],
        [58, 109, 5],
        [181, 17, 5],
        [212, 42, 4],
        [24, 74, 4],
      ]
        .map(
          ([x, y, r]) =>
            '<path fill="#ffed95" transform="translate(' +
            x +
            " " +
            y +
            ") scale(" +
            r / 10 +
            ')" d="M0-13 3-3 11 0 3 3 0 13-3 3-11 0-3-3Z"/>',
        )
        .join("");
    $("#finishTitle").textContent =
      finishNames[kind]?.[game] ||
      {
        win: "Victory!",
        loss: "Game over!",
        draw: "Dead even!",
        time: "Time’s up!",
      }[kind];
    $("#finishDetail").textContent = message;
    const stats = $("#finishStats");
    stats.replaceChildren();
    const lines = scoreline.textContent.split(" · ").filter(Boolean);
    if (
      [3, 4, 5, 11, 15, 17, 29, 30, 32, 36, 41, 45, 46, 47, 49].includes(game)
    )
      lines.length = 0;
    if (game === 2) lines.length = 0;
    const tags = lines.filter(
      (v) =>
        !/^BEST |^0s$|^0 lives$|^0 shots$|^0 chances$|plays$|^unbanked /i.test(
          v,
        ),
    );
    if ([5, 46].includes(game))
      tags.push("Best " + best + (game === 5 ? " ms" : " s"));
    else if (best && ![2, 7, 12, 32].includes(game)) tags.push("Best " + best);
    for (const value of tags) {
      const chip = document.createElement("span");
      chip.textContent = value;
      if (newBest && /^best /i.test(value)) {
        chip.className = "record";
        chip.textContent = "★ New " + value.toLowerCase();
      }
      stats.append(chip);
    }
    $("#again span").textContent = kind === "loss" ? "Try again" : "Play again";
    const shower = finale.querySelector(".sprinkles");
    shower.replaceChildren();
    for (let i = 0; i < (kind === "win" ? 34 : 16); i++) {
      let piece = document.createElement("i");
      piece.style.cssText =
        "left:" +
        ((i * 37 + 3) % 100) +
        "%;background:" +
        ["#ffcf42", "#ff789e", "#99edff", "#ad97ff", "#6af2b1"][i % 5] +
        ";animation-delay:" +
        ((i * 17) % 31) / 50 +
        "s;--drift:" +
        (i % 2 ? 1 : -1) * (10 + (i % 30)) +
        "px";
      shower.append(piece);
    }
    arcadeAudio.finish(kind);
    finale.showModal();
  });
}
$("#review").onclick = () => finale.close();
$("#again").onclick = () => {
  const id = current;
  openGame(id);
  if (
    [
      0, 3, 4, 9, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
      28, 48,
    ].includes(id)
  )
    actions.querySelector(".primary").click();
  if (id === 5) $("#react").click();
};
$("#toLobby").onclick = () => closeGame();
finale.addEventListener("keydown", (e) => e.stopPropagation());
finale.addEventListener("keyup", (e) => e.stopPropagation());
