// GoofGig #654 — Split the Bill
// A tiny everyday gig: six restaurant bills, a table of hungry friends,
// and one very patient waiter. Add the tip, divide by heads, and tap what
// each person owes before the table starts doing that awkward silence.
registerGame({
  n: 654,
  title: "Split the Bill",
  desc: "Six restaurant bills, a table of hungry friends, and one very patient waiter. Add the tip, divide by heads, and tap what each person owes.",
  hint: "Read the receipt: <b>food + tip</b>, split between the <b>friends</b> at the table. <b>Tap the slip</b> with what each person owes. Six bills, about four seconds each — fast and right beats slow and right!",
  grades: [
    ["Human Calculator", "Every bill split to the dollar, tip and all. The waiter wants your number."],
    ["Table Treasurer", "Quick maths, fair shares, barely a pause. Your friends owe you one."],
    ["Fair Enough Friend", "Mostly right, occasionally generous. Nobody argued, much."],
    ["Awkward Silence", "The table did the maths for you. Twice. Out loud."],
    ["Paid for Everyone", "You gave up and covered the lot. Generous, but ouch."]
  ],
  thumb: function (g) {
    g.fillStyle = "#123332"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#7c2d12"; g.fillRect(0, 64, 300, 28);
    g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 64, 300, 3);
    // receipt
    g.save(); g.translate(212, 46); g.rotate(0.04);
    g.fillStyle = "rgba(0,0,0,.35)"; rr(g, -52, -38, 108, 80, 5); g.fill();
    g.fillStyle = "#fffaf0"; rr(g, -56, -42, 108, 80, 5); g.fill();
    txt(g, "THE BILL", -2, -30, 10, "#7c2d12");
    g.strokeStyle = "#d6c7a8"; g.lineWidth = 1.6; g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(-44, -20); g.lineTo(40, -20); g.stroke(); g.setLineDash([]);
    txt(g, "food   $54", -2, -8, 9.5, "#44403c");
    txt(g, "tip    $10", -2, 4, 9.5, "#44403c");
    txt(g, "4 friends", -2, 16, 9.5, "#0f766e");
    txt(g, "each = ?", -2, 30, 11, "#b45309");
    g.restore();
    // coins
    var coins = [[118, 70], [134, 76], [126, 58]];
    for (var i = 0; i < coins.length; i++) {
      g.fillStyle = "#f59e0b";
      g.beginPath(); g.arc(coins[i][0], coins[i][1], 8, 0, 7); g.fill();
      g.strokeStyle = "#b45309"; g.lineWidth = 1.6;
      g.beginPath(); g.arc(coins[i][0], coins[i][1], 5.5, 0, 7); g.stroke();
      txt(g, "$", coins[i][0], coins[i][1] + 1, 8, "#92400e");
    }
    txt(g, "SPLIT THE", 56, 30, 16, "#fde68a");
    txt(g, "BILL", 56, 51, 16, "#fde68a");
    txt(g, "tip in, heads counted!", 56, 72, 9.5, "#99f6e4");
  },
  create: function (api) {
    var ROUNDS = 6, PER = 4.2;
    var done = false, phase = "play", phaseT = 0;
    var round = 0, tLeft = PER, elapsed = 0;
    var correct = 0, wrong = 0, timeouts = 0;
    var streak = 0, bestStreak = 0, speedSum = 0;
    var bill = null, picked = -1, hover = -1;
    var particles = [], floaters = [];
    var skin = ["#f2c49b", "#c68642", "#8d5524", "#ffdbac", "#e0ac69", "#f1c27d"];
    var shirts = ["#0f766e", "#b45309", "#be185d", "#1d4ed8", "#65a30d", "#7c3aed"];

    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }

    function newBill() {
      var friends = 2 + Math.floor(Math.random() * 5);        // 2..6
      var each = 7 + Math.floor(Math.random() * 24);          // $7..$30
      var total = each * friends;
      var tip = Math.max(2, Math.round(total * (0.1 + Math.random() * 0.12)));
      if (tip >= total - 6) tip = total - 6;
      var food = total - tip;
      // three believable wrong answers: forgot tip, wrong headcount, plain slip
      var opts = [each];
      var cands = [
        Math.round(food / friends),
        Math.round(total / (friends + 1)),
        friends > 2 ? Math.round(total / (friends - 1)) : each + 4,
        each + 2, each - 2, each + 5, each - 4, each + 3
      ];
      shuffle(cands);
      for (var i = 0; i < cands.length && opts.length < 4; i++) {
        if (cands[i] > 0 && opts.indexOf(cands[i]) < 0) opts.push(cands[i]);
      }
      while (opts.length < 4) opts.push(each + opts.length * 3);
      bill = { friends: friends, each: each, total: total, tip: tip, food: food,
               opts: shuffle(opts) };
      picked = -1; hover = -1; tLeft = PER; phase = "play"; phaseT = 0;
    }
    newBill();

    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.25 }); }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 30 + Math.random() * 110;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
          life: 0.45 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3.2 });
      }
    }

    function optRect(i) {
      return { x: 392 + (i % 2) * 152, y: 118 + Math.floor(i / 2) * 118, w: 140, h: 102 };
    }

    function settle() {
      phase = "feedback"; phaseT = 0;
      if (round >= ROUNDS - 1) phase = "lastfeedback";
    }

    function answer(i) {
      if (phase !== "play" || done) return;
      picked = i;
      var r = optRect(i);
      if (bill.opts[i] === bill.each) {
        correct++; streak++;
        if (streak > bestStreak) bestStreak = streak;
        speedSum += clamp(tLeft / PER, 0, 1);
        floater(r.x + r.w / 2, r.y - 12, streak >= 3 ? "on fire x" + streak + "!" : "fair share!", "#5eead4");
        burst(r.x + r.w / 2, r.y + r.h / 2, ["#f59e0b", "#fde68a", "#5eead4", "#ffffff"], 16);
        sndGood();
      } else {
        wrong++; streak = 0;
        floater(r.x + r.w / 2, r.y - 12, "awkward…", "#fca5a5");
        sndBad();
      }
      settle();
    }

    function fin() {
      if (done) return; done = true;
      var accPct = correct / ROUNDS * 100;
      var speedPct = correct > 0 ? speedSum / correct * 100 : 0;
      var streakPct = bestStreak / ROUNDS * 100;
      var score = clamp(Math.round(accPct * 0.75 + speedPct * 0.15 + streakPct * 0.10), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Bills split right", value: clamp(Math.round(accPct), 0, 100),
          text: correct + " of " + ROUNDS + " bills divided fair and square",
          good: correct >= 5 },
        { label: "Speed at the till", value: clamp(Math.round(speedPct), 0, 100),
          text: correct === 0 ? "no bill survived long enough to time" :
            speedPct > 62 ? "answered before the waiter blinked" :
            speedPct > 34 ? "a thoughtful pause, then the number" :
            "the queue behind you aged visibly",
          good: speedPct >= 40 },
        { label: "Best streak", value: clamp(Math.round(streakPct), 0, 100),
          text: bestStreak >= 4 ? bestStreak + " in a row — calculator energy" :
            bestStreak >= 2 ? bestStreak + " in a row before a wobble" :
            "never two right in a row",
          good: bestStreak >= 3 },
        { label: "Awkward silences", value: clamp(100 - wrong * 22 - timeouts * 26, 0, 100),
          text: wrong + timeouts === 0 ? "not one uncomfortable pause" :
            wrong + " wrong tap" + (wrong === 1 ? "" : "s") + ", " +
            timeouts + " bill" + (timeouts === 1 ? "" : "s") + " left hanging",
          good: wrong + timeouts <= 1 }
      ] });
    }

    function update(dt) {
      var i;
      for (i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (i = floaters.length - 1; i >= 0; i--) {
        floaters[i].life -= dt; floaters[i].y -= 26 * dt;
        if (floaters[i].life <= 0) floaters.splice(i, 1);
      }
      if (done) return;
      elapsed += dt;
      if (phase === "play") {
        tLeft -= dt;
        if (tLeft <= 0) {
          tLeft = 0; timeouts++; streak = 0; picked = -2;
          floater(212, 96, "too slow — the waiter sighs", "#fca5a5");
          sndBad();
          settle();
        }
      } else if (phase === "feedback" || phase === "lastfeedback") {
        phaseT += dt;
        if (phaseT >= 0.85) {
          if (phase === "lastfeedback") { fin(); }
          else { round++; newBill(); }
        }
      }
    }

    function drawFriend(g, x, y, i, happy) {
      g.fillStyle = shirts[i % shirts.length];
      rr(g, x - 17, y + 12, 34, 26, 9); g.fill();
      g.fillStyle = skin[i % skin.length];
      g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
      g.fillStyle = "rgba(0,0,0,.72)";
      g.beginPath(); g.arc(x - 5, y - 2, 1.9, 0, 7); g.arc(x + 5, y - 2, 1.9, 0, 7); g.fill();
      g.strokeStyle = "rgba(0,0,0,.72)"; g.lineWidth = 2; g.lineCap = "round";
      g.beginPath();
      if (happy) g.arc(x, y + 3, 6, 0.25, 2.89);
      else { g.moveTo(x - 5, y + 7); g.lineTo(x + 5, y + 7); }
      g.stroke();
      // hair cap
      g.fillStyle = ["#292524", "#78350f", "#111827", "#92400e", "#44403c", "#1c1917"][i % 6];
      g.beginPath(); g.arc(x, y - 3, 14, 3.35, 6.1); g.fill();
    }

    return {
      status: function () {
        if (done) return "All six bills settled — see your score below!";
        if (phase !== "play") {
          return picked >= 0 && bill.opts[picked] === bill.each
            ? "Fair share! $" + bill.each + " each."
            : "It was $" + bill.each + " each — food plus tip, divided by " + bill.friends + ".";
        }
        return "Bill " + (round + 1) + " of " + ROUNDS + ": $" + bill.food + " food + $" +
          bill.tip + " tip, " + bill.friends + " friends. What does each person owe?";
      },
      down: function (p, now) {
        if (done || phase !== "play") return;
        for (var i = 0; i < 4; i++) {
          var r = optRect(i);
          if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { answer(i); return; }
        }
      },
      move: function (p, now) {
        hover = -1;
        if (phase !== "play") return;
        for (var i = 0; i < 4; i++) {
          var r = optRect(i);
          if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) hover = i;
        }
      },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        update(dt);
        var i, r;

        // ---- restaurant wall + table ----
        g.fillStyle = dark ? "#0b2422" : "#123332"; g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,.045)";
        for (i = 0; i < 6; i++) g.fillRect(0, 52 + i * 46, W, 2);
        // hanging lamps
        for (i = 0; i < 3; i++) {
          var lx = 130 + i * 230;
          g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 3;
          g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, 30); g.stroke();
          g.fillStyle = "rgba(251,191,36,.15)";
          g.beginPath(); g.arc(lx, 52, 42, 0, 7); g.fill();
          g.fillStyle = "#b45309";
          g.beginPath(); g.moveTo(lx - 23, 50); g.lineTo(lx + 23, 50);
          g.lineTo(lx + 9, 28); g.lineTo(lx - 9, 28); g.closePath(); g.fill();
          g.fillStyle = "#fde68a"; g.beginPath(); g.arc(lx, 52, 6.5, 0, 7); g.fill();
        }
        // table
        g.fillStyle = dark ? "#4a2410" : "#7c2d12"; g.fillRect(0, 368, W, H - 368);
        g.fillStyle = "rgba(255,255,255,.09)"; g.fillRect(0, 368, W, 4);
        g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 404, W, 3);

        // ---- receipt ----
        g.save();
        g.translate(212, 232); g.rotate(-0.015);
        g.fillStyle = "rgba(0,0,0,.38)"; rr(g, -128, -138, 268, 292, 8); g.fill();
        g.fillStyle = "#fffaf0"; rr(g, -134, -146, 268, 292, 8); g.fill();
        // torn top edge dots
        g.fillStyle = "#e7dcc3";
        for (i = 0; i < 12; i++) { g.beginPath(); g.arc(-118 + i * 21.5, -146, 4, 0, 7); g.fill(); }
        txt(g, "THE BILL", 0, -118, 24, "#7c2d12");
        txt(g, "table " + (round + 1) + "  ·  no rush (some rush)", 0, -92, 12.5, "#a8a29e");
        g.strokeStyle = "#d6c7a8"; g.lineWidth = 2; g.setLineDash([6, 5]);
        g.beginPath(); g.moveTo(-112, -76); g.lineTo(112, -76); g.stroke(); g.setLineDash([]);
        txt(g, "food", -78, -44, 19, "#44403c");
        txt(g, "$" + bill.food, 74, -44, 21, "#1c1917");
        txt(g, "tip", -78, -8, 19, "#44403c");
        txt(g, "$" + bill.tip, 74, -8, 21, "#1c1917");
        g.strokeStyle = "#d6c7a8"; g.setLineDash([6, 5]);
        g.beginPath(); g.moveTo(-112, 14); g.lineTo(112, 14); g.stroke(); g.setLineDash([]);
        txt(g, "friends splitting", 0, 40, 14, "#0f766e");
        var fx0 = -(bill.friends - 1) * 27;
        var happy = phase !== "play" && picked >= 0 && bill.opts[picked] === bill.each;
        for (i = 0; i < bill.friends; i++) {
          drawFriend(g, fx0 + i * 54, 74 + Math.sin(now * 2.4 + i * 1.3) * 1.6, i, happy || phase === "play");
        }
        txt(g, "each person owes… ?", 0, 128, 17, "#b45309");
        g.restore();

        // ---- answer slips ----
        txt(g, "tap what each person owes", 528, 92, 16, "#99f6e4");
        for (i = 0; i < 4; i++) {
          r = optRect(i);
          var isRight = bill.opts[i] === bill.each;
          var reveal = phase !== "play";
          var lift = (hover === i && phase === "play") ? -4 : 0;
          g.fillStyle = "rgba(0,0,0,.35)"; rr(g, r.x + 3, r.y + 6, r.w, r.h, 12); g.fill();
          g.fillStyle = reveal && isRight ? "#0f766e" :
                        reveal && picked === i ? "#991b1b" :
                        hover === i && phase === "play" ? "#fff7e6" : "#fffaf0";
          rr(g, r.x, r.y + lift, r.w, r.h, 12); g.fill();
          g.strokeStyle = reveal && isRight ? "#5eead4" :
                          reveal && picked === i ? "#fca5a5" : "#d6c7a8";
          g.lineWidth = 3; rr(g, r.x, r.y + lift, r.w, r.h, 12); g.stroke();
          var inkCol = reveal && (isRight || picked === i) ? "#ffffff" : "#1c1917";
          txt(g, "$" + bill.opts[i], r.x + r.w / 2, r.y + lift + 44, 34, inkCol);
          txt(g, reveal && isRight ? "fair share!" :
                 reveal && picked === i ? "not quite" : "per person",
              r.x + r.w / 2, r.y + lift + 76, 13,
              reveal && (isRight || picked === i) ? "rgba(255,255,255,.85)" : "#a8a29e");
          // little coin on each slip
          g.fillStyle = "#f59e0b";
          g.beginPath(); g.arc(r.x + 22, r.y + lift + 22, 10, 0, 7); g.fill();
          g.strokeStyle = "#b45309"; g.lineWidth = 1.8;
          g.beginPath(); g.arc(r.x + 22, r.y + lift + 22, 7, 0, 7); g.stroke();
          txt(g, "$", r.x + 22, r.y + lift + 23, 10, "#92400e");
        }

        // ---- HUD: round dots + countdown ----
        for (i = 0; i < ROUNDS; i++) {
          g.fillStyle = i < round || (i === round && phase !== "play") ? "#f59e0b" :
                        i === round ? "#fde68a" : "rgba(255,255,255,.25)";
          g.beginPath(); g.arc(318 + i * 17, 26, i === round ? 6 : 4.5, 0, 7); g.fill();
        }
        txt(g, "bill " + (round + 1) + " / " + ROUNDS, 84, 26, 15, "#fde68a");
        txt(g, "right " + correct, 636, 26, 15, "#5eead4");
        var frac = phase === "play" ? clamp(tLeft / PER, 0, 1) : 0;
        g.fillStyle = "rgba(0,0,0,.6)"; rr(g, 160, 40, 400, 13, 6); g.fill();
        if (frac > 0.01) {
          g.fillStyle = tLeft < 1.2 ? "#ef4444" : tLeft < 2.2 ? "#f97316" : "#38bdf8";
          rr(g, 162, 42, 396 * frac, 9, 4); g.fill();
        }

        // particles + floaters
        for (i = 0; i < particles.length; i++) {
          var qp = particles[i];
          g.globalAlpha = clamp(qp.life * 1.7, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        for (i = 0; i < floaters.length; i++) {
          var fo = floaters[i];
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, fo.x, fo.y, 17, fo.col);
        }
        g.globalAlpha = 1;

        if (done) txt(g, "All settled — see your score below!", 360, 424, 16, "#fde68a");
        else if (phase !== "play")
          txt(g, "It was $" + bill.each + " each. Next bill coming up…", 360, 424, 15, "#99f6e4");
        else
          txt(g, "Food plus tip, divided by friends — tap the fair share.", 360, 424, 14.5, "rgba(204,251,241,.92)");
      }
    };
  }
});
