// GoofGig #631 — Hold the Lantern
// A tiny everyday gig: Cup your hands around a paper lantern and keep its flame alive through the night wind.
registerGame({
  n: 631,
  title: "Hold the Lantern",
  desc: "A paper lantern, a night wind, one small flame. Shield it through every gust.",
  hint: "Hold to cup your hands around the lantern and shield the flame. Let go to rest your grip — but never during a gust!",
  grades: [
    ["Lantern Keeper", "Twenty seconds of wind, and the flame never even blinked. The festival salutes you."],
    ["Steady Hands", "A few nervous flickers, but the light stayed lit. Nicely shielded."],
    ["Wind Whisperer", "The flame wobbled, dipped, and somehow survived your watch."],
    ["Flicker Guard", "You shielded when you remembered to. The wind remembers the rest."],
    ["Candle in the Storm", "The flame went out and took the festival mood with it."]
  ],
  thumb: function (g) {
    g.fillStyle = "#0f172a"; g.fillRect(0, 0, 300, 92);
    // stars
    g.fillStyle = "#fde68a";
    g.fillRect(30, 14, 2, 2); g.fillRect(90, 8, 2, 2); g.fillRect(210, 12, 2, 2);
    g.fillRect(260, 20, 2, 2); g.fillRect(150, 6, 2, 2); g.fillRect(60, 26, 2, 2);
    // moon
    g.fillStyle = "#fef3c7";
    g.beginPath(); g.arc(252, 22, 10, 0, 7); g.fill();
    // wind streaks
    g.strokeStyle = "#64748b"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(8, 30); g.lineTo(70, 30); g.stroke();
    g.beginPath(); g.moveTo(230, 46); g.lineTo(292, 46); g.stroke();
    // lantern
    g.fillStyle = "#dc2626";
    g.beginPath(); g.ellipse(150, 52, 34, 26, 0, 0, 7); g.fill();
    g.fillStyle = "#f59e0b";
    g.fillRect(138, 28, 24, 5);
    g.fillRect(138, 71, 24, 5);
    g.fillStyle = "#fbbf24";
    g.beginPath(); g.arc(150, 52, 7, 0, 7); g.fill();
    // flame glow
    g.fillStyle = "#fde68a";
    g.beginPath(); g.arc(150, 52, 3, 0, 7); g.fill();
    // tassel
    g.strokeStyle = "#f59e0b"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(150, 76); g.lineTo(150, 86); g.stroke();
    // cupping hands
    g.fillStyle = "#f2c89b";
    g.beginPath(); g.ellipse(112, 54, 8, 16, 0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(188, 54, 8, 16, -0.4, 0, 7); g.fill();
    txt(g, "HOLD THE LANTERN", 150, 88, 10, "#e2e8f0");
  },
  create: function (api) {
    var LIMIT = 20;
    var GUSTS = [
      { start: 2.5, end: 5.0, s: 1.0 },
      { start: 7.0, end: 9.5, s: 1.2 },
      { start: 11.5, end: 13.5, s: 1.0 },
      { start: 15.0, end: 18.0, s: 1.4 }
    ];
    var t0 = -1, done = false;
    var t = 0;
    var flame = 70, grip = 100, minFlame = 70;
    var holding = false, hasPointer = false;
    var heldTime = 0, warned = false, gustDone = 0;
    var flameOut = false;
    var leaves = [];
    var i;
    for (i = 0; i < 14; i++) {
      leaves.push({ x: Math.random() * 720, y: 40 + Math.random() * 360, s: 0.6 + Math.random() * 0.8, ph: Math.random() * 6.28 });
    }
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function gustAt(tt) {
      var k;
      for (k = 0; k < GUSTS.length; k++) {
        if (tt >= GUSTS[k].start && tt < GUSTS[k].end) return GUSTS[k].s;
      }
      return 0;
    }
    function warnAt(tt) {
      var k;
      for (k = 0; k < GUSTS.length; k++) {
        if (tt >= GUSTS[k].start - 1 && tt < GUSTS[k].start) return true;
      }
      return false;
    }
    function gustsDone(tt) {
      var c = 0, k;
      for (k = 0; k < GUSTS.length; k++) { if (tt >= GUSTS[k].end) c++; }
      return c;
    }
    function fin() {
      if (done) return; done = true;
      var gd = gustsDone(t);
      var score = clamp(Math.round(flame * 0.5 + (t / LIMIT) * 50), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Final flame", value: clamp(Math.round(flame), 0, 100), text: Math.round(flame) + "%", good: flame >= 60 },
        { label: "Gusts weathered", value: clamp(Math.round(gd / GUSTS.length * 100), 0, 100), text: gd + " / " + GUSTS.length, good: gd >= 3 },
        { label: "Time survived", value: clamp(Math.round(t / LIMIT * 100), 0, 100), text: Math.round(t) + "s / " + LIMIT + "s", good: t >= LIMIT - 0.5 },
        { label: "Shield time", value: clamp(Math.round(heldTime / 10 * 100), 0, 100), text: Math.round(heldTime) + "s holding", good: heldTime >= 6 },
        { label: "Closest call", value: clamp(Math.round(minFlame), 0, 100), text: "lowest flame " + Math.round(minFlame) + "%", good: minFlame >= 25 }
      ] });
    }
    return {
      status: function () {
        if (done) return flameOut ? "The flame went out after " + Math.round(t) + "s." : "The lantern survived the night!";
        return "Flame " + Math.round(flame) + "% · Gust " + gustsDone(t) + " / " + GUSTS.length + " · " + Math.ceil(Math.max(0, LIMIT - t)) + "s left";
      },
      down: function (p, now) {
        el(now);
        if (done) return;
        hasPointer = true;
        holding = true;
      },
      move: function (p, now) {
        el(now);
        if (done) return;
        hasPointer = true;
      },
      up: function (p, now) {
        if (done) return;
        holding = false;
      },
      draw: function (g, dt, now) {
        t = el(now);
        var dark = isDark();
        var gs = gustAt(t), warn = warnAt(t);
        if (!done) {
          if (holding) {
            heldTime += dt;
            grip = Math.max(0, grip - 30 * dt);
            if (grip <= 0) holding = false;
            flame = Math.min(100, flame + 14 * dt);
          } else {
            grip = Math.min(100, grip + 35 * dt);
            flame -= (gs > 0 ? 20 * gs : 4) * dt;
          }
          if (flame < minFlame) minFlame = Math.max(0, flame);
          if (flame <= 0) { flame = 0; flameOut = true; fin(); }
          var gd = gustsDone(t);
          if (gd > gustDone) { gustDone = gd; blip(880, 0.08); sndGood(); }
          if (t >= LIMIT) fin();
        }
        // --- draw ---
        // night sky
        g.fillStyle = dark ? "#0b1220" : "#1e293b"; g.fillRect(0, 0, W, H);
        // stars
        var si;
        g.fillStyle = "#fde68a";
        for (si = 0; si < 40; si++) {
          var sx = (si * 173) % 720, sy = (si * 97) % 180;
          var tw = 0.5 + 0.5 * Math.sin(t * 2 + si * 1.7);
          g.globalAlpha = 0.35 + 0.65 * tw;
          g.fillRect(sx, sy, 2, 2);
        }
        g.globalAlpha = 1;
        // moon
        g.fillStyle = "#fef3c7";
        g.beginPath(); g.arc(640, 56, 26, 0, 7); g.fill();
        g.fillStyle = dark ? "#0b1220" : "#1e293b";
        g.beginPath(); g.arc(630, 50, 22, 0, 7); g.fill();
        // distant rooftops
        g.fillStyle = dark ? "#111827" : "#0f172a";
        g.fillRect(0, 380, 180, 60);
        g.fillRect(540, 380, 180, 60);
        g.fillStyle = "#fbbf24";
        g.fillRect(40, 400, 8, 10); g.fillRect(90, 396, 8, 10);
        g.fillRect(580, 400, 8, 10); g.fillRect(640, 394, 8, 10);
        // wind streaks + leaves
        var li, lx;
        if (gs > 0 || warn) {
          g.strokeStyle = "rgba(148,163,184,0.7)";
          g.lineWidth = 2;
          for (li = 0; li < 6; li++) {
            var wy = 60 + li * 55 + Math.sin(t * 3 + li) * 8;
            var wx = ((t * (260 + li * 60) + li * 130) % 820) - 50;
            g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 70 + gs * 30, wy); g.stroke();
          }
          for (li = 0; li < leaves.length; li++) {
            var lf = leaves[li];
            lx = ((lf.x + t * (180 + lf.s * 120)) % 780) - 30;
            var ly = lf.y + Math.sin(t * 4 + lf.ph) * 12;
            g.fillStyle = "#65a30d";
            g.beginPath(); g.ellipse(lx, ly, 6 * lf.s, 3 * lf.s, 0.6, 0, 7); g.fill();
          }
        }
        // lantern glow
        var glowR = 90 + flame * 0.9;
        g.fillStyle = "rgba(251,191,36," + (0.10 + flame * 0.0016) + ")";
        g.beginPath(); g.arc(360, 220, glowR, 0, 7); g.fill();
        // string
        g.strokeStyle = "#94a3b8"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(360, 0); g.lineTo(360, 148); g.stroke();
        // lantern body
        g.fillStyle = "#dc2626";
        g.beginPath(); g.ellipse(360, 220, 78, 62, 0, 0, 7); g.fill();
        g.fillStyle = "#b91c1c";
        g.beginPath(); g.ellipse(360, 220, 78, 62, 0, Math.PI * 0.15, Math.PI * 0.85); g.fill();
        g.fillStyle = "#f59e0b";
        g.fillRect(326, 152, 68, 10);
        g.fillRect(326, 278, 68, 10);
        g.fillStyle = "#991b1b";
        g.fillRect(356, 152, 8, 10);
        // window showing the flame
        g.fillStyle = "#fef3c7";
        rr(g, 336, 186, 48, 68, 10); g.fill();
        // flame
        var fh = 8 + flame * 0.45;
        var flick = 1 + 0.12 * Math.sin(t * 13) + (gs > 0 ? 0.3 * Math.sin(t * 31) : 0);
        fh *= flick;
        var fcol = flame < 25 ? "#60a5fa" : (flame < 55 ? "#f59e0b" : "#facc15");
        g.fillStyle = fcol;
        g.beginPath();
        g.moveTo(360, 246 - fh);
        g.quadraticCurveTo(360 + 13, 246 - fh * 0.45, 360, 246);
        g.quadraticCurveTo(360 - 13, 246 - fh * 0.45, 360, 246 - fh);
        g.fill();
        // tassel
        g.strokeStyle = "#f59e0b"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(360, 288); g.lineTo(360, 316); g.stroke();
        g.fillStyle = "#f59e0b";
        g.fillRect(354, 316, 12, 8);
        // cupping hands while holding
        if (holding && !done) {
          g.fillStyle = "#f2c89b";
          g.beginPath(); g.ellipse(272, 220, 16, 44, 0.35, 0, 7); g.fill();
          g.beginPath(); g.ellipse(448, 220, 16, 44, -0.35, 0, 7); g.fill();
          g.fillStyle = "#e8b07e";
          g.beginPath(); g.ellipse(272, 196, 10, 14, 0.35, 0, 7); g.fill();
          g.beginPath(); g.ellipse(448, 196, 10, 14, -0.35, 0, 7); g.fill();
        }
        // HUD: flame bar
        txt(g, "FLAME", 60, 34, 14, dark ? "#e2e8f0" : "#f1f5f9");
        g.fillStyle = dark ? "#334155" : "#475569";
        g.fillRect(60, 42, 180, 12);
        g.fillStyle = flame < 25 ? "#60a5fa" : (flame < 55 ? "#f59e0b" : "#facc15");
        g.fillRect(60, 42, 180 * clamp(flame / 100, 0, 1), 12);
        // HUD: grip bar
        txt(g, "GRIP", 480, 34, 14, dark ? "#e2e8f0" : "#f1f5f9");
        g.fillStyle = dark ? "#334155" : "#475569";
        g.fillRect(480, 42, 180, 12);
        g.fillStyle = grip < 30 ? "#dc2626" : "#22c55e";
        g.fillRect(480, 42, 180 * clamp(grip / 100, 0, 1), 12);
        // timer
        txt(g, Math.ceil(Math.max(0, LIMIT - t)) + "s", 360, 46, 20, dark ? "#e2e8f0" : "#f1f5f9");
        txt(g, "Gust " + gustsDone(t) + " / " + GUSTS.length, 360, 68, 14, dark ? "#cbd5e1" : "#cbd5e1");
        // warnings
        if (!done) {
          if (gs > 0) {
            txt(g, "GUST! HOLD ON!", 360, 110, 22, "#f87171");
          } else if (warn) {
            txt(g, "Wind coming… get ready!", 360, 110, 18, "#fbbf24");
          } else if (!hasPointer) {
            txt(g, "Hold to shield the flame — let go to rest your grip!", 360, 110, 17, dark ? "#e2e8f0" : "#f1f5f9");
          }
          if (flame < 25) txt(g, "The flame is fading!", 360, 350, 18, "#60a5fa");
          if (holding && grip < 30) txt(g, "Grip nearly gone — rest soon!", 360, 350, 18, "#f87171");
        }
        if (done) {
          txt(g, flameOut ? "The flame went out…" : "The lantern survived the night!", 360, 350, 20, dark ? "#e2e8f0" : "#f1f5f9");
        }
      }
    };
  }
});
