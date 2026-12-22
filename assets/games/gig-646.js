// GoofGig #646 — Double the Recipe
// A tiny everyday gig: the recipe serves two, but the whole family just
// showed up hungry. Scale every ingredient to the new headcount — halves,
// doubles, triples — before the pot boils over.
registerGame({
  n: 646,
  title: "Double the Recipe",
  desc: "The recipe serves two. The whole family just showed up hungry. Scale every ingredient to the new headcount before the pot boils over.",
  hint: "The card says how much feeds <b>2 people</b>. Tap the amount that feeds the <b>new headcount</b> — watch out, sometimes it's <b>half</b>, sometimes <b>triple</b>. Six ingredients, one very impatient pot.",
  grades: [
    ["Head Chef of the Family", "Every amount spot on, served hot. The cousins are asking for the recipe."],
    ["Confident Cook", "Barely a wobble. Dinner tastes like you meant it all along."],
    ["Home Kitchen Survivor", "Mostly right. A little extra sugar never hurt anybody. Much."],
    ["Generous Seasoner", "The pot is full. Whether it's edible is a separate question."],
    ["Takeout, Anyone?", "The family has quietly ordered pizza. No hard feelings. Probably."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fef3c7"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#fde68a"; g.fillRect(0, 66, 300, 26);
    // recipe card
    g.fillStyle = "#fffbeb"; rr(g, 18, 14, 104, 64, 7); g.fill();
    g.strokeStyle = "#d97706"; g.lineWidth = 2; rr(g, 18, 14, 104, 64, 7); g.stroke();
    g.strokeStyle = "rgba(217,119,6,.45)"; g.lineWidth = 3; g.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(30, 34 + i * 14); g.lineTo(30 + 62 - i * 14, 34 + i * 14); g.stroke();
    }
    g.lineCap = "butt";
    txt(g, "FOR 2", 70, 24, 11, "#92400e");
    // arrow
    g.strokeStyle = "#dc2626"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(130, 46); g.lineTo(158, 46); g.stroke(); g.lineCap = "butt";
    g.fillStyle = "#dc2626";
    g.beginPath(); g.moveTo(170, 46); g.lineTo(156, 37); g.lineTo(156, 55); g.closePath(); g.fill();
    txt(g, "x3", 146, 28, 14, "#dc2626");
    // pot
    g.fillStyle = "#475569"; rr(g, 188, 40, 88, 40, 9); g.fill();
    g.fillStyle = "#64748b"; g.fillRect(184, 34, 96, 10);
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.ellipse(232, 36, 40, 6, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(100,116,139,.75)"; g.lineWidth = 3; g.lineCap = "round";
    for (var s = 0; s < 3; s++) {
      g.beginPath();
      g.moveTo(208 + s * 24, 28);
      g.quadraticCurveTo(202 + s * 24, 18, 210 + s * 24, 9);
      g.stroke();
    }
    g.lineCap = "butt";
    txt(g, "DOUBLE THE RECIPE", 150, 86, 11, "#92400e");
  },
  create: function (api) {
    var ROUNDS = 6, TIMEOUT = 28;
    var done = false, t = 0;
    var round = 0, correct = 0, answered = 0, answerTime = 0;
    var phase = "ask"; // ask | show
    var showT = 0, picked = -1, roundStart = 0;
    var flash = "", flashGood = true;
    var steam = [];
    for (var si = 0; si < 22; si++) steam.push({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 7, v: 0.25 + Math.random() * 0.4 });

    var POOL = [
      { name: "flour", unit: "cups", kind: "sack", col: "#f5e6c8", accent: "#b45309" },
      { name: "sugar", unit: "spoons", kind: "bowl", col: "#ffffff", accent: "#db2777" },
      { name: "milk", unit: "cups", kind: "bottle", col: "#eff6ff", accent: "#2563eb" },
      { name: "butter", unit: "spoons", kind: "butter", col: "#fde68a", accent: "#d97706" },
      { name: "cocoa", unit: "spoons", kind: "tin", col: "#78350f", accent: "#f59e0b" },
      { name: "honey", unit: "spoons", kind: "jar", col: "#f59e0b", accent: "#92400e" },
      { name: "rice", unit: "cups", kind: "bowl", col: "#fef9c3", accent: "#65a30d" },
      { name: "oats", unit: "cups", kind: "sack", col: "#e7d8b7", accent: "#78716c" }
    ];
    var MULTS = [2, 3, 0.5, 4, 1.5, 2.5];
    // shuffle pool + multipliers so every run differs
    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }
    var order = shuffle(POOL.slice()).slice(0, ROUNDS);
    var mults = shuffle(MULTS.slice());
    var cur = null;

    function fmt(v) {
      var r = Math.round(v * 10) / 10;
      return (r % 1 === 0) ? String(Math.round(r)) : String(r);
    }

    function makeRound() {
      var ing = order[round];
      var base = 2 + Math.floor(Math.random() * 5); // 2..6 for two people
      var mult = mults[round];
      var answer = base * mult;
      var step = Math.max(0.5, base * 0.5);
      var cand = [answer + step, answer - step, answer + base, answer * 1.5,
                  answer - base, answer + 2 * step, answer / 2, answer + 1];
      shuffle(cand);
      var opts = [answer];
      for (var i = 0; i < cand.length && opts.length < 4; i++) {
        var c = Math.round(cand[i] * 2) / 2;
        if (c <= 0) continue;
        var dup = false;
        for (var k = 0; k < opts.length; k++) if (opts[k] === c) dup = true;
        if (!dup) opts.push(c);
      }
      var guard = 1;
      while (opts.length < 4) { opts.push(answer + step * (2 + guard)); guard++; }
      shuffle(opts);
      cur = { ing: ing, base: base, mult: mult, people: Math.round(2 * mult),
              answer: answer, opts: opts };
      phase = "ask"; picked = -1; roundStart = t;
    }
    makeRound();

    function optRect(i) { return { x: 52 + i * 162, y: 318, w: 146, h: 76 }; }

    function fin() {
      if (done) return; done = true;
      var acc = correct / ROUNDS;
      var speed = 0;
      if (answered > 0) {
        var avg = answerTime / answered;
        speed = clamp((4.5 - avg) / 3.3, 0, 1) * (answered / ROUNDS);
      }
      var score = clamp(Math.round(acc * 75 + speed * 25), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Ingredients scaled right", value: clamp(acc * 100, 0, 100),
          text: correct + " of " + ROUNDS + " amounts exactly right", good: correct >= 4 },
        { label: "Kitchen speed", value: clamp(speed * 100, 0, 100),
          text: answered ? "Answered in " + (answerTime / answered).toFixed(1) + "s each on average" : "The pot boiled over untouched",
          good: speed >= 0.5 },
        { label: "Family fed", value: clamp((answered / ROUNDS) * 100, 0, 100),
          text: answered === ROUNDS ? "All six ingredients made it into the pot" : answered + " of " + ROUNDS + " ingredients got decided",
          good: answered === ROUNDS }
      ] });
    }

    function pick(i) {
      if (done || phase !== "ask" || !cur) return;
      picked = i; answered++;
      answerTime += Math.max(0.2, t - roundStart);
      if (cur.opts[i] === cur.answer) {
        correct++;
        flash = ["Exactly right!", "Perfect measure!", "The pot approves!", "Spot on, chef!"][round % 4];
        flashGood = true; sndGood();
      } else {
        flash = "It needed " + fmt(cur.answer) + " " + cur.ing.unit + "!";
        flashGood = false; sndBad();
      }
      phase = "show"; showT = 0;
    }

    function drawIngredient(g, ing, x, y, s) {
      // simple, readable kitchen icons centred on (x, y), roughly s px tall
      if (ing.kind === "sack") {
        g.fillStyle = ing.col; rr(g, x - s * 0.34, y - s * 0.28, s * 0.68, s * 0.72, 8); g.fill();
        g.fillStyle = ing.accent; g.fillRect(x - s * 0.34, y - s * 0.28, s * 0.68, s * 0.14);
        g.strokeStyle = ing.accent; g.lineWidth = 3;
        g.beginPath(); g.arc(x, y + s * 0.14, s * 0.17, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(x, y + s * 0.3); g.lineTo(x, y - s * 0.02); g.stroke();
      } else if (ing.kind === "bowl") {
        g.fillStyle = ing.col;
        g.beginPath(); g.ellipse(x, y - s * 0.08, s * 0.4, s * 0.2, 0, 0, 7); g.fill();
        g.fillStyle = ing.accent;
        g.beginPath();
        g.moveTo(x - s * 0.46, y - s * 0.04);
        g.quadraticCurveTo(x, y + s * 0.58, x + s * 0.46, y - s * 0.04);
        g.closePath(); g.fill();
        g.fillStyle = "rgba(255,255,255,.55)";
        g.beginPath(); g.ellipse(x - s * 0.16, y + s * 0.16, s * 0.13, s * 0.06, -0.5, 0, 7); g.fill();
      } else if (ing.kind === "bottle") {
        g.fillStyle = ing.col; rr(g, x - s * 0.24, y - s * 0.22, s * 0.48, s * 0.66, 9); g.fill();
        g.fillRect(x - s * 0.13, y - s * 0.44, s * 0.26, s * 0.26);
        g.fillStyle = ing.accent; g.fillRect(x - s * 0.15, y - s * 0.52, s * 0.3, s * 0.1);
        g.fillRect(x - s * 0.24, y + s * 0.02, s * 0.48, s * 0.2);
        txt(g, "MILK", x, y + s * 0.12, Math.max(10, s * 0.13), "#ffffff");
      } else if (ing.kind === "butter") {
        g.fillStyle = "#e0f2fe"; rr(g, x - s * 0.5, y + s * 0.26, s, s * 0.12, 5); g.fill();
        g.fillStyle = ing.col; rr(g, x - s * 0.38, y - s * 0.16, s * 0.76, s * 0.44, 7); g.fill();
        g.fillStyle = "#fef3c7"; rr(g, x - s * 0.38, y - s * 0.16, s * 0.76, s * 0.16, 7); g.fill();
        g.fillStyle = ing.accent;
        g.beginPath(); g.arc(x + s * 0.42, y - s * 0.3, s * 0.09, 0, 7); g.fill();
      } else if (ing.kind === "tin") {
        g.fillStyle = ing.col; rr(g, x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.86, 7); g.fill();
        g.fillStyle = "#a16207"; g.fillRect(x - s * 0.3, y - s * 0.42, s * 0.6, s * 0.12);
        g.fillStyle = ing.accent; rr(g, x - s * 0.3, y - s * 0.08, s * 0.6, s * 0.3, 3); g.fill();
        txt(g, "COCOA", x, y + s * 0.07, Math.max(10, s * 0.14), "#451a03");
      } else { // honey jar
        g.fillStyle = ing.col; rr(g, x - s * 0.3, y - s * 0.24, s * 0.6, s * 0.68, 12); g.fill();
        g.fillStyle = "rgba(255,255,255,.45)"; rr(g, x - s * 0.2, y - s * 0.14, s * 0.14, s * 0.48, 6); g.fill();
        g.fillStyle = ing.accent; g.fillRect(x - s * 0.24, y - s * 0.42, s * 0.48, s * 0.14);
        g.strokeStyle = "#92400e"; g.lineWidth = 4; g.lineCap = "round";
        g.beginPath(); g.moveTo(x + s * 0.3, y - s * 0.52); g.lineTo(x + s * 0.08, y - s * 0.2); g.stroke();
        g.lineCap = "butt";
        g.fillStyle = "#fbbf24";
        g.beginPath(); g.arc(x + s * 0.05, y - s * 0.16, s * 0.1, 0, 7); g.fill();
      }
    }

    return {
      status: function () {
        if (done) return "Dinner is served — see your score below!";
        return "Ingredient " + (round + 1) + " of " + ROUNDS + ": scale the " +
          cur.ing.name + " for " + cur.people + (cur.people === 1 ? " person." : " people.");
      },
      down: function (p, now) {
        if (done || phase !== "ask") return;
        for (var i = 0; i < 4; i++) {
          var r = optRect(i);
          if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { pick(i); return; }
        }
      },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          if (phase === "show") {
            showT += dt;
            if (showT > 0.75) {
              round++;
              if (round >= ROUNDS) fin(); else makeRound();
            }
          }
          if (!done && t >= TIMEOUT) fin();
        }

        // kitchen backdrop
        g.fillStyle = dark ? "#292018" : "#fef3c7"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#3a2c1e" : "#fde68a"; g.fillRect(0, 286, W, H - 286);
        g.fillStyle = dark ? "rgba(255,255,255,.05)" : "rgba(180,83,9,.08)";
        for (var tile = 0; tile < 12; tile++) g.fillRect(tile * 62, 0, 2, 286);
        g.fillRect(0, 92, W, 2); g.fillRect(0, 188, W, 2);
        // window with evening sky
        g.fillStyle = dark ? "#1e3a5f" : "#bae6fd"; rr(g, 556, 52, 124, 96, 8); g.fill();
        g.strokeStyle = dark ? "#57534e" : "#b45309"; g.lineWidth = 6; rr(g, 556, 52, 124, 96, 8); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(618, 52); g.lineTo(618, 148); g.stroke();
        g.beginPath(); g.moveTo(556, 100); g.lineTo(680, 100); g.stroke();
        g.fillStyle = "#fef9c3";
        g.beginPath(); g.arc(646, 76, 13, 0, 7); g.fill();
        g.fillStyle = dark ? "#1e3a5f" : "#bae6fd";
        g.beginPath(); g.arc(654, 71, 11, 0, 7); g.fill();

        // header: round pips + timer
        txt(g, "Ingredient " + Math.min(round + 1, ROUNDS) + " / " + ROUNDS, 28, 30, 18,
            dark ? "#fde68a" : "#92400e", "left");
        for (var pip = 0; pip < ROUNDS; pip++) {
          g.fillStyle = pip < correct ? "#16a34a" : pip < answered ? "#dc2626" :
            pip === round && !done ? "#d97706" : "rgba(120,113,108,.4)";
          g.beginPath(); g.arc(196 + pip * 26, 30, 8, 0, 7); g.fill();
        }
        var left = clamp(1 - t / TIMEOUT, 0, 1);
        g.fillStyle = "rgba(120,113,108,.35)"; rr(g, 392, 20, 150, 14, 7); g.fill();
        g.fillStyle = left < 0.25 ? "#dc2626" : "#d97706";
        if (left > 0.02) { rr(g, 392, 20, Math.max(14, 150 * left), 14, 7); g.fill(); }
        txt(g, Math.max(0, Math.ceil(TIMEOUT - t)) + "s", 556, 28, 16,
            dark ? "#fde68a" : "#92400e", "left");

        // recipe card (left)
        g.fillStyle = "rgba(120,53,15,.18)"; rr(g, 46, 72, 292, 196, 14); g.fill();
        g.fillStyle = dark ? "#fff7e0" : "#fffbeb"; rr(g, 40, 64, 292, 196, 14); g.fill();
        g.strokeStyle = "#d97706"; g.lineWidth = 3; rr(g, 40, 64, 292, 196, 14); g.stroke();
        g.fillStyle = "#dc2626";
        g.beginPath(); g.arc(186, 64, 9, 0, 7); g.fill();
        txt(g, "RECIPE FOR 2", 186, 92, 17, "#92400e");
        drawIngredient(g, cur.ing, 112, 164, 104);
        txt(g, fmt(cur.base) + " " + cur.ing.unit, 238, 142, 34, "#78350f");
        txt(g, "of " + cur.ing.name, 238, 178, 21, "#b45309");
        g.strokeStyle = "rgba(217,119,6,.4)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(64, 224); g.lineTo(308, 224); g.stroke();
        txt(g, "one serving each, no seconds", 186, 242, 13, "#a8a29e");

        // hungry family + pot (right)
        var faces = Math.min(cur.people, 8);
        var fGap = faces > 4 ? 27 : 44, fR = faces > 4 ? 12 : 15;
        for (var f = 0; f < faces; f++) {
          var fx = 460 + (f - (faces - 1) / 2) * fGap, fy = 84;
          var bob = Math.sin(now * 3 + f * 1.3) * 2.5;
          g.fillStyle = ["#fcd9b8", "#e8b48c", "#c68642", "#8d5524"][f % 4];
          g.beginPath(); g.arc(fx, fy + bob, fR, 0, 7); g.fill();
          g.fillStyle = ["#292524", "#78350f", "#a16207", "#57534e"][f % 4];
          g.beginPath(); g.arc(fx, fy - 5 + bob, fR, Math.PI, 0); g.fill();
          g.fillStyle = "#292524";
          g.beginPath(); g.arc(fx - 5, fy + 1 + bob, 1.8, 0, 7); g.fill();
          g.beginPath(); g.arc(fx + 5, fy + 1 + bob, 1.8, 0, 7); g.fill();
          g.strokeStyle = "#292524"; g.lineWidth = 2;
          g.beginPath(); g.arc(fx, fy + 10 + bob, 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        }
        txt(g, cur.people === 1 ? "just 1 person tonight" :
          cur.people + " hungry people!", 455, 122, 20, dark ? "#fde68a" : "#92400e");
        var multTxt = cur.mult === 0.5 ? "HALF the recipe" :
          cur.mult === 1.5 ? "one and a half times" :
          cur.mult === 2 ? "DOUBLE it" :
          cur.mult === 2.5 ? "two and a half times" :
          cur.mult === 3 ? "TRIPLE it" : "FOUR times as much";
        txt(g, multTxt, 455, 148, 16, "#dc2626");

        // the impatient pot
        var boil = 0.5 + (answered / ROUNDS) * 0.9 + Math.sin(now * 6) * 0.08;
        g.fillStyle = "#334155"; rr(g, 388, 196, 168, 74, 14); g.fill();
        g.fillStyle = "#475569"; g.fillRect(380, 188, 184, 14);
        g.strokeStyle = "#334155"; g.lineWidth = 7; g.lineCap = "round";
        g.beginPath(); g.moveTo(388, 216); g.lineTo(368, 216); g.stroke();
        g.beginPath(); g.moveTo(556, 216); g.lineTo(576, 216); g.stroke();
        g.lineCap = "butt";
        g.fillStyle = "#f59e0b";
        g.beginPath(); g.ellipse(472, 190, 82, 10, 0, 0, 7); g.fill();
        g.fillStyle = "#fbbf24";
        for (var b = 0; b < 7; b++) {
          var bx = 412 + b * 20 + Math.sin(now * 5 + b * 2.1) * 3;
          var br = (3 + (b % 3) * 2) * boil;
          g.beginPath(); g.arc(bx, 188 - Math.abs(Math.sin(now * 4 + b)) * 5 * boil, br, 0, 7); g.fill();
        }
        // steam
        g.strokeStyle = dark ? "rgba(231,229,228,.5)" : "rgba(120,113,108,.55)";
        g.lineWidth = 4; g.lineCap = "round";
        for (var st = 0; st < 3; st++) {
          var sx = 432 + st * 40 + Math.sin(now * 2.2 + st * 2) * 6;
          g.beginPath();
          g.moveTo(sx, 178);
          g.quadraticCurveTo(sx - 9, 162, sx + 2, 146 - boil * 8);
          g.stroke();
        }
        g.lineCap = "butt";
        // stove flames
        for (var fl = 0; fl < 5; fl++) {
          var flx = 412 + fl * 30, flh = 12 + Math.sin(now * 11 + fl * 1.7) * 4;
          g.fillStyle = fl % 2 ? "#f97316" : "#2563eb";
          g.beginPath();
          g.moveTo(flx - 8, 286); g.lineTo(flx, 286 - flh); g.lineTo(flx + 8, 286);
          g.closePath(); g.fill();
        }

        // question + flash
        if (phase === "show" && flash) {
          txt(g, flash, W / 2, 300, 22, flashGood ? "#15803d" : "#dc2626");
        } else {
          txt(g, "How much " + cur.ing.name + " for " + cur.people +
            (cur.people === 1 ? " person?" : " people?"),
            W / 2, 300, 22, dark ? "#fde68a" : "#78350f");
        }

        // answer jugs
        for (var i = 0; i < 4; i++) {
          var r = optRect(i);
          var isRight = cur.opts[i] === cur.answer;
          var bg = dark ? "#44403c" : "#ffffff";
          var edge = "#d97706";
          if (phase === "show" && isRight) { bg = "#bbf7d0"; edge = "#16a34a"; }
          else if (phase === "show" && i === picked) { bg = "#fecaca"; edge = "#dc2626"; }
          g.fillStyle = "rgba(120,53,15,.16)"; rr(g, r.x + 3, r.y + 5, r.w, r.h, 14); g.fill();
          g.fillStyle = bg; rr(g, r.x, r.y, r.w, r.h, 14); g.fill();
          g.strokeStyle = edge; g.lineWidth = phase === "show" && (isRight || i === picked) ? 4 : 2.5;
          rr(g, r.x, r.y, r.w, r.h, 14); g.stroke();
          // measuring jug ticks
          g.strokeStyle = "rgba(120,113,108,.5)"; g.lineWidth = 2;
          for (var tk = 0; tk < 3; tk++) {
            g.beginPath();
            g.moveTo(r.x + 14, r.y + 18 + tk * 16);
            g.lineTo(r.x + 28 - tk * 4, r.y + 18 + tk * 16);
            g.stroke();
          }
          txt(g, fmt(cur.opts[i]), r.x + r.w / 2 + 8, r.y + 32, 32,
              dark && phase !== "show" ? "#fde68a" : "#78350f");
          txt(g, cur.ing.unit, r.x + r.w / 2 + 8, r.y + 60, 15, "#b45309");
          if (phase === "show" && isRight) {
            g.strokeStyle = "#16a34a"; g.lineWidth = 5; g.lineCap = "round";
            g.beginPath();
            g.moveTo(r.x + r.w - 34, r.y + 22);
            g.lineTo(r.x + r.w - 24, r.y + 32);
            g.lineTo(r.x + r.w - 10, r.y + 12);
            g.stroke(); g.lineCap = "butt";
          }
        }
      }
    };
  }
});
