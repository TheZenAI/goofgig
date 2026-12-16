// GoofGig #640 — Where's My Car?
// A tiny everyday gig: you parked somewhere in this concrete maze, went
// shopping, and now every car looks the same. Memorise your bay — fast.
registerGame({
  n: 640,
  title: "Where's My Car?",
  desc: "Five parking levels, one red car, zero memory. Memorise your bay before every car turns identical — then tap where you left it.",
  hint: "Your <b>red car with the flag</b> is shown for a few seconds. <b>Memorise its bay</b> — then all the cars turn identical and you <b>tap the bay</b> where you parked. Five levels, less time each round!",
  grades: [
    ["Parking Garage Whisperer", "Five levels, five bullseyes. You could find a needle in a concrete haystack, blindfolded, on a Monday."],
    ["Bay Memory Pro", "Nearly flawless. One small wander down the wrong row, quickly forgiven by the parking gods."],
    ["Level B2 Regular", "You found it eventually, after a scenic tour of other people's cars. We've all been there."],
    ["Wandering Shopper", "Keys in hand, confidence gone. The car is here somewhere — it has to be. It drove you here."],
    ["Forever Circling", "Security has started waving at you on each lap. The car has filed a missing-person report. For you."]
  ],
  thumb: function (g) {
    g.fillStyle = "#334155"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#1e293b"; g.fillRect(0, 0, 300, 20);
    g.fillStyle = "#475569"; g.fillRect(0, 70, 300, 22);
    txt(g, "WHERE'S MY CAR?", 150, 11, 14, "#fde68a");
    var cols = ["#38bdf8", "#ef4444", "#a3e635", "#c084fc"];
    for (var i = 0; i < 4; i++) {
      var x = 14 + i * 72;
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, 26); g.lineTo(x, 88); g.stroke();
      // mini car
      g.fillStyle = cols[i];
      rr(g, x + 6, 52, 56, 16, 6); g.fill();
      rr(g, x + 18, 40, 30, 14, 6); g.fill();
      g.fillStyle = "#bae6fd"; rr(g, x + 22, 43, 10, 8, 2); g.fill();
      rr(g, x + 35, 43, 10, 8, 2); g.fill();
      g.fillStyle = "#0f172a";
      g.beginPath(); g.arc(x + 18, 69, 6, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 50, 69, 6, 0, 7); g.fill();
      g.fillStyle = "#e2e8f0";
      g.beginPath(); g.arc(x + 18, 69, 2.4, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 50, 69, 2.4, 0, 7); g.fill();
    }
    // flag on the red car
    g.strokeStyle = "#f8fafc"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(104, 40); g.lineTo(104, 24); g.stroke();
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.moveTo(104, 24); g.lineTo(118, 28); g.lineTo(104, 33); g.closePath(); g.fill();
    g.strokeStyle = "#fde68a"; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.arc(104, 56, 34, 0, 7); g.stroke(); g.setLineDash([]);
  },
  create: function (api) {
    var LIMIT = 30, TOTAL = 5;
    var ROUNDS = [
      { cols: 3, rows: 2, mem: 3.4 },
      { cols: 4, rows: 2, mem: 3.0 },
      { cols: 4, rows: 3, mem: 2.6 },
      { cols: 5, rows: 3, mem: 2.2 },
      { cols: 5, rows: 3, mem: 1.8 }
    ];
    var PALETTE = ["#38bdf8", "#a3e635", "#c084fc", "#fbbf24", "#2dd4bf", "#f472b6", "#94a3b8", "#fb923c", "#60a5fa", "#4ade80"];
    var AREA = { x: 64, y: 100, w: 592, h: 288 };
    var t0 = -1, done = false, lastNow = 0;
    var round = 0, phase = "memorize", phaseT = 0;
    var target = 0, picked = -1, carCols = [];
    var correct = 0, wrong = 0, streak = 0, bestStreak = 0;
    var recallStart = 0, recallTimes = [];
    var flash = 0, flashTxt = "", flashCol = "#fde68a";
    var sparkles = [];

    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function say(t, c) { flashTxt = t; flashCol = c; flash = 0.9; }
    function cfg() { return ROUNDS[Math.min(round, TOTAL - 1)]; }
    function cellW() { return AREA.w / cfg().cols; }
    function cellH() { return AREA.h / cfg().rows; }
    function cellXY(i) {
      var c = cfg();
      return { x: AREA.x + (i % c.cols) * cellW(), y: AREA.y + Math.floor(i / c.cols) * cellH() };
    }
    function bayLabel(i) {
      var c = cfg();
      return "ABC"[Math.floor(i / c.cols)] + ((i % c.cols) + 1);
    }
    function setupRound() {
      var n = cfg().cols * cfg().rows;
      target = Math.floor(Math.random() * n);
      picked = -1;
      carCols = [];
      for (var i = 0; i < n; i++)
        carCols.push(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
      phase = "memorize"; phaseT = 0;
    }
    setupRound();

    function speedVal() {
      if (!recallTimes.length) return 0;
      var sum = 0;
      for (var i = 0; i < recallTimes.length; i++) sum += recallTimes[i];
      var avg = sum / recallTimes.length;
      return clamp(100 - (avg - 0.8) * 22, 0, 100);
    }
    function fin() {
      if (done) return; done = true;
      var sv = speedVal();
      var score = clamp(Math.round(correct / TOTAL * 72 + sv * 0.18 + bestStreak / TOTAL * 100 * 0.10), 0, 100);
      var avgTxt = recallTimes.length
        ? (recallTimes.reduce(function (a, b) { return a + b; }, 0) / recallTimes.length).toFixed(1) + "s avg"
        : "no finds";
      api.finish({ score: score, rows: [
        { label: "Cars found", value: correct / TOTAL * 100, text: correct + " / " + TOTAL + " levels", good: correct >= 4 },
        { label: "Recall speed", value: sv, text: avgTxt, good: sv >= 60 },
        { label: "Best streak", value: bestStreak / TOTAL * 100, text: bestStreak + " in a row", good: bestStreak >= 3 },
        { label: "Wrong bays", value: clamp(100 - wrong * 25, 0, 100), text: wrong + (wrong === 1 ? " wrong tap" : " wrong taps"), good: wrong === 0 }
      ] });
    }
    function burst(x, y) {
      for (var i = 0; i < 16; i++) {
        var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 110;
        sparkles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0.7 });
      }
    }
    function answer(i, now) {
      if (phase !== "recall" || done) return;
      picked = i;
      phase = "reveal"; phaseT = 0;
      var p = cellXY(target);
      if (i === target) {
        correct++; streak++;
        if (streak > bestStreak) bestStreak = streak;
        recallTimes.push(Math.max(0.1, el(now) - recallStart));
        burst(p.x + cellW() / 2, p.y + cellH() / 2);
        say(["Found it! Bay " + bayLabel(target) + ".", "There she is! Bay " + bayLabel(target) + ".", "Keys out, crisis over. Bay " + bayLabel(target) + "!"][round % 3], "#4ade80");
        sndGood();
      } else {
        wrong++; streak = 0;
        say("Nope — that one isn't yours. Yours was bay " + bayLabel(target) + ".", "#f87171");
        sndBad();
      }
    }
    function nextRound() {
      round++;
      if (round >= TOTAL) { fin(); return; }
      setupRound();
    }
    function drawCar(g, cx, baseY, w, col, isTarget, t, dim) {
      var h = w * 0.34;
      var x = cx - w / 2, y = baseY - h;
      g.globalAlpha = dim ? 0.92 : 1;
      // shadow
      g.fillStyle = "rgba(0,0,0,.28)";
      g.beginPath(); g.ellipse(cx, baseY + 3, w * 0.48, 6, 0, 0, 7); g.fill();
      // cabin
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x + w * 0.22, y + h * 0.52);
      g.lineTo(x + w * 0.34, y + h * 0.08);
      g.quadraticCurveTo(x + w * 0.38, y, x + w * 0.46, y);
      g.lineTo(x + w * 0.66, y);
      g.quadraticCurveTo(x + w * 0.74, y, x + w * 0.80, y + h * 0.14);
      g.lineTo(x + w * 0.88, y + h * 0.52);
      g.closePath(); g.fill();
      // windows
      g.fillStyle = "#bae6fd";
      g.beginPath();
      g.moveTo(x + w * 0.36, y + h * 0.46);
      g.lineTo(x + w * 0.43, y + h * 0.12);
      g.lineTo(x + w * 0.53, y + h * 0.12);
      g.lineTo(x + w * 0.53, y + h * 0.46);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(x + w * 0.57, y + h * 0.46);
      g.lineTo(x + w * 0.57, y + h * 0.12);
      g.lineTo(x + w * 0.67, y + h * 0.12);
      g.lineTo(x + w * 0.78, y + h * 0.46);
      g.closePath(); g.fill();
      // body
      g.fillStyle = col;
      rr(g, x, y + h * 0.48, w, h * 0.42, h * 0.18); g.fill();
      g.fillStyle = "rgba(255,255,255,.22)";
      rr(g, x + 3, y + h * 0.52, w - 6, h * 0.13, h * 0.07); g.fill();
      // door line + handle
      g.strokeStyle = "rgba(15,23,42,.35)"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x + w * 0.55, y + h * 0.52); g.lineTo(x + w * 0.55, y + h * 0.86); g.stroke();
      g.beginPath(); g.moveTo(x + w * 0.60, y + h * 0.60); g.lineTo(x + w * 0.68, y + h * 0.60); g.stroke();
      // headlight + taillight
      g.fillStyle = "#fef9c3";
      g.beginPath(); g.ellipse(x + w * 0.965, y + h * 0.62, w * 0.028, h * 0.09, 0, 0, 7); g.fill();
      g.fillStyle = "#fca5a5";
      g.beginPath(); g.ellipse(x + w * 0.035, y + h * 0.62, w * 0.028, h * 0.09, 0, 0, 7); g.fill();
      // wheels
      var wr = h * 0.24;
      var wheels = [x + w * 0.22, x + w * 0.78];
      for (var i = 0; i < 2; i++) {
        g.fillStyle = "#0f172a";
        g.beginPath(); g.arc(wheels[i], baseY - wr * 0.55, wr, 0, 7); g.fill();
        g.fillStyle = "#cbd5e1";
        g.beginPath(); g.arc(wheels[i], baseY - wr * 0.55, wr * 0.45, 0, 7); g.fill();
        g.fillStyle = "#64748b";
        g.beginPath(); g.arc(wheels[i], baseY - wr * 0.55, wr * 0.18, 0, 7); g.fill();
      }
      if (isTarget) {
        // roof rack + shopping bags
        g.strokeStyle = "#7f1d1d"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(x + w * 0.36, y - 2); g.lineTo(x + w * 0.72, y - 2); g.stroke();
        g.fillStyle = "#f59e0b"; rr(g, x + w * 0.42, y - h * 0.30, w * 0.13, h * 0.28, 3); g.fill();
        g.fillStyle = "#38bdf8"; rr(g, x + w * 0.57, y - h * 0.26, w * 0.11, h * 0.24, 3); g.fill();
        // bouncing flag
        var bob = Math.sin(t * 6) * 3;
        g.strokeStyle = "#f8fafc"; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(x + w * 0.88, y + h * 0.30); g.lineTo(x + w * 0.88, y - h * 0.62 + bob); g.stroke();
        g.fillStyle = "#f59e0b";
        g.beginPath();
        g.moveTo(x + w * 0.88, y - h * 0.62 + bob);
        g.lineTo(x + w * 0.88 + 20, y - h * 0.50 + bob);
        g.lineTo(x + w * 0.88, y - h * 0.38 + bob);
        g.closePath(); g.fill();
      }
      g.globalAlpha = 1;
    }
    return {
      status: function () {
        if (done) return "Shopping trip over — see your score below!";
        if (phase === "memorize") return "Level " + (round + 1) + " / " + TOTAL + " · memorise bay " + bayLabel(target) + "!";
        if (phase === "recall") return "Level " + (round + 1) + " / " + TOTAL + " · tap your bay!";
        return "Level " + (round + 1) + " / " + TOTAL + " · found " + correct + " so far";
      },
      down: function (p, now) {
        el(now); lastNow = now;
        if (done) return;
        audio();
        if (phase !== "recall") return;
        var c = cfg();
        var col = Math.floor((p.x - AREA.x) / cellW());
        var row = Math.floor((p.y - AREA.y) / cellH());
        if (col < 0 || col >= c.cols || row < 0 || row >= c.rows) return;
        answer(row * c.cols + col, now);
      },
      move: function (p, now) { el(now); lastNow = now; },
      up: function (p, now) { el(now); lastNow = now; },
      draw: function (g, dt, now) {
        var t = el(now); lastNow = now;
        var step = clamp(isFinite(dt) ? dt : 0.016, 0, 0.05);
        var dark = isDark();
        if (flash > 0) flash -= step;
        // ---- phase timers ----
        if (!done) {
          phaseT += step;
          if (phase === "memorize" && phaseT >= cfg().mem) {
            phase = "recall"; phaseT = 0; recallStart = t;
            blip(660, 0.10, "triangle", 0.10);
          } else if (phase === "reveal" && phaseT >= 1.0) {
            nextRound();
          }
        }
        // ---- garage shell ----
        g.fillStyle = dark ? "#0f172a" : "#334155"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#020617" : "#1e293b"; g.fillRect(0, 0, W, 64);
        // ceiling lights
        for (var li = 0; li < 5; li++) {
          var lx = 96 + li * 132;
          g.fillStyle = "rgba(254,249,195,.16)";
          g.beginPath(); g.moveTo(lx - 34, 64); g.lineTo(lx + 34, 64); g.lineTo(lx + 58, 100); g.lineTo(lx - 58, 100); g.closePath(); g.fill();
          g.fillStyle = "#fef9c3"; rr(g, lx - 34, 56, 68, 7, 3); g.fill();
        }
        // level sign + exit sign
        g.fillStyle = "#f59e0b"; rr(g, 22, 12, 118, 34, 6); g.fill();
        txt(g, "LEVEL B" + (round + 2), 81, 30, 19, "#451a03");
        g.fillStyle = "#16a34a"; rr(g, 612, 12, 86, 34, 6); g.fill();
        txt(g, "EXIT >", 655, 30, 18, "#f0fdf4");
        // pillars
        var pillars = [18, 678];
        for (var pi = 0; pi < 2; pi++) {
          g.fillStyle = dark ? "#1e293b" : "#475569";
          g.fillRect(pillars[pi], 64, 24, 340);
          g.fillStyle = "#f59e0b";
          for (var st = 0; st < 5; st++) g.fillRect(pillars[pi], 96 + st * 62, 24, 12);
        }
        // floor
        g.fillStyle = dark ? "#111827" : "#3f4c63"; g.fillRect(42, AREA.y - 6, 636, AREA.h + 18);
        // ---- bays + cars ----
        var c = cfg(), cw = cellW(), ch = cellH();
        var n = c.cols * c.rows;
        for (var i = 0; i < n; i++) {
          var cell = cellXY(i);
          var isT = i === target;
          // bay slab
          g.fillStyle = (i + Math.floor(i / c.cols)) % 2 ? (dark ? "#1f2937" : "#46536b") : (dark ? "#182233" : "#3d4a61");
          g.fillRect(cell.x + 2, cell.y + 2, cw - 4, ch - 4);
          g.strokeStyle = "rgba(248,250,252,.5)"; g.lineWidth = 2;
          g.strokeRect(cell.x + 3, cell.y + 3, cw - 6, ch - 6);
          txt(g, bayLabel(i), cell.x + 24, cell.y + 15, 13, "rgba(226,232,240,.75)");
          // target ring while memorising / revealing
          if (isT && phase !== "recall") {
            g.strokeStyle = phase === "reveal" && picked === target ? "#4ade80" : "#fde68a";
            g.lineWidth = 3; g.setLineDash([7, 6]);
            rr(g, cell.x + 6, cell.y + 6, cw - 12, ch - 12, 10); g.stroke();
            g.setLineDash([]);
          }
          if (phase === "reveal" && picked === i && i !== target) {
            g.strokeStyle = "#f87171"; g.lineWidth = 4;
            g.beginPath();
            g.moveTo(cell.x + 14, cell.y + 12); g.lineTo(cell.x + cw - 14, cell.y + ch - 12);
            g.moveTo(cell.x + cw - 14, cell.y + 12); g.lineTo(cell.x + 14, cell.y + ch - 12);
            g.stroke();
          }
          var carW = Math.min(cw - 26, 158);
          var baseY = cell.y + ch * 0.84;
          if (phase === "memorize") {
            drawCar(g, cell.x + cw / 2, baseY, carW, isT ? "#ef4444" : carCols[i], isT, t, false);
          } else if (phase === "recall") {
            drawCar(g, cell.x + cw / 2, baseY, carW, "#7d8aa5", false, t, true);
          } else {
            drawCar(g, cell.x + cw / 2, baseY, carW, isT ? "#ef4444" : "#7d8aa5", isT, t, !isT);
          }
          if (isT && phase === "memorize")
            txt(g, "YOUR CAR", cell.x + cw / 2 - 10, baseY - carW * 0.56, 13, "#fde68a");
        }
        // sparkles
        for (var si = sparkles.length - 1; si >= 0; si--) {
          var sp = sparkles[si];
          sp.life -= step; sp.x += sp.vx * step; sp.y += sp.vy * step; sp.vy += 300 * step;
          if (sp.life <= 0) { sparkles.splice(si, 1); continue; }
          g.fillStyle = "#fde68a";
          g.beginPath(); g.arc(sp.x, sp.y, 3.2, 0, 7); g.fill();
        }
        // ---- HUD ----
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 360, 24, 17, remain < 8 ? "#f87171" : "#e2e8f0");
        txt(g, "Found " + correct + " / " + TOTAL, 360, 46, 15, "#cbd5e1");
        // memorize countdown bar
        if (phase === "memorize" && !done) {
          var frac = clamp(1 - phaseT / cfg().mem, 0, 1);
          g.fillStyle = "rgba(255,255,255,.18)"; rr(g, 210, 80, 300, 10, 5); g.fill();
          g.fillStyle = frac < 0.3 ? "#f87171" : "#fde68a";
          if (frac > 0) { rr(g, 210, 80, 300 * frac, 10, 5); g.fill(); }
        }
        if (flash > 0) txt(g, flashTxt, 360, 422, 19, flashCol);
        else if (!done && phase === "memorize")
          txt(g, "Memorise the red car's bay — it all goes grey in…", 360, 422, 19, "#fde68a");
        else if (!done && phase === "recall")
          txt(g, "Every car looks the same now. Tap your bay!", 360, 422, 19, "#e2e8f0");
        else if (done)
          txt(g, "Shopping trip over — see your score below!", 360, 422, 19, "#e2e8f0");
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
