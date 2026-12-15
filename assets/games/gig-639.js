// GoofGig #639 — Hang the Ornaments
// A tiny everyday gig: Eight glass ornaments, one swinging string, and a
// tree full of empty hooks. Let go at the perfect moment — or sweep up.
registerGame({
  n: 639,
  title: "Hang the Ornaments",
  desc: "Eight glass ornaments swing over the tree. Tap to let go — land each one on a glowing hook, or sweep up the pieces.",
  hint: "Each ornament swings on a string. <b>Tap anywhere to let go</b> and drop it onto a <b>glowing hook</b> on the tree. Dead-centre drops score best. Miss, and it shatters on the floor!",
  grades: [
    ["Tree Trimming Royalty", "Eight ornaments, eight perfect landings. The tree is showing off and honestly, so are you."],
    ["Steady Decorator", "A nearly flawless tree and only the faintest sound of sweeping. Lovely work."],
    ["Festive Amateur", "Half the hooks are dressed, half are still hopeful. The tree looks cheerful anyway."],
    ["Floor Glitter Artist", "More sparkle on the floorboards than on the branches. A bold decorating choice."],
    ["Dustpan Decorator", "The tree is bare, the floor is dazzling, and the dustpan has never felt so needed."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fef3c7"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#fde68a"; g.fillRect(0, 78, 300, 14);
    // tree tiers
    var tiers = [[150, 8, 34], [150, 30, 52], [150, 52, 70]];
    for (var i = 0; i < 3; i++) {
      g.fillStyle = i % 2 ? "#15803d" : "#16a34a";
      g.beginPath();
      g.moveTo(tiers[i][0], tiers[i][1]);
      g.lineTo(tiers[i][0] - tiers[i][2], tiers[i][1] + 30);
      g.lineTo(tiers[i][0] + tiers[i][2], tiers[i][1] + 30);
      g.closePath(); g.fill();
    }
    g.fillStyle = "#92400e"; g.fillRect(143, 80, 14, 10);
    // star
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.arc(150, 8, 6, 0, 7); g.fill();
    // hooks
    var hooks = [[150, 34], [122, 56], [178, 56], [104, 74], [196, 74]];
    for (var h = 0; h < hooks.length; h++) {
      g.strokeStyle = "#f59e0b"; g.lineWidth = 2;
      g.beginPath(); g.arc(hooks[h][0], hooks[h][1], 9, 0, 7); g.stroke();
    }
    // hung ornaments
    var cols = ["#ef4444", "#3b82f6", "#a855f7"];
    for (var o = 0; o < 3; o++) {
      g.fillStyle = cols[o];
      g.beginPath(); g.arc(hooks[o][0], hooks[o][1], 7, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,.7)";
      g.beginPath(); g.arc(hooks[o][0] - 2, hooks[o][1] - 2, 2.4, 0, 7); g.fill();
    }
    // swinging ornament
    g.strokeStyle = "#78716c"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(64, 0); g.lineTo(92, 34); g.stroke();
    g.fillStyle = "#ec4899";
    g.beginPath(); g.arc(96, 42, 11, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.75)";
    g.beginPath(); g.arc(92, 38, 3.6, 0, 7); g.fill();
    g.strokeStyle = "rgba(217,119,6,.55)"; g.lineWidth = 2;
    g.setLineDash([4, 5]);
    g.beginPath(); g.moveTo(96, 56); g.lineTo(96, 78); g.stroke();
    g.setLineDash([]);
    txt(g, "LET GO!", 238, 30, 15, "#b45309");
    txt(g, "on the hook", 238, 50, 11, "#92400e");
  },
  create: function (api) {
    var LIMIT = 30, TOTAL = 8;
    var FLOOR = 406;
    var cols = ["#ef4444", "#3b82f6", "#f59e0b", "#a855f7", "#ec4899", "#06b6d4", "#f97316", "#84cc16"];
    // hook spots on the tree: [x, y]
    var hookPos = [
      [360, 148],
      [296, 212], [424, 212],
      [252, 282], [360, 272], [468, 282],
      [212, 348], [508, 348]
    ];
    var hooks = [];
    for (var i = 0; i < TOTAL; i++)
      hooks.push({ x: hookPos[i][0], y: hookPos[i][1], filled: -1, pulse: i * 0.9 });
    var t0 = -1, done = false, lastNow = 0;
    var idx = 0;              // current ornament
    var state = "swing";      // swing | fall | pause
    var swingT = 0, pauseT = 0;
    var ox = 360, oy = 120, ovx = 0, ovy = 0;
    var hung = 0, shattered = 0, perfect = 0, accSum = 0;
    var shards = [], sparkles = [];
    var flash = 0, flashTxt = "", flashCol = "#b45309";
    // falling snow outside the window
    var snow = [];
    for (var s = 0; s < 26; s++)
      snow.push({ x: 36 + (s * 53) % 118, y: 66 + (s * 37) % 128, v: 12 + (s % 4) * 6, r: 1.6 + (s % 3) });

    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function say(t, c) { flashTxt = t; flashCol = c; flash = 1.1; }
    function amp() { return 0.62 + idx * 0.055; }        // swing widens
    function freq() { return 1.55 + idx * 0.16; }        // and quickens
    function swingPos() {
      var a = amp() * Math.sin(swingT * freq());
      var len = 128;
      ox = 360 + Math.sin(a) * len;
      oy = 34 + Math.cos(a) * len;
      // tangential velocity for a fair release
      var da = amp() * freq() * Math.cos(swingT * freq());
      ovx = Math.cos(a) * len * da;
      ovy = -Math.sin(a) * len * da;
    }
    function burst(x, y, col, n, up) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 120;
        shards.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), life: 0.7, col: col });
      }
    }
    function fin() {
      if (done) return; done = true;
      var t = el(lastNow);
      var acc = hung > 0 ? accSum / hung * 100 : 0;
      var timeBonus = idx >= TOTAL ? clamp((LIMIT - t) / LIMIT * 100, 0, 100) : 0;
      var score = clamp(Math.round(hung / TOTAL * 68 + acc * 0.24 + timeBonus * 0.08), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Ornaments hung", value: hung / TOTAL * 100, text: hung + " / " + TOTAL + " on hooks", good: hung >= 6 },
        { label: "Bullseye accuracy", value: acc, text: Math.round(acc) + "% centred", good: acc >= 65 },
        { label: "Perfect drops", value: perfect / TOTAL * 100, text: perfect + " dead-centre", good: perfect >= 3 },
        { label: "Glass swept up", value: clamp(100 - shattered * 25, 0, 100), text: shattered + (shattered === 1 ? " shatter" : " shatters"), good: shattered === 0 }
      ] });
    }
    function next() {
      idx++;
      if (idx >= TOTAL) { fin(); return; }
      state = "swing"; swingT = 0;
      swingPos();
    }
    function release() {
      if (state !== "swing" || done) return;
      state = "fall";
      ovy = Math.max(ovy, 10);
      blip(520, 0.08, "sine", 0.08);
    }
    function resolveFall(step) {
      ovy += 900 * step;
      ox += ovx * step;
      oy += ovy * step;
      // caught by a hook?
      for (var i = 0; i < hooks.length; i++) {
        var h = hooks[i];
        if (h.filled >= 0) continue;
        var d = dist(ox, oy, h.x, h.y);
        if (d < 30 && ovy > 0) {
          h.filled = idx;
          hung++;
          var acc = clamp(1 - d / 30, 0, 1);
          accSum += acc;
          if (acc > 0.78) { perfect++; say("DEAD CENTRE!", "#16a34a"); sndGood(); }
          else { say("Hung it! " + hung + " / " + TOTAL, "#b45309"); blip(760 + hung * 60, 0.16, "triangle", 0.13); }
          burst(h.x, h.y, "#fde68a", 12, 60);
          state = "pause"; pauseT = 0.55;
          return;
        }
      }
      if (oy >= FLOOR - 12) {
        shattered++;
        burst(ox, FLOOR - 8, cols[idx], 18, 130);
        sndBad();
        say(shattered >= 4 ? "The dustpan is working overtime…" : "CRASH! That one is floor glitter now.", "#dc2626");
        state = "pause"; pauseT = 0.7;
      }
      if (ox < 16) { ox = 16; ovx = Math.abs(ovx) * 0.5; }
      if (ox > W - 16) { ox = W - 16; ovx = -Math.abs(ovx) * 0.5; }
    }
    function drawOrnament(g, x, y, r, col) {
      g.fillStyle = "#d6d3d1"; rr(g, x - 5, y - r - 7, 10, 8, 2); g.fill();
      g.fillStyle = col;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,.28)";
      g.beginPath(); g.arc(x, y + r * 0.34, r * 0.72, 0, 7); g.fill();
      g.fillStyle = col;
      g.beginPath(); g.arc(x, y, r * 0.9, 0, 7); g.fill();
      // painted stripe
      g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, r * 0.62, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = "rgba(255,255,255,.85)";
      g.beginPath(); g.arc(x - r * 0.36, y - r * 0.4, r * 0.26, 0, 7); g.fill();
    }
    function drawTree(g, t, dark) {
      // trunk + pot
      g.fillStyle = "#92400e"; g.fillRect(346, 372, 28, 34);
      g.fillStyle = "#b91c1c";
      g.beginPath(); g.moveTo(322, 398); g.lineTo(398, 398); g.lineTo(388, 428); g.lineTo(332, 428); g.closePath(); g.fill();
      g.fillStyle = "#f59e0b"; g.fillRect(322, 398, 76, 7);
      // tiers (bottom to top)
      var tiers = [
        [360, 236, 196, 150], [360, 168, 156, 138], [360, 104, 112, 122], [360, 52, 66, 104]
      ];
      for (var i = 0; i < tiers.length; i++) {
        var tr = tiers[i];
        g.fillStyle = i % 2 ? (dark ? "#14532d" : "#15803d") : (dark ? "#166534" : "#16a34a");
        g.beginPath();
        g.moveTo(tr[0], tr[1]);
        // scalloped branch edges
        var steps = 7;
        for (var k = 1; k <= steps; k++) {
          var fx = tr[0] + tr[2] * k / steps;
          var fy = tr[1] + tr[3] * k / steps;
          g.quadraticCurveTo(fx - tr[2] / steps * 0.4, fy - 12, fx, fy);
        }
        for (var k2 = steps - 1; k2 >= 0; k2--) {
          var gx = tr[0] - tr[2] * k2 / steps;
          var gy = tr[1] + tr[3] * k2 / steps;
          g.quadraticCurveTo(gx + tr[2] / steps * 0.4, gy + 10, gx, gy);
        }
        g.closePath(); g.fill();
      }
      // garland swags
      g.strokeStyle = "rgba(245,158,11,.8)"; g.lineWidth = 3;
      var swags = [[268, 196, 452], [232, 268, 488], [196, 338, 524]];
      for (var sw = 0; sw < swags.length; sw++) {
        g.beginPath();
        g.moveTo(swags[sw][0], swags[sw][1]);
        g.quadraticCurveTo(360, swags[sw][1] + 44, swags[sw][2], swags[sw][1]);
        g.stroke();
      }
      // twinkling lights
      var lightCols = ["#facc15", "#f87171", "#60a5fa", "#4ade80", "#f472b6"];
      for (var li = 0; li < 42; li++) {
        var ly = 92 + (li * 61) % 292;
        var halfW = 30 + (ly - 60) * 0.52;
        var lx = 360 + (((li * 97) % 100) / 100 - 0.5) * 2 * halfW;
        var tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4 + li * 1.7));
        g.globalAlpha = tw;
        g.fillStyle = lightCols[li % 5];
        g.beginPath(); g.arc(lx, ly, 3.4, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      // star
      g.save(); g.translate(360, 46); g.rotate(Math.sin(t * 1.4) * 0.08);
      g.fillStyle = "#f59e0b";
      g.beginPath();
      for (var sp = 0; sp < 10; sp++) {
        var sr = sp % 2 ? 8 : 19, sa = sp * Math.PI / 5 - Math.PI / 2;
        if (sp === 0) g.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
        else g.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
      }
      g.closePath(); g.fill();
      g.restore();
    }
    return {
      status: function () {
        if (done) return "Tree trimmed — see your score below!";
        return "Hung " + hung + " / " + TOTAL + " · shattered " + shattered;
      },
      down: function (p, now) { el(now); lastNow = now; if (!done) { audio(); release(); } },
      move: function (p, now) { el(now); lastNow = now; },
      up: function (p, now) { el(now); lastNow = now; },
      draw: function (g, dt, now) {
        var t = el(now); lastNow = now;
        var step = clamp(isFinite(dt) ? dt : 0.016, 0, 0.05);
        var dark = isDark();
        if (flash > 0) flash -= step;
        // ---- update ----
        if (!done) {
          if (state === "swing") { swingT += step; swingPos(); }
          else if (state === "fall") resolveFall(step);
          else if (state === "pause") { pauseT -= step; if (pauseT <= 0) next(); }
        }
        for (var si = 0; si < snow.length; si++) {
          snow[si].y += snow[si].v * step;
          snow[si].x += Math.sin(t * 1.3 + si) * 6 * step;
          if (snow[si].y > 196) snow[si].y = 62;
        }
        // ---- room ----
        g.fillStyle = dark ? "#1c1917" : "#fef3c7"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#292524" : "#fde68a"; g.fillRect(0, FLOOR, W, H - FLOOR);
        g.strokeStyle = dark ? "#44403c" : "#f59e0b"; g.lineWidth = 2;
        for (var pl = 0; pl < 6; pl++) {
          g.beginPath(); g.moveTo(pl * 140 + 20, FLOOR); g.lineTo(pl * 140 - 30, H); g.stroke();
        }
        // window with snow (left)
        g.fillStyle = dark ? "#0c4a6e" : "#bae6fd"; rr(g, 30, 58, 130, 144, 8); g.fill();
        g.fillStyle = "#ffffff";
        for (var sn = 0; sn < snow.length; sn++) {
          g.beginPath(); g.arc(snow[sn].x, snow[sn].y, snow[sn].r, 0, 7); g.fill();
        }
        g.fillStyle = dark ? "#e0f2fe" : "#ffffff";
        g.beginPath(); g.arc(70, 202, 44, Math.PI, 0); g.fill();
        g.beginPath(); g.arc(132, 202, 34, Math.PI, 0); g.fill();
        g.strokeStyle = "#92400e"; g.lineWidth = 6; rr(g, 30, 58, 130, 144, 8); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(95, 58); g.lineTo(95, 202); g.stroke();
        g.beginPath(); g.moveTo(30, 130); g.lineTo(160, 130); g.stroke();
        // fireplace glow (right)
        g.fillStyle = dark ? "#44403c" : "#d6d3d1"; rr(g, 566, 252, 124, 154, 6); g.fill();
        g.fillStyle = "#292524"; rr(g, 590, 300, 76, 106, 30); g.fill();
        var flame = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
        g.fillStyle = "#f97316";
        g.beginPath(); g.ellipse(628, 386, 24, 34 * flame, 0, 0, 7); g.fill();
        g.fillStyle = "#facc15";
        g.beginPath(); g.ellipse(628, 394, 13, 20 * flame, 0, 0, 7); g.fill();
        g.fillStyle = "#92400e"; rr(g, 556, 240, 144, 14, 5); g.fill();
        // stockings on the mantel
        var stockCols = ["#dc2626", "#16a34a", "#2563eb"];
        for (var st = 0; st < 3; st++) {
          var sx = 592 + st * 40;
          g.fillStyle = stockCols[st];
          rr(g, sx, 254, 18, 34, 6); g.fill();
          rr(g, sx, 276, 28, 15, 7); g.fill();
          g.fillStyle = "#ffffff"; g.fillRect(sx, 254, 18, 8);
        }
        // gifts under the tree
        var gifts = [[196, 384, 44, "#2563eb", "#facc15"], [478, 388, 38, "#dc2626", "#ffffff"], [250, 398, 30, "#a855f7", "#fde68a"]];
        for (var gf = 0; gf < gifts.length; gf++) {
          var gb = gifts[gf];
          g.fillStyle = gb[3]; rr(g, gb[0], gb[1], gb[2], 30, 3); g.fill();
          g.fillStyle = gb[4];
          g.fillRect(gb[0] + gb[2] / 2 - 4, gb[1], 8, 30);
          g.fillRect(gb[0], gb[1] + 11, gb[2], 7);
        }
        // ---- tree + hooks ----
        drawTree(g, t, dark);
        for (var hi = 0; hi < hooks.length; hi++) {
          var h = hooks[hi];
          if (h.filled >= 0) {
            drawOrnament(g, h.x, h.y, 17, cols[h.filled]);
          } else if (!done) {
            var pr = 24 + Math.sin(t * 3.2 + h.pulse) * 3;
            g.strokeStyle = "rgba(245,158,11,.9)"; g.lineWidth = 3;
            g.setLineDash([6, 5]);
            g.beginPath(); g.arc(h.x, h.y, pr, 0, 7); g.stroke();
            g.setLineDash([]);
            g.fillStyle = "#f59e0b";
            g.beginPath(); g.arc(h.x, h.y, 4, 0, 7); g.fill();
          }
        }
        // ---- swinging / falling ornament ----
        if (!done && idx < TOTAL && state !== "pause") {
          if (state === "swing") {
            g.strokeStyle = dark ? "#a8a29e" : "#78716c"; g.lineWidth = 2.5;
            g.beginPath(); g.moveTo(360, 30); g.lineTo(ox, oy - 22); g.stroke();
            g.fillStyle = "#92400e";
            g.beginPath(); g.arc(360, 30, 6, 0, 7); g.fill();
            // faint drop guide
            g.strokeStyle = "rgba(217,119,6,.4)"; g.lineWidth = 2;
            g.setLineDash([3, 7]);
            g.beginPath(); g.moveTo(ox, oy + 24); g.lineTo(ox, FLOOR); g.stroke();
            g.setLineDash([]);
          }
          drawOrnament(g, ox, oy, 19, cols[idx]);
        }
        // tray of remaining ornaments (bottom left)
        txt(g, "NEXT", 74, 300, 13, dark ? "#a8a29e" : "#92400e");
        for (var ri = idx + (state === "pause" ? 1 : 1); ri < TOTAL; ri++) {
          var rx = 34 + (ri - idx - 1) * 30;
          if (rx > 190) break;
          drawOrnament(g, rx, 330, 12, cols[ri]);
        }
        // shards / sparkles
        for (var di = shards.length - 1; di >= 0; di--) {
          var dr = shards[di];
          dr.life -= step; dr.x += dr.vx * step; dr.y += dr.vy * step; dr.vy += 520 * step;
          if (dr.life <= 0 || dr.y > FLOOR + 6) { shards.splice(di, 1); continue; }
          g.fillStyle = dr.col;
          g.beginPath(); g.arc(dr.x, dr.y, 3.2, 0, 7); g.fill();
        }
        // ---- HUD ----
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 76, 22, 18, remain < 8 ? "#dc2626" : (dark ? "#e2e8f0" : "#92400e"));
        txt(g, "Hung " + hung + " / " + TOTAL, 360, 22, 18, dark ? "#e2e8f0" : "#92400e");
        txt(g, "Shattered " + shattered, 636, 22, 18, shattered > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#92400e"));
        if (flash > 0) txt(g, flashTxt, 360, 430, 20, flashCol);
        else if (!done && t < 3.6 && idx === 0 && state === "swing")
          txt(g, "Tap to let go — land it on a glowing hook!", 360, 430, 19, dark ? "#fde68a" : "#92400e");
        if (done) txt(g, "Tree trimmed — see your score below!", 360, 430, 20, dark ? "#e2e8f0" : "#92400e");
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
