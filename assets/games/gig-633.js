// GoofGig #633 — The Missing Snack
// A tiny everyday gig: memorize five snacks on the fridge shelf, one vanishes, spot which one is gone.
registerGame({
  n: 633,
  title: "The Missing Snack",
  desc: "Five snacks on the shelf. One vanishes. Spot which one is gone — before the fridge light goes out.",
  hint: "Memorize the shelf, then tap the snack that <b>disappeared</b>. One tap per round — a wrong guess ends the round.",
  grades: [
    ["Snack Sleuth", "Nothing escapes your eyes — not even a missing pickle."],
    ["Fridge Hawk", "You caught almost every vanishing snack."],
    ["Casual Snacker", "Most snacks accounted for. A few slipped past."],
    ["Distracted Diner", "The fridge hid things and you let it."],
    ["Snack Blind", "The snacks vanished and you never even noticed."]
  ],
  thumb: function (g) {
    g.fillStyle = "#e0f2fe"; g.fillRect(0, 0, 300, 92);
    // fridge
    g.fillStyle = "#f8fafc"; rr(g, 60, 6, 180, 80, 8); g.fill();
    g.strokeStyle = "#94a3b8"; g.lineWidth = 2; rr(g, 60, 6, 180, 80, 8); g.stroke();
    g.fillStyle = "#cbd5e1"; g.fillRect(60, 46, 180, 4);
    // snacks on the shelf
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(100, 34, 10, 0, 7); g.fill();
    g.fillStyle = "#facc15"; g.beginPath(); g.arc(140, 34, 9, 0, 7); g.fill();
    g.fillStyle = "#f97316"; g.beginPath(); g.arc(180, 36, 8, 0, 7); g.fill();
    // empty slot with question mark
    g.strokeStyle = "#dc2626"; g.setLineDash([4, 3]);
    g.beginPath(); g.arc(215, 34, 11, 0, 7); g.stroke(); g.setLineDash([]);
    txt(g, "?", 215, 38, 16, "#dc2626");
    // magnifier
    g.strokeStyle = "#0f172a"; g.lineWidth = 3;
    g.beginPath(); g.arc(258, 60, 14, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(268, 70); g.lineTo(280, 82); g.stroke();
    txt(g, "WHAT VANISHED?", 150, 12, 10, "#0c4a6e");
  },
  create: function (api) {
    var ROUNDS = 4, MEMO = 3, PICK = 4;
    var KINDS = ["milk", "cheese", "eggs", "jam", "carrot", "butter", "apple", "grapes", "fish", "cake", "soda", "pizza"];
    var NAMES = {
      milk: "Milk", cheese: "Cheese", eggs: "Eggs", jam: "Jam", carrot: "Carrot",
      butter: "Butter", apple: "Apple", grapes: "Grapes", fish: "Fish", cake: "Cake",
      soda: "Soda", pizza: "Pizza"
    };
    var done = false, round = 0, phase = "memo", phaseT = 0;
    var shelf = [], missing = -1, cands = [];
    var correct = 0, wrong = 0, timeouts = 0, wild = 0;
    var pickTimes = [], flash = 0, flashTxt = "", flashCol = "#16a34a";
    var mx = -1, my = -1;

    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    function startRound() {
      var pool = shuffle(KINDS.slice());
      shelf = pool.slice(0, 5);
      missing = Math.floor(Math.random() * 5);
      var decoys = pool.slice(5, 8);
      cands = shuffle([shelf[missing]].concat(decoys));
      phase = "memo"; phaseT = 0;
    }
    function fin() {
      if (done) return; done = true;
      var bonus = 0;
      for (var i = 0; i < pickTimes.length; i++) bonus += (1 - pickTimes[i] / PICK) * 5;
      var score = clamp(Math.round(correct * 20 + bonus), 0, 100);
      var avg = pickTimes.length ? pickTimes.reduce(function (a, b) { return a + b; }, 0) / pickTimes.length : 0;
      api.finish({ score: score, rows: [
        { label: "Snacks found", value: correct / ROUNDS * 100, text: correct + " / " + ROUNDS, good: correct >= 3 },
        { label: "Quick eyes", value: pickTimes.length ? clamp(Math.round((1 - avg / PICK) * 100), 0, 100) : 0, text: pickTimes.length ? avg.toFixed(1) + "s avg" : "no picks", good: pickTimes.length > 0 && avg <= 2 },
        { label: "Wrong guesses", value: clamp((ROUNDS - wrong) / ROUNDS * 100, 0, 100), text: wrong + " wrong tap" + (wrong === 1 ? "" : "s"), good: wrong === 0 },
        { label: "Rounds timed out", value: clamp((ROUNDS - timeouts) / ROUNDS * 100, 0, 100), text: timeouts + " timed out", good: timeouts === 0 }
      ] });
    }
    function nextRound() {
      round++;
      if (round >= ROUNDS) fin();
      else startRound();
    }
    function judge(idx) {
      if (done || phase !== "pick") return;
      audio();
      if (cands[idx] === shelf[missing]) {
        correct++; pickTimes.push(phaseT);
        flash = 0.7; flashTxt = "Found it!"; flashCol = "#16a34a"; sndGood();
      } else {
        wrong++;
        flash = 0.7; flashTxt = "That one was still there!"; flashCol = "#dc2626"; sndBad();
      }
      nextRound();
    }
    startRound();

    // draw one snack icon centered at (cx, cy), size s
    function drawSnack(g, kind, cx, cy, s) {
      var u = s / 20;
      if (kind === "milk") {
        g.fillStyle = "#f8fafc"; g.fillRect(cx - 7 * u, cy - 10 * u, 14 * u, 20 * u);
        g.fillStyle = "#38bdf8"; g.fillRect(cx - 7 * u, cy - 2 * u, 14 * u, 5 * u);
        g.fillStyle = "#0ea5e9"; g.beginPath(); g.moveTo(cx - 7 * u, cy - 10 * u); g.lineTo(cx, cy - 15 * u); g.lineTo(cx + 7 * u, cy - 10 * u); g.closePath(); g.fill();
      } else if (kind === "cheese") {
        g.fillStyle = "#facc15"; g.beginPath(); g.moveTo(cx - 11 * u, cy + 7 * u); g.lineTo(cx + 11 * u, cy + 7 * u); g.lineTo(cx + 11 * u, cy - 6 * u); g.closePath(); g.fill();
        g.fillStyle = "#a16207"; g.beginPath(); g.arc(cx - 3 * u, cy + 1 * u, 2 * u, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 4 * u, cy + 3 * u, 2 * u, 0, 7); g.fill();
      } else if (kind === "eggs") {
        g.fillStyle = "#fef3c7";
        g.beginPath(); g.arc(cx - 5 * u, cy - 3 * u, 6 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(cx + 5 * u, cy - 3 * u, 6 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(cx, cy + 6 * u, 6 * u, 0, 7); g.fill();
        g.fillStyle = "#d97706"; g.beginPath(); g.arc(cx, cy + 6 * u, 1.5 * u, 0, 7); g.fill();
      } else if (kind === "jam") {
        g.fillStyle = "#dc2626"; rr(g, cx - 8 * u, cy - 8 * u, 16 * u, 18 * u, 3 * u); g.fill();
        g.fillStyle = "#fca5a5"; g.fillRect(cx - 8 * u, cy - 2 * u, 16 * u, 4 * u);
        g.fillStyle = "#fbbf24"; g.fillRect(cx - 6 * u, cy - 12 * u, 12 * u, 4 * u);
      } else if (kind === "carrot") {
        g.fillStyle = "#f97316"; g.beginPath(); g.moveTo(cx - 7 * u, cy - 8 * u); g.lineTo(cx + 7 * u, cy - 8 * u); g.lineTo(cx, cy + 12 * u); g.closePath(); g.fill();
        g.fillStyle = "#16a34a"; g.beginPath(); g.arc(cx - 4 * u, cy - 11 * u, 4 * u, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 4 * u, cy - 11 * u, 4 * u, 0, 7); g.fill();
      } else if (kind === "butter") {
        g.fillStyle = "#fde047"; rr(g, cx - 10 * u, cy - 6 * u, 20 * u, 12 * u, 2 * u); g.fill();
        g.fillStyle = "#eab308"; g.fillRect(cx - 10 * u, cy - 6 * u, 20 * u, 3 * u);
      } else if (kind === "apple") {
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(cx, cy + 1 * u, 10 * u, 0, 7); g.fill();
        g.fillStyle = "#16a34a"; g.fillRect(cx - 1 * u, cy - 13 * u, 2 * u, 5 * u);
        g.beginPath(); g.arc(cx + 5 * u, cy - 10 * u, 4 * u, 0, 7); g.fill();
      } else if (kind === "grapes") {
        g.fillStyle = "#7c3aed";
        var offs = [[-5, -6], [5, -6], [0, -1], [-5, 4], [5, 4], [0, 9]];
        for (var i = 0; i < offs.length; i++) { g.beginPath(); g.arc(cx + offs[i][0] * u, cy + offs[i][1] * u, 4 * u, 0, 7); g.fill(); }
        g.fillStyle = "#16a34a"; g.fillRect(cx - 1 * u, cy - 13 * u, 2 * u, 5 * u);
      } else if (kind === "fish") {
        g.fillStyle = "#38bdf8"; g.beginPath(); g.ellipse(cx, cy, 11 * u, 6 * u, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(cx + 9 * u, cy); g.lineTo(cx + 16 * u, cy - 6 * u); g.lineTo(cx + 16 * u, cy + 6 * u); g.closePath(); g.fill();
        g.fillStyle = "#0f172a"; g.beginPath(); g.arc(cx - 5 * u, cy - 1 * u, 1.5 * u, 0, 7); g.fill();
      } else if (kind === "cake") {
        g.fillStyle = "#f472b6"; g.beginPath(); g.moveTo(cx - 11 * u, cy + 8 * u); g.lineTo(cx + 11 * u, cy + 8 * u); g.lineTo(cx + 11 * u, cy - 2 * u); g.closePath(); g.fill();
        g.fillStyle = "#fbcfe8"; g.fillRect(cx - 11 * u, cy - 2 * u, 22 * u, 4 * u);
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(cx, cy - 6 * u, 3 * u, 0, 7); g.fill();
      } else if (kind === "soda") {
        g.fillStyle = "#ef4444"; rr(g, cx - 7 * u, cy - 11 * u, 14 * u, 22 * u, 3 * u); g.fill();
        g.fillStyle = "#f8fafc"; g.fillRect(cx - 7 * u, cy - 2 * u, 14 * u, 5 * u);
        g.fillStyle = "#94a3b8"; g.fillRect(cx - 4 * u, cy - 13 * u, 8 * u, 2 * u);
      } else { // pizza
        g.fillStyle = "#fbbf24"; g.beginPath(); g.moveTo(cx - 11 * u, cy - 8 * u); g.lineTo(cx + 11 * u, cy - 8 * u); g.lineTo(cx, cy + 12 * u); g.closePath(); g.fill();
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(cx - 4 * u, cy - 3 * u, 2.5 * u, 0, 7); g.fill(); g.beginPath(); g.arc(cx + 4 * u, cy + 2 * u, 2.5 * u, 0, 7); g.fill();
        g.fillStyle = "#b45309"; g.fillRect(cx - 11 * u, cy - 10 * u, 22 * u, 3 * u);
      }
    }

    return {
      status: function () {
        if (done) return "Round over — see your score below!";
        if (phase === "memo") return "Round " + (round + 1) + " / " + ROUNDS + " — memorize the shelf!";
        return "Round " + (round + 1) + " / " + ROUNDS + " — what vanished?";
      },
      down: function (p, now) {
        mx = p.x; my = p.y;
        if (done || phase !== "pick") return;
        for (var i = 0; i < 4; i++) {
          var tx = 60 + i * 165, ty = 330;
          if (p.x >= tx && p.x <= tx + 150 && p.y >= ty && p.y <= ty + 85) { judge(i); return; }
        }
        wild++;
      },
      move: function (p, now) { mx = p.x; my = p.y; },
      up: function (p, now) { mx = p.x; my = p.y; },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (flash > 0) flash -= dt;
        if (!done) {
          phaseT += dt;
          if (phase === "memo" && phaseT >= MEMO) { phase = "pick"; phaseT = 0; }
          else if (phase === "pick" && phaseT >= PICK) {
            timeouts++; flash = 0.7; flashTxt = "Too slow — it was the " + NAMES[shelf[missing]] + "!"; flashCol = "#f59e0b";
            nextRound();
          }
        }
        // fridge body
        g.fillStyle = dark ? "#0f172a" : "#e0f2fe"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#1e293b" : "#f8fafc"; rr(g, 50, 44, 620, 260, 14); g.fill();
        g.strokeStyle = dark ? "#475569" : "#94a3b8"; g.lineWidth = 3; rr(g, 50, 44, 620, 260, 14); g.stroke();
        // light glow
        g.fillStyle = dark ? "rgba(253,230,138,.12)" : "rgba(253,230,138,.45)";
        g.fillRect(58, 52, 604, 244);
        // shelf line
        g.fillStyle = dark ? "#475569" : "#cbd5e1"; g.fillRect(58, 232, 604, 8);
        // snacks on the shelf
        var slots = [130, 260, 390, 520, 640];
        for (var s = 0; s < 5; s++) {
          var sx = slots[s], sy = 190;
          if (phase === "pick" && s === missing) {
            g.strokeStyle = "#dc2626"; g.lineWidth = 3; g.setLineDash([6, 5]);
            g.beginPath(); g.arc(sx, sy, 30, 0, 7); g.stroke(); g.setLineDash([]);
            txt(g, "?", sx, sy + 8, 30, "#dc2626");
          } else {
            drawSnack(g, shelf[s], sx, sy, 44);
          }
        }
        // HUD
        var left = phase === "memo" ? Math.max(0, MEMO - phaseT) : Math.max(0, PICK - phaseT);
        txt(g, "Round " + (round + 1) + " / " + ROUNDS, 100, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, "Found " + correct + " · Wrong " + wrong, 360, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, Math.ceil(left) + "s", 640, 28, 18, left <= 1 ? "#dc2626" : (dark ? "#e2e8f0" : "#0c4a6e"));
        // timer bar
        var frac = phase === "memo" ? clamp(phaseT / MEMO, 0, 1) : clamp(phaseT / PICK, 0, 1);
        g.fillStyle = dark ? "#334155" : "#cbd5e1"; g.fillRect(50, 316, 620, 8);
        g.fillStyle = phase === "memo" ? "#38bdf8" : "#f59e0b"; g.fillRect(50, 316, 620 * (1 - frac), 8);
        // phase banner
        if (phase === "memo") txt(g, "MEMORIZE THE SHELF!", W / 2, 84, 24, dark ? "#fde68a" : "#0369a1");
        else txt(g, "WHAT VANISHED?", W / 2, 84, 24, "#dc2626");
        // candidate tiles
        if (phase === "pick" || done) {
          for (var i = 0; i < 4; i++) {
            var tx = 60 + i * 165, ty = 330;
            g.fillStyle = dark ? "#1e293b" : "#ffffff"; rr(g, tx, ty, 150, 85, 10); g.fill();
            g.strokeStyle = dark ? "#475569" : "#94a3b8"; g.lineWidth = 2; rr(g, tx, ty, 150, 85, 10); g.stroke();
            drawSnack(g, cands[i], tx + 75, ty + 34, 36);
            txt(g, NAMES[cands[i]], tx + 75, ty + 74, 15, dark ? "#e2e8f0" : "#0f172a");
          }
        } else {
          txt(g, "Watch closely… one snack is about to vanish.", W / 2, 380, 20, dark ? "#94a3b8" : "#475569");
        }
        if (flash > 0) txt(g, flashTxt, W / 2, 120, 26, flashCol);
        if (done) txt(g, "Fridge closed — see your score below!", W / 2, 420, 20, dark ? "#e2e8f0" : "#0c4a6e");
      }
    };
  }
});
