// GoofGig #650 — Load the Chairlift
// A tiny everyday gig, winter-holiday edition: you run the loading ramp
// at a little ski hill. Eight chairs swing past — send each waiting skier
// onto an empty seat the moment it lines up, and let the occupied chairs
// (a snowman, a penguin, a very large backpack) glide by untouched.
registerGame({
  n: 650,
  title: "Load the Chairlift",
  desc: "Eight chairs swing past the loading ramp. Send each skier onto an empty seat — and never into a snowman.",
  hint: "<b>Tap</b> the moment an <b>empty chair</b> lines up with the skier on the ramp to load them on. If the chair already has a passenger, <b>do not tap</b> — let it glide past. Chairs swing faster as the queue goes on.",
  grades: [
    ["Lift Legend", "Every skier seated like royalty. The snowman is jealous."],
    ["Ramp Royalty", "Smooth loading, barely a wobble. The queue applauds with mittens."],
    ["Steady Loader", "Mostly graceful. One skier is still finding snow in their collar."],
    ["Chair Dodger", "Several close calls and at least one undignified snowbank landing."],
    ["Ramp Wrecker", "The snowman has filed a formal complaint. Twice."],
  ],
  thumb: function (g) {
    g.fillStyle = "#0c2a4a"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#e8f4fc"; g.fillRect(0, 70, 300, 22);
    g.fillStyle = "#7fb2d9";
    g.beginPath(); g.moveTo(0, 70); g.lineTo(58, 26); g.lineTo(116, 70); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(196, 70); g.lineTo(256, 20); g.lineTo(300, 58); g.lineTo(300, 70); g.closePath(); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(46, 37); g.lineTo(58, 26); g.lineTo(70, 37); g.lineTo(62, 34); g.lineTo(58, 39); g.lineTo(53, 34); g.closePath(); g.fill();
    // cable + two chairs
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 14); g.lineTo(300, 14); g.stroke();
    function chair(cx, col) {
      g.strokeStyle = "#e2e8f0"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx, 14); g.lineTo(cx, 34); g.stroke();
      g.fillStyle = col; rr(g, cx - 20, 34, 40, 7, 3); g.fill();
      rr(g, cx - 20, 34, 6, 22, 3); g.fill();
      g.fillRect(cx - 20, 54, 40, 5);
    }
    chair(112, "#dc2626");
    // skier on the red chair
    g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(112, 30, 7, 0, 7); g.fill();
    g.fillStyle = "#2563eb"; rr(g, 105, 36, 14, 15, 5); g.fill();
    g.strokeStyle = "#1e293b"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(110, 50); g.lineTo(120, 58); g.moveTo(120, 58); g.lineTo(120, 68); g.stroke();
    g.strokeStyle = "#dc2626"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(108, 72); g.lineTo(136, 72); g.stroke();
    chair(212, "#0f766e");
    // snowman passenger
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(212, 42, 10, 0, 7); g.fill();
    g.beginPath(); g.arc(212, 28, 7, 0, 7); g.fill();
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(209, 27, 1.4, 0, 7); g.arc(215, 27, 1.4, 0, 7); g.fill();
    g.fillStyle = "#f97316";
    g.beginPath(); g.moveTo(212, 30); g.lineTo(222, 32); g.lineTo(212, 34); g.closePath(); g.fill();
    txt(g, "LOAD THE", 48, 30, 14, "#fde68a");
    txt(g, "CHAIRLIFT", 48, 48, 14, "#fde68a");
  },
  create: function (api) {
    var TOTAL = 8, CAP = 28, LOAD_X = 360;
    var done = false, t = 0, phase = "play", phaseT = 0;
    var particles = [], floaters = [], flakes = [];
    var seed = Math.random() * 10;
    for (var fi = 0; fi < 70; fi++) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H,
        r: 1 + Math.random() * 2.4, sp: 18 + Math.random() * 38, ph: Math.random() * 6.28 });
    }
    // chair sequence: first chair is always empty (gentle start), then a mix
    var kinds = ["empty", "snowman", "empty", "empty", "penguin", "empty", "backpack", "empty"];
    var emptyTotal = 5, fullTotal = 3;
    var chairIdx = -1, chair = null, gapT = 0.5;
    var boarded = 0, perfects = 0, patient = 0, crashes = 0, misses = 0;
    var qualitySum = 0, qualityCount = 0, chairPoints = 0, chairsDone = 0;
    var skierFall = 0;          // tumble animation timer for the waiting skier
    var queueCols = ["#2563eb", "#dc2626", "#7c3aed", "#059669", "#ea580c"];
    var queueHats = ["#f59e0b", "#facc15", "#38bdf8", "#f472b6", "#fde68a"];

    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 40 + Math.random() * 150;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
          life: 0.5 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3 });
      }
    }
    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.15 }); }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(chairPoints / TOTAL), 0, 100);
      var avgQ = qualityCount ? Math.round(qualitySum / qualityCount) : 0;
      api.finish({ score: score, rows: [
        { label: "Skiers loaded", value: clamp(Math.round(boarded / emptyTotal * 100), 0, 100),
          text: boarded + " of " + emptyTotal + " skiers seated", good: boarded >= 4 },
        { label: "Perfect seats", value: clamp(Math.round(perfects / emptyTotal * 100), 0, 100),
          text: perfects === 0 ? "no dead-center loadings" : perfects + (perfects === 1 ? " dead-center loading" : " dead-center loadings"),
          good: perfects >= 2 },
        { label: "Patient waits", value: clamp(Math.round(patient / fullTotal * 100), 0, 100),
          text: patient + " of " + fullTotal + " occupied chairs left in peace", good: patient >= 2 },
        { label: "Loading smoothness", value: clamp(avgQ, 0, 100),
          text: crashes === 0 && misses === 0 ? "not a single tumble" :
            (crashes + misses) + ((crashes + misses) === 1 ? " tumble" : " tumbles") + " on the ramp",
          good: avgQ >= 65 }
      ] });
    }
    function nextChair() {
      chairIdx++;
      if (chairIdx >= TOTAL) { chair = null; phase = "celebrate"; phaseT = 0; return; }
      chair = { kind: kinds[chairIdx], x: -80, resolved: false, rider: -1,
        speed: 205 + chairIdx * 24, swingPh: Math.random() * 6.28 };
    }
    function resolveChair(pts) {
      chair.resolved = true; chairPoints += pts; chairsDone++;
    }
    function tap() {
      if (done || phase !== "play" || !chair || chair.resolved) return;
      if (chair.x < 130) { blip(220, 0.07, "sine", 0.03); floater(LOAD_X, 250, "wait for it…", "#bae6fd"); return; }
      if (chair.x > 560) return;
      var d = Math.abs(chair.x - LOAD_X);
      if (chair.kind !== "empty") {
        crashes++; skierFall = 0.9; sndBad();
        burst(LOAD_X, 300, ["#ffffff", "#bae6fd", "#fca5a5"], 18);
        floater(LOAD_X, 238, chair.kind === "snowman" ? "into the snowman!" :
          chair.kind === "penguin" ? "the penguin objects!" : "that seat is taken!", "#fca5a5");
        resolveChair(0);
        return;
      }
      var q = clamp(Math.round(100 - d * 0.95), 0, 100);
      qualitySum += q; qualityCount++;
      if (d <= 95) {
        boarded++; chair.rider = boarded - 1;
        if (d <= 18) { perfects++; sndGood(); floater(LOAD_X, 238, "PERFECT SEAT!", "#5eead4"); }
        else if (d <= 48) { sndGood(); floater(LOAD_X, 238, "smooth!", "#a7f3d0"); }
        else { blip(520, 0.1, "triangle", 0.05); floater(LOAD_X, 238, "scraped on!", "#fde68a"); }
        burst(chair.x, 268, ["#ffffff", "#fde68a", "#5eead4"], d <= 18 ? 22 : 12);
        resolveChair(q);
      } else {
        misses++; skierFall = 0.9; sndBad();
        burst(LOAD_X, 330, ["#ffffff", "#bae6fd"], 16);
        floater(LOAD_X, 238, d > 0 && chair.x < LOAD_X ? "too early!" : "too late!", "#fca5a5");
        resolveChair(Math.round(q * 0.25));
      }
    }

    function drawSkier(g, x, y, coat, hat, opts) {
      // y = feet line; opts: {sit, fall, bob}
      g.save(); g.translate(x, y);
      if (opts.fall) g.rotate(-1.15 * opts.fall);
      var bob = opts.bob || 0;
      if (opts.sit) {
        // seated: torso up, thighs forward, shins down, skis dangling
        g.fillStyle = coat; rr(g, -11, -52 + bob, 22, 34, 8); g.fill();
        g.strokeStyle = "#1e293b"; g.lineWidth = 8; g.lineCap = "round";
        g.beginPath(); g.moveTo(-4, -20 + bob); g.lineTo(16, -16 + bob); g.stroke();
        g.beginPath(); g.moveTo(16, -16 + bob); g.lineTo(16, 8 + bob); g.stroke();
        g.strokeStyle = coat; g.lineWidth = 7;
        g.beginPath(); g.moveTo(6, -44 + bob); g.lineTo(18, -28 + bob); g.stroke();
        g.strokeStyle = "#dc2626"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(2, 14 + bob); g.lineTo(34, 14 + bob); g.stroke();
      } else {
        g.strokeStyle = "#1e293b"; g.lineWidth = 8; g.lineCap = "round";
        g.beginPath(); g.moveTo(-3, -34 + bob); g.lineTo(-7, -4); g.stroke();
        g.beginPath(); g.moveTo(4, -34 + bob); g.lineTo(9, -4); g.stroke();
        g.fillStyle = coat; rr(g, -12, -74 + bob, 24, 44, 9); g.fill();
        g.strokeStyle = coat; g.lineWidth = 7;
        g.beginPath(); g.moveTo(-9, -64 + bob); g.lineTo(-19, -40 + bob); g.stroke();
        g.beginPath(); g.moveTo(10, -64 + bob); g.lineTo(19, -42 + bob); g.stroke();
        // poles
        g.strokeStyle = "#94a3b8"; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(-19, -40 + bob); g.lineTo(-24, -2); g.stroke();
        g.beginPath(); g.moveTo(19, -42 + bob); g.lineTo(25, -2); g.stroke();
        // skis
        g.strokeStyle = "#dc2626"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(-22, 0); g.lineTo(20, 0); g.stroke();
        g.beginPath(); g.moveTo(-16, 5); g.lineTo(26, 5); g.stroke();
      }
      // head + hat + scarf
      var hy = opts.sit ? -64 + bob : -86 + bob;
      g.fillStyle = "#fcd9b8"; g.beginPath(); g.arc(0, hy, 11, 0, 7); g.fill();
      g.fillStyle = hat;
      g.beginPath(); g.arc(0, hy - 3, 11.5, Math.PI, 0); g.fill();
      g.fillRect(-12, hy - 5, 24, 5);
      g.beginPath(); g.arc(0, hy - 15, 4.5, 0, 7); g.fill();
      g.fillStyle = "#1e293b";
      g.beginPath(); g.arc(4, hy + 1, 1.7, 0, 7); g.fill();
      g.fillStyle = "#f472b6"; rr(g, -9, hy + 9, 18, 6, 3); g.fill();
      g.restore();
    }
    function drawPassenger(g, kind, x, y, now) {
      // x,y = seat center top
      if (kind === "snowman") {
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(x, y - 14, 19, 0, 7); g.fill();
        g.beginPath(); g.arc(x, y - 42, 13, 0, 7); g.fill();
        g.fillStyle = "#1e293b";
        g.beginPath(); g.arc(x - 4, y - 45, 2, 0, 7); g.arc(x + 5, y - 45, 2, 0, 7); g.fill();
        g.beginPath(); g.arc(x, y - 18, 2.4, 0, 7); g.arc(x, y - 8, 2.4, 0, 7); g.fill();
        g.fillStyle = "#f97316";
        g.beginPath(); g.moveTo(x + 2, y - 40); g.lineTo(x + 20, y - 37); g.lineTo(x + 2, y - 34); g.closePath(); g.fill();
        g.fillStyle = "#dc2626"; rr(g, x - 11, y - 32, 22, 7, 3); g.fill();
        g.strokeStyle = "#92400e"; g.lineWidth = 3.5; g.lineCap = "round";
        var wave = Math.sin(now * 5) * 6;
        g.beginPath(); g.moveTo(x + 16, y - 20); g.lineTo(x + 32, y - 34 + wave); g.stroke();
        g.beginPath(); g.moveTo(x - 16, y - 20); g.lineTo(x - 30, y - 8); g.stroke();
      } else if (kind === "penguin") {
        g.fillStyle = "#1e293b";
        g.beginPath(); g.ellipse(x, y - 24, 17, 26, 0, 0, 7); g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath(); g.ellipse(x + 2, y - 18, 11, 18, 0, 0, 7); g.fill();
        g.fillStyle = "#1e293b";
        g.beginPath(); g.arc(x - 4, y - 42, 2.2, 0, 7); g.arc(x + 6, y - 42, 2.2, 0, 7); g.fill();
        g.fillStyle = "#f59e0b";
        g.beginPath(); g.moveTo(x - 3, y - 37); g.lineTo(x + 6, y - 37); g.lineTo(x + 1, y - 31); g.closePath(); g.fill();
        g.beginPath(); g.ellipse(x - 8, y + 2, 8, 3.5, 0, 0, 7); g.ellipse(x + 10, y + 2, 8, 3.5, 0, 0, 7); g.fill();
        g.fillStyle = "#38bdf8"; rr(g, x - 10, y - 34, 21, 6, 3); g.fill();
        g.strokeStyle = "#1e293b"; g.lineWidth = 6; g.lineCap = "round";
        var flap = Math.sin(now * 7) * 7;
        g.beginPath(); g.moveTo(x - 15, y - 30); g.lineTo(x - 27, y - 16 + flap); g.stroke();
        g.beginPath(); g.moveTo(x + 16, y - 30); g.lineTo(x + 28, y - 16 - flap); g.stroke();
      } else { // backpack with skis sticking out
        g.fillStyle = "#b45309"; rr(g, x - 19, y - 52, 38, 52, 11); g.fill();
        g.fillStyle = "#92400e"; rr(g, x - 19, y - 52, 38, 14, 7); g.fill();
        rr(g, x - 12, y - 30, 24, 20, 6); g.fill();
        g.fillStyle = "#fde68a"; g.beginPath(); g.arc(x, y - 45, 4, 0, 7); g.fill();
        g.strokeStyle = "#0f766e"; g.lineWidth = 5; g.lineCap = "round";
        g.beginPath(); g.moveTo(x - 12, y - 48); g.lineTo(x - 20, y - 92); g.stroke();
        g.beginPath(); g.moveTo(x + 4, y - 48); g.lineTo(x + 2, y - 96); g.stroke();
        g.strokeStyle = "#94a3b8"; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(x + 14, y - 46); g.lineTo(x + 22, y - 86); g.stroke();
      }
    }

    return {
      status: function () {
        if (done) return "Lift closed for the day — see your score below!";
        if (phase === "celebrate") return "All chairs away. The mountain thanks you!";
        if (!chair) return "Next chair coming round the bullwheel…";
        if (chair.kind !== "empty" && !chair.resolved)
          return "That seat is taken — hands off, let it glide past!";
        return "Chair " + Math.min(chairIdx + 1, TOTAL) + " of " + TOTAL +
          " — tap when the empty seat lines up with the skier!";
      },
      down: function (p, now) { tap(); },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        for (var pi = particles.length - 1; pi >= 0; pi--) {
          var pt = particles[pi];
          pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
          if (pt.life <= 0) particles.splice(pi, 1);
        }
        for (var fi2 = floaters.length - 1; fi2 >= 0; fi2--) {
          floaters[fi2].life -= dt; floaters[fi2].y -= 26 * dt;
          if (floaters[fi2].life <= 0) floaters.splice(fi2, 1);
        }
        for (var si = 0; si < flakes.length; si++) {
          var fl = flakes[si];
          fl.y += fl.sp * dt; fl.x += Math.sin(now * 1.4 + fl.ph) * 14 * dt;
          if (fl.y > H + 4) { fl.y = -4; fl.x = Math.random() * W; }
        }
        if (skierFall > 0) skierFall -= dt;
        if (!done) {
          if (phase === "play") {
            t += dt;
            if (t >= CAP) fin();
            else if (!chair) {
              gapT -= dt;
              if (gapT <= 0) nextChair();
            } else {
              chair.x += chair.speed * dt;
              if (!chair.resolved && chair.x > 560) {
                if (chair.kind === "empty") {
                  misses++; sndBad();
                  floater(LOAD_X, 238, "it left without you!", "#fca5a5");
                  qualitySum += 0; qualityCount++;
                  resolveChair(5);
                } else {
                  patient++; sndGood();
                  floater(LOAD_X, 238, "good patience!", "#a7f3d0");
                  resolveChair(100);
                }
              }
              if (chair.x > 820) { chair = null; gapT = 0.35; }
            }
          } else {
            phaseT += dt;
            if (phaseT >= 0.9) fin();
          }
        }

        // ---- scene ----
        g.fillStyle = dark ? "#081a30" : "#0c2a4a"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#0d2748" : "#14406e"; g.fillRect(0, 120, W, 150);
        // moon + stars
        g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(652, 52, 17, 0, 7); g.fill();
        g.fillStyle = dark ? "#081a30" : "#0c2a4a"; g.beginPath(); g.arc(644, 46, 15, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.8)";
        for (var sti = 0; sti < 26; sti++) {
          g.beginPath();
          g.arc((sti * 97 + seed * 31) % W, 18 + (sti * 41) % 110, 1.5, 0, 7);
          g.fill();
        }
        // mountains
        g.fillStyle = "#3d6ea5";
        g.beginPath(); g.moveTo(-20, 330); g.lineTo(120, 150); g.lineTo(270, 330); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(430, 330); g.lineTo(600, 130); g.lineTo(750, 330); g.closePath(); g.fill();
        g.fillStyle = "#e8f4fc";
        g.beginPath(); g.moveTo(96, 186); g.lineTo(120, 150); g.lineTo(146, 188);
        g.lineTo(132, 180); g.lineTo(120, 192); g.lineTo(108, 180); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(572, 170); g.lineTo(600, 130); g.lineTo(630, 172);
        g.lineTo(614, 162); g.lineTo(600, 176); g.lineTo(586, 162); g.closePath(); g.fill();
        // pine trees
        function pine(x, y, s) {
          g.fillStyle = "#14532d";
          for (var ti = 0; ti < 3; ti++) {
            var wdt = (30 - ti * 7) * s, yy = y - ti * 20 * s;
            g.beginPath(); g.moveTo(x - wdt / 2, yy); g.lineTo(x, yy - 30 * s); g.lineTo(x + wdt / 2, yy); g.closePath(); g.fill();
          }
          g.fillStyle = "#ffffff";
          g.beginPath(); g.moveTo(x - 6 * s, y - 62 * s); g.lineTo(x, y - 70 * s); g.lineTo(x + 6 * s, y - 62 * s); g.closePath(); g.fill();
          g.fillStyle = "#78350f"; g.fillRect(x - 2.5 * s, y, 5 * s, 9 * s);
        }
        pine(52, 348, 1.15); pine(104, 356, 0.85); pine(636, 352, 1.05);
        pine(688, 358, 0.8); pine(586, 360, 0.65); pine(150, 362, 0.6);
        // snow ground + loading ramp
        g.fillStyle = "#e8f4fc"; g.fillRect(0, 348, W, 92);
        g.fillStyle = "rgba(125,178,217,.45)";
        g.beginPath(); g.ellipse(140, 412, 150, 16, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(600, 420, 170, 14, 0, 0, 7); g.fill();
        g.fillStyle = "#b45309"; rr(g, LOAD_X - 86, 344, 172, 14, 4); g.fill();
        g.fillStyle = "#92400e";
        for (var rxi = 0; rxi < 6; rxi++) g.fillRect(LOAD_X - 78 + rxi * 28, 344, 4, 14);
        // load zone guide
        var nearEmpty = chair && chair.kind === "empty" && !chair.resolved;
        g.fillStyle = nearEmpty ? "rgba(45,212,191,.16)" : "rgba(255,255,255,.07)";
        g.fillRect(LOAD_X - 34, 150, 68, 194);
        g.strokeStyle = nearEmpty ? "rgba(45,212,191,.75)" : "rgba(255,255,255,.3)";
        g.lineWidth = 2; g.setLineDash([7, 7]);
        g.beginPath(); g.moveTo(LOAD_X - 34, 150); g.lineTo(LOAD_X - 34, 344); g.stroke();
        g.beginPath(); g.moveTo(LOAD_X + 34, 150); g.lineTo(LOAD_X + 34, 344); g.stroke();
        g.setLineDash([]);
        txt(g, "LOAD HERE", LOAD_X, 138, 13, nearEmpty ? "#5eead4" : "rgba(226,232,240,.75)");

        // cable + towers
        g.strokeStyle = "#cbd5e1"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, 96); g.lineTo(W, 96); g.stroke();
        g.strokeStyle = "rgba(203,213,225,.4)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, 104); g.lineTo(W, 104); g.stroke();
        function tower(x) {
          g.strokeStyle = "#64748b"; g.lineWidth = 7; g.lineCap = "round";
          g.beginPath(); g.moveTo(x, 348); g.lineTo(x, 92); g.stroke();
          g.lineWidth = 6;
          g.beginPath(); g.moveTo(x - 34, 92); g.lineTo(x + 34, 92); g.stroke();
          g.fillStyle = "#334155";
          g.beginPath(); g.arc(x - 26, 99, 7, 0, 7); g.arc(x + 26, 99, 7, 0, 7); g.fill();
        }
        tower(66); tower(654);

        // queue of waiting skiers (left of ramp), next one on the ramp
        var waiting = emptyTotal - boarded;
        for (var qi = waiting - 1; qi >= 1; qi--) {
          var qx = LOAD_X - 118 - (qi - 1) * 52;
          if (qx > 24) drawSkier(g, qx, 356, queueCols[(boarded + qi) % 5],
            queueHats[(boarded + qi) % 5], { bob: Math.sin(now * 3 + qi * 1.7) * 1.6 });
        }
        if (waiting > 0 && phase === "play") {
          var fallAmt = skierFall > 0 ? Math.sin(clamp(skierFall / 0.9, 0, 1) * Math.PI) : 0;
          drawSkier(g, LOAD_X, 344, queueCols[boarded % 5], queueHats[boarded % 5],
            { fall: fallAmt, bob: fallAmt ? 0 : Math.sin(now * 4) * 1.4 });
        }

        // the chair
        if (chair) {
          var swing = Math.sin(now * 2.6 + chair.swingPh) * 0.07;
          var seatY = 268;
          g.save(); g.translate(chair.x, 96); g.rotate(swing);
          g.strokeStyle = "#e2e8f0"; g.lineWidth = 5; g.lineCap = "round";
          g.beginPath(); g.moveTo(0, 0); g.lineTo(0, seatY - 96 - 58); g.stroke();
          g.fillStyle = "#334155"; rr(g, -13, -8, 26, 14, 4); g.fill();
          // backrest + seat + footrest
          var chairCol = chair.kind === "empty" ? "#dc2626" : "#0f766e";
          g.fillStyle = chairCol;
          rr(g, -42, seatY - 96 - 64, 12, 66, 5); g.fill();
          rr(g, -42, seatY - 96 - 6, 84, 11, 5); g.fill();
          g.fillRect(-34, seatY - 96 + 34, 72, 6);
          g.strokeStyle = "#94a3b8"; g.lineWidth = 3.5;
          g.beginPath(); g.moveTo(30, seatY - 96 + 4); g.lineTo(30, seatY - 96 + 34); g.stroke();
          g.beginPath(); g.moveTo(-30, seatY - 96 + 4); g.lineTo(-30, seatY - 96 + 34); g.stroke();
          // safety bar
          g.strokeStyle = "rgba(226,232,240,.85)"; g.lineWidth = 4;
          g.beginPath(); g.moveTo(-36, seatY - 96 - 52); g.lineTo(36, seatY - 96 - 40); g.stroke();
          g.restore();
          // passenger / rider (drawn upright at seat)
          var px = chair.x + Math.sin(swing) * (seatY - 96);
          if (chair.kind !== "empty") drawPassenger(g, chair.kind, px, seatY, now);
          else if (chair.rider >= 0)
            drawSkier(g, px - 6, seatY + 16, queueCols[chair.rider % 5],
              queueHats[chair.rider % 5], { sit: true, bob: Math.sin(now * 5) * 1.2 });
          else if (!chair.resolved && chair.x > 130)
            txt(g, "EMPTY — TAP!", clamp(chair.x, 90, W - 90), 196, 15, "#5eead4");
          if (chair.kind !== "empty" && !chair.resolved && chair.x > 130)
            txt(g, "TAKEN — WAIT!", clamp(chair.x, 90, W - 90), 196, 15, "#fca5a5");
        }

        // HUD: chair pips + timer
        for (var hi = 0; hi < TOTAL; hi++) {
          g.fillStyle = hi < chairsDone ? "#2dd4bf" : "rgba(255,255,255,.22)";
          g.beginPath(); g.arc(38 + hi * 26, 40, 9, 0, 7); g.fill();
          if (hi < chairsDone) txt(g, "✓", 38 + hi * 26, 41, 11, "#042f2e");
        }
        txt(g, "seated " + boarded + "/" + emptyTotal, 300, 41, 15, "#bae6fd");
        var left = Math.max(0, CAP - t);
        g.fillStyle = "rgba(0,0,0,.4)"; rr(g, 470, 32, 170, 12, 6); g.fill();
        g.fillStyle = left < 6 ? "#ef4444" : "#38bdf8";
        rr(g, 472, 34, 166 * clamp(left / CAP, 0, 1), 8, 4); g.fill();
        txt(g, left.toFixed(0) + "s", 668, 40, 16, left < 6 ? "#f87171" : "#bae6fd");

        // snowfall
        g.fillStyle = "rgba(255,255,255,.85)";
        for (var fli = 0; fli < flakes.length; fli++) {
          g.beginPath(); g.arc(flakes[fli].x, flakes[fli].y, flakes[fli].r, 0, 7); g.fill();
        }
        // particles + floaters
        for (var qi2 = 0; qi2 < particles.length; qi2++) {
          var qp = particles[qi2];
          g.globalAlpha = clamp(qp.life * 1.7, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        for (var flo = 0; flo < floaters.length; flo++) {
          var fo = floaters[flo];
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, fo.x, fo.y, 17, fo.col);
        }
        g.globalAlpha = 1;

        if (phase === "celebrate") txt(g, "All chairs away — the mountain thanks you!", W / 2, 140, 20, "#5eead4");
        else if (done) txt(g, "Lift closed — see your score below!", W / 2, 140, 19, "#fde68a");
        else txt(g, "Tap to load an empty chair — never tap a taken one!", W / 2, 424, 15, "#0c2a4a");
      }
    };
  }
});
