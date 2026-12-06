// GoofGig #630 — Escalator Etiquette
// A tiny everyday gig: Weave up the escalator past the standers — no bumping, no apologies.
registerGame({
  n: 630,
  title: "Escalator Etiquette",
  desc: "Eight standers, one left lane, zero apologies left. Weave up the escalator without bumping a soul.",
  hint: "Move to steer. Slip past the standers on the <b>left</b> — bumping one costs you time and manners.",
  grades: [
    ["Lane Legend", "Eight clean passes and not a single sorry. The escalator salutes you."],
    ["Polite Pro", "Smooth, swift, and only mildly judged by the standers."],
    ["Casual Climber", "You got up there. A few shoulders were involved."],
    ["Shoulder Surfer", "The standers are filing a complaint with the mall."],
    ["Escalator Menace", "You rode up like a bowling ball. The handrail is scared of you."]
  ],
  thumb: function (g) {
    g.fillStyle = "#e2e8f0"; g.fillRect(0, 0, 300, 92);
    // escalator steps (diagonal bands)
    g.fillStyle = "#94a3b8";
    var i;
    for (i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(20 + i * 46, 92); g.lineTo(66 + i * 46, 92);
      g.lineTo(40 + i * 46, 30); g.lineTo(8 + i * 46, 30);
      g.fill();
    }
    // yellow safety line
    g.strokeStyle = "#facc15"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(14, 84); g.lineTo(282, 84); g.stroke();
    // handrail
    g.strokeStyle = "#334155"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(10, 26); g.lineTo(292, 26); g.stroke();
    // stander (tall figure, standing still)
    g.fillStyle = "#dc2626";
    g.beginPath(); g.arc(96, 44, 7, 0, 7); g.fill();
    g.fillRect(89, 51, 14, 22);
    // you (blue figure, walking past)
    g.fillStyle = "#2563eb";
    g.beginPath(); g.arc(196, 52, 7, 0, 7); g.fill();
    g.fillRect(189, 59, 14, 20);
    g.fillStyle = "#1e3a8a";
    g.fillRect(203, 66, 10, 8);
    txt(g, "ESCALATOR ETIQUETTE", 150, 88, 10, "#0f172a");
  },
  create: function (api) {
    var LIMIT = 20, TOTAL = 8, CLIMB_LEN = 1000, CLIMB_SPEED = 58;
    var PX = 360, PY = 330, HIT = 34, NEAR = 70;
    var t0 = -1, done = false;
    var px = 360, targetX = 360, hasPointer = false;
    var dist = 0, t = 0;
    var standers = [];
    var spawnAt = 0.8, spawned = 0;
    var passed = 0, bumps = 0, near = 0, streak = 0, bestStreak = 0;
    var stumble = 0, invuln = 0, shake = 0;
    var flash = 0, flashText = "", flashGood = true;
    var reachedTop = false;
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function spawnWave(tt) {
      var count = (spawned >= 3 && spawned + 1 < TOTAL && Math.random() < 0.45) ? 2 : 1;
      var x1 = 110 + Math.random() * 500;
      standers.push({ x: x1, y: -46, counted: false, wob: Math.random() * 6.28 });
      if (count === 2) {
        var x2 = 110 + Math.random() * 500;
        var tries = 0;
        while (Math.abs(x2 - x1) < 150 && tries < 8) { x2 = 110 + Math.random() * 500; tries++; }
        standers.push({ x: x2, y: -46, counted: false, wob: Math.random() * 6.28 });
      }
      spawned += count;
      spawnAt = tt + 1.15 + Math.random() * 0.3;
    }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(passed * 10 + (reachedTop ? 10 : 0) + (bumps === 0 ? 10 : 0) - bumps * 2), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Standers passed", value: clamp(Math.round(passed / TOTAL * 100), 0, 100), text: passed + " / " + TOTAL, good: passed >= 6 },
        { label: "Bumps", value: bumps === 0 ? 100 : Math.max(0, 100 - bumps * 25), text: bumps === 0 ? "none — smooth ride" : bumps + " bump" + (bumps > 1 ? "s" : ""), good: bumps === 0 },
        { label: "Best clean streak", value: clamp(Math.round(bestStreak / TOTAL * 100), 0, 100), text: bestStreak + " in a row", good: bestStreak >= 5 },
        { label: "Near misses", value: clamp(near * 34, 0, 100), text: near === 0 ? "no close calls" : near + " close call" + (near > 1 ? "s" : ""), good: near >= 2 },
        { label: "Top reached", value: reachedTop ? 100 : clamp(Math.round(dist / CLIMB_LEN * 100), 0, 100), text: reachedTop ? "Top reached!" : Math.round(dist) + " / " + CLIMB_LEN + " steps", good: reachedTop }
      ] });
    }
    return {
      status: function () {
        if (done) return reachedTop ? "Top reached — " + passed + " standers passed, " + bumps + " bump" + (bumps === 1 ? "" : "s") + "." : "Ride over — " + passed + " standers passed.";
        return "Passed " + passed + " / " + TOTAL + " · " + Math.max(0, Math.round(CLIMB_LEN - dist)) + " steps to go";
      },
      down: function (p, now) {
        el(now);
        if (done) return;
        hasPointer = true;
        targetX = clamp(p.x, 90, 630);
      },
      move: function (p, now) {
        el(now);
        if (done) return;
        hasPointer = true;
        targetX = clamp(p.x, 90, 630);
      },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        t = el(now);
        var dark = isDark();
        if (flash > 0) flash -= dt;
        if (stumble > 0) stumble -= dt;
        if (invuln > 0) invuln -= dt;
        if (shake > 0) shake -= dt;
        if (!done) {
          if (spawned < TOTAL && t >= spawnAt) spawnWave(t);
          var speed = stumble > 0 ? 0 : CLIMB_SPEED;
          dist += speed * dt;
          // steer toward pointer
          if (hasPointer) {
            var dx = targetX - px;
            var step = 520 * dt;
            px += clamp(dx, -step, step);
          }
          var i, s;
          for (i = standers.length - 1; i >= 0; i--) {
            s = standers[i];
            s.y += speed * dt;
            if (!s.counted && s.y >= PY) {
              s.counted = true;
              var ddx = Math.abs(s.x - px);
              if (ddx < HIT && invuln <= 0) {
                bumps++;
                streak = 0;
                stumble = 0.7; invuln = 1.2; shake = 0.35;
                flash = 0.9; flashText = "Sorry!"; flashGood = false;
                sndBad();
              } else {
                passed++;
                streak++;
                if (streak > bestStreak) bestStreak = streak;
                if (ddx < NEAR) { near++; }
                if (ddx < NEAR) {
                  flash = 0.7; flashText = "Threaded it!"; flashGood = true;
                } else {
                  flash = 0.5; flashText = "Clean pass!"; flashGood = true;
                }
                blip(760, 0.06); sndGood();
              }
            }
            if (s.y > 480) standers.splice(i, 1);
          }
          if (dist >= CLIMB_LEN) { reachedTop = true; fin(); }
          else if (t >= LIMIT) fin();
        }
        // --- draw ---
        var shx = 0, shy = 0;
        if (shake > 0) { shx = (Math.random() - 0.5) * 8; shy = (Math.random() - 0.5) * 8; }
        // mall wall
        g.fillStyle = dark ? "#1e293b" : "#f1f5f9"; g.fillRect(0, 0, W, H);
        // side walls / handrails
        g.fillStyle = dark ? "#0f172a" : "#cbd5e1"; g.fillRect(0, 0, 56, H);
        g.fillRect(W - 56, 0, 56, H);
        g.fillStyle = dark ? "#334155" : "#94a3b8"; g.fillRect(56, 0, 10, H);
        g.fillRect(W - 66, 0, 10, H);
        // escalator steps scrolling down
        var off = (dist % 44);
        var y, i2;
        for (i2 = -1; i2 < 12; i2++) {
          y = i2 * 44 + off;
          g.fillStyle = (i2 % 2 === 0) ? (dark ? "#475569" : "#e2e8f0") : (dark ? "#334155" : "#cbd5e1");
          g.fillRect(66, y, W - 132, 40);
          g.fillStyle = dark ? "#64748b" : "#94a3b8";
          g.fillRect(66, y + 40, W - 132, 4);
        }
        // yellow safety lines
        g.fillStyle = "#facc15";
        g.fillRect(70, 0, 5, H);
        g.fillRect(W - 75, 0, 5, H);
        // standers
        for (i2 = 0; i2 < standers.length; i2++) {
          var st = standers[i2];
          var bob = Math.sin(t * 2 + st.wob) * 1.5;
          var sx = st.x + shx, sy = st.y + bob + shy;
          g.fillStyle = "#dc2626";
          g.beginPath(); g.arc(sx, sy - 26, 10, 0, 7); g.fill();
          g.fillStyle = "#7f1d1d";
          g.beginPath(); g.arc(sx, sy - 26, 10, Math.PI, 0); g.fill();
          g.fillStyle = "#475569";
          rr(g, sx - 13, sy - 16, 26, 34, 6); g.fill();
          g.fillStyle = "#1e293b";
          g.fillRect(sx - 11, sy + 18, 9, 12);
          g.fillRect(sx + 2, sy + 18, 9, 12);
          // shopping bag
          g.fillStyle = "#f59e0b";
          g.fillRect(sx + 14, sy + 2, 12, 14);
        }
        // you
        var blink = invuln > 0 && Math.floor(t * 12) % 2 === 0;
        if (!blink) {
          var wob = hasPointer ? Math.sin(t * 9) * 4 : 0;
          g.fillStyle = "#2563eb";
          g.beginPath(); g.arc(px, PY - 26, 10, 0, 7); g.fill();
          g.fillStyle = "#1e3a8a";
          g.beginPath(); g.arc(px, PY - 26, 10, Math.PI, 0); g.fill();
          g.fillStyle = "#3b82f6";
          rr(g, px - 13, PY - 16, 26, 34, 6); g.fill();
          g.fillStyle = "#1e293b";
          g.fillRect(px - 11 + wob, PY + 18, 9, 12);
          g.fillRect(px + 2 - wob, PY + 18, 9, 12);
          // briefcase
          g.fillStyle = "#92400e";
          g.fillRect(px + 14, PY + 2, 13, 15);
          g.fillStyle = "#78350f";
          g.fillRect(px + 18, PY - 2, 5, 4);
        }
        // top landing
        g.fillStyle = dark ? "#14532d" : "#86efac";
        g.fillRect(66, 0, W - 132, 26);
        g.fillStyle = dark ? "#166534" : "#4ade80";
        g.fillRect(66, 22, W - 132, 4);
        txt(g, "TOP", 360, 18, 13, dark ? "#dcfce7" : "#14532d");
        // HUD
        txt(g, "Passed " + passed + " / " + TOTAL, 110, 46, 18, dark ? "#e2e8f0" : "#0f172a");
        txt(g, "Time " + Math.ceil(Math.max(0, LIMIT - t)) + "s", 610, 46, 18, dark ? "#e2e8f0" : "#0f172a");
        var left = Math.max(0, Math.round(CLIMB_LEN - dist));
        txt(g, left + " steps to the top", 360, 46, 15, dark ? "#cbd5e1" : "#475569");
        // progress bar
        g.fillStyle = dark ? "#334155" : "#e2e8f0";
        g.fillRect(240, 58, 240, 8);
        g.fillStyle = "#22c55e";
        g.fillRect(240, 58, 240 * clamp(dist / CLIMB_LEN, 0, 1), 8);
        if (flash > 0) {
          txt(g, flashText, 360, 150, 24, flashGood ? "#15803d" : "#dc2626");
        }
        if (!hasPointer && !done) {
          txt(g, "Move to steer — slip past on the left!", 360, 120, 17, dark ? "#e2e8f0" : "#334155");
        }
        if (done) {
          txt(g, reachedTop ? "Top reached — nicely done!" : "Time's up — ride over.", 360, 220, 20, dark ? "#e2e8f0" : "#0f172a");
        }
      }
    };
  }
});
