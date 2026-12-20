// GoofGig #644 — Pump the Bellows
// A tiny everyday gig: the fire is sulking and the room is freezing. Hold to
// squeeze the bellows, let go to send the puff — land each puff in the glowing
// band. Too gentle and nothing happens; too mighty and the embers redecorate.
registerGame({
  n: 644,
  title: "Pump the Bellows",
  desc: "The fire is sulking and the room is freezing. Hold to squeeze the bellows, let go to puff — land each gust in the glowing band, or scatter the embers.",
  hint: "<b>Hold</b> to squeeze the bellows and build pressure, <b>let go</b> to send the puff. Stop the needle inside the <b>glowing band</b> for all 6 puffs — overdo it and the embers fly.",
  grades: [
    ["Hearth Whisperer", "Six perfect puffs. The fire is purring and the room is toasty."],
    ["Master of the Mantel", "Warm socks, happy flames, barely an ember out of place."],
    ["Decently Toasty", "The fire forgives you. The rug has seen worse."],
    ["Ember Wrangler", "Half the fireplace is on the floor, but hey — it is warm."],
    ["Smoke Signal Sender", "The neighbours now think you are communicating by chimney."]
  ],
  thumb: function (g) {
    g.fillStyle = "#292524"; g.fillRect(0, 0, 300, 92);
    // brick fireplace
    g.fillStyle = "#9a3412"; g.fillRect(96, 18, 108, 74);
    g.fillStyle = "rgba(0,0,0,.25)";
    for (var r = 0; r < 5; r++) g.fillRect(96, 32 + r * 14, 108, 2);
    g.fillStyle = "#1c1917"; g.beginPath(); g.arc(150, 92, 34, Math.PI, 0); g.fill();
    // flames
    var cols = ["#ea580c", "#f97316", "#facc15"];
    for (var f = 0; f < 3; f++) {
      g.fillStyle = cols[f];
      g.beginPath();
      g.moveTo(132 + f * 7, 90);
      g.quadraticCurveTo(138 + f * 6, 62 + f * 8, 150, 44 + f * 10);
      g.quadraticCurveTo(162 - f * 6, 62 + f * 8, 168 - f * 7, 90);
      g.closePath(); g.fill();
    }
    // mantel + stockings
    g.fillStyle = "#78350f"; g.fillRect(86, 12, 128, 8);
    var sc = ["#dc2626", "#16a34a", "#2563eb"];
    for (var s = 0; s < 3; s++) {
      g.fillStyle = sc[s];
      g.fillRect(108 + s * 34, 20, 12, 18);
      g.beginPath(); g.ellipse(118 + s * 34, 40, 9, 6, 0, 0, 7); g.fill();
      g.fillStyle = "#f8fafc"; g.fillRect(108 + s * 34, 20, 12, 5);
    }
    // bellows
    g.fillStyle = "#b45309";
    g.beginPath(); g.moveTo(196, 58); g.lineTo(252, 40); g.lineTo(258, 58); g.lineTo(252, 76); g.closePath(); g.fill();
    g.fillStyle = "#92400e";
    g.beginPath(); g.moveTo(196, 58); g.lineTo(252, 50); g.lineTo(252, 66); g.closePath(); g.fill();
    g.fillStyle = "#78716c"; g.fillRect(184, 55, 14, 6);
    txt(g, "PUMP THE BELLOWS", 150, 10, 11, "#fed7aa");
  },
  create: function (api) {
    var PUFFS = 6, TIMEOUT = 25;
    var done = false, t = 0, holding = false;
    var puff = 0, pressure = 0, heat = 18;
    var target = 55, bandHalf = 11;
    var cool = 0, scores = [], scattered = 0, landed = 0, best = 0;
    var flash = "", flashT = 0, flashGood = true;
    var embers = [], smokes = [], sparks = [];
    var lastPuffAt = -9, puffPower = 0;

    function newTarget() {
      target = 34 + Math.random() * 52;
      bandHalf = Math.max(7, 12 - puff * 0.9);
    }
    newTarget();

    function fin() {
      if (done) return; done = true;
      var total = 0;
      for (var i = 0; i < scores.length; i++) total += scores[i];
      var score = clamp(Math.round(total / PUFFS), 0, 100);
      var avg = scores.length ? total / scores.length : 0;
      api.finish({ score: score, rows: [
        { label: "Puffs in the glowing band", value: clamp(landed / PUFFS * 100, 0, 100), text: landed + " of " + PUFFS + " puffs landed", good: landed >= 4 },
        { label: "Best single puff", value: clamp(best, 0, 100), text: Math.round(best) + " / 100 accuracy", good: best >= 85 },
        { label: "Average puff accuracy", value: clamp(avg, 0, 100), text: Math.round(avg) + " / 100 across " + scores.length + " puffs", good: avg >= 70 },
        { label: "Ember scatters", value: clamp(100 - scattered * 34, 0, 100), text: scattered === 0 ? "Not one ember escaped" : scattered + (scattered === 1 ? " scatter" : " scatters") + " on the rug", good: scattered === 0 }
      ] });
    }

    function release() {
      if (done || cool > 0 || puff >= PUFFS) return;
      var p = pressure;
      pressure = 0;
      puffPower = p;
      lastPuffAt = t;
      var err = Math.abs(p - target);
      var s;
      if (p > 93) {
        s = 8; scattered++;
        flash = "WHOA! Embers everywhere!"; flashGood = false; sndBad();
        for (var i = 0; i < 26; i++) embers.push({ x: 330 + Math.random() * 60, y: 330, vx: 60 + Math.random() * 260, vy: -60 - Math.random() * 170, life: 0 });
        for (var j = 0; j < 7; j++) smokes.push({ x: 320 + Math.random() * 80, y: 300, r: 12 + Math.random() * 14, life: 0 });
        heat = clamp(heat - 6, 4, 100);
      } else if (err <= bandHalf) {
        s = 100 - err / bandHalf * 22;
        landed++;
        flash = err <= 3 ? "Perfect puff! The fire roars!" : "Right in the band!";
        flashGood = true; sndGood();
        heat = clamp(heat + 15, 4, 100);
        for (var k = 0; k < 14; k++) sparks.push({ x: 310 + Math.random() * 100, y: 330, vx: (Math.random() - 0.5) * 60, vy: -90 - Math.random() * 130, life: 0 });
      } else if (p < target) {
        s = clamp(72 - err * 1.7, 4, 72);
        flash = "Too gentle — the fire shrugs."; flashGood = false; blip(220, 0.14, "sine", 0.06);
        heat = clamp(heat + 3, 4, 100);
      } else {
        s = clamp(72 - err * 1.9, 4, 72);
        flash = "Too mighty! Ash in the air!"; flashGood = false; sndBad();
        for (var m = 0; m < 10; m++) embers.push({ x: 330 + Math.random() * 60, y: 330, vx: 40 + Math.random() * 150, vy: -40 - Math.random() * 110, life: 0 });
        heat = clamp(heat + 7, 4, 100);
      }
      flashT = 1.25;
      scores.push(s);
      if (s > best) best = s;
      puff++;
      cool = 0.75;
      if (puff < PUFFS) newTarget();
    }

    function flame(g, cx, baseY, w, h, sway, col) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(cx - w, baseY);
      g.quadraticCurveTo(cx - w * 0.7, baseY - h * 0.55, cx + sway, baseY - h);
      g.quadraticCurveTo(cx + w * 0.7, baseY - h * 0.55, cx + w, baseY);
      g.quadraticCurveTo(cx, baseY + 8, cx - w, baseY);
      g.closePath(); g.fill();
    }

    return {
      status: function () {
        if (done) return "Fire tended — see your score below!";
        return "Puff " + Math.min(puff + 1, PUFFS) + " of " + PUFFS + " — hold, then let go in the glowing band.";
      },
      down: function (p, now) {
        if (done || cool > 0 || puff >= PUFFS || holding) return;
        holding = true;
        blip(160, 0.09, "triangle", 0.05);
      },
      move: function (p, now) {},
      up: function (p, now) {
        if (!holding) return;
        holding = false;
        release();
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          if (cool > 0) cool -= dt;
          if (flashT > 0) flashT -= dt;
          if (holding && cool <= 0) {
            pressure += dt * (46 + pressure * 0.55);
            if (pressure >= 100) { pressure = 100; holding = false; release(); }
          }
          heat = clamp(heat - dt * 1.1, 4, 100);
          if (t >= TIMEOUT) fin();
        }
        // room
        g.fillStyle = dark ? "#1c1917" : "#44403c"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#292524" : "#57534e"; g.fillRect(0, 0, W, 356);
        g.fillStyle = "#78350f"; g.fillRect(0, 356, W, H - 356);
        g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 2;
        for (var pl = 0; pl < 6; pl++) { g.beginPath(); g.moveTo(0, 370 + pl * 14); g.lineTo(W, 370 + pl * 14); g.stroke(); }
        // rug
        g.fillStyle = "#991b1b"; g.beginPath(); g.ellipse(360, 404, 215, 30, 0, 0, 7); g.fill();
        g.fillStyle = "#b91c1c"; g.beginPath(); g.ellipse(360, 404, 180, 22, 0, 0, 7); g.fill();
        g.strokeStyle = "#fbbf24"; g.lineWidth = 2;
        g.beginPath(); g.ellipse(360, 404, 196, 26, 0, 0, 7); g.stroke();

        // fireplace body
        g.fillStyle = "#9a3412"; rr(g, 196, 96, 328, 268, 8); g.fill();
        g.fillStyle = "rgba(0,0,0,.28)";
        for (var r = 0; r < 9; r++) g.fillRect(196, 124 + r * 28, 328, 3);
        for (var c = 0; c < 8; c++) {
          for (var r2 = 0; r2 < 9; r2++) {
            var bx = 196 + ((c * 42 + (r2 % 2) * 21) % 328);
            g.fillRect(bx, 96 + r2 * 28, 3, 28);
          }
        }
        g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(196, 96, 328, 14);
        // firebox arch
        g.fillStyle = "#0c0a09";
        g.beginPath();
        g.moveTo(252, 364); g.lineTo(252, 252);
        g.quadraticCurveTo(252, 168, 360, 168);
        g.quadraticCurveTo(468, 168, 468, 252);
        g.lineTo(468, 364); g.closePath(); g.fill();
        // glow inside, scaled by heat
        var glow = 0.25 + heat / 100 * 0.55;
        g.fillStyle = "rgba(234,88,12," + glow + ")";
        g.beginPath(); g.ellipse(360, 322, 96, 52, 0, 0, 7); g.fill();

        // logs
        g.save();
        g.translate(360, 344); g.rotate(-0.1);
        g.fillStyle = "#451a03"; rr(g, -86, -13, 172, 26, 12); g.fill();
        g.fillStyle = "#d6a05a"; g.beginPath(); g.ellipse(-84, 0, 9, 12, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(84, 0, 9, 12, 0, 0, 7); g.fill();
        g.restore();
        g.save();
        g.translate(358, 326); g.rotate(0.14);
        g.fillStyle = "#572a08"; rr(g, -70, -11, 140, 22, 10); g.fill();
        g.fillStyle = "#e5b877"; g.beginPath(); g.ellipse(68, 0, 8, 10, 0, 0, 7); g.fill();
        g.restore();
        // glowing coals
        for (var co = 0; co < 9; co++) {
          var cox = 292 + co * 17, coy = 350 + (co % 3) * 4;
          var pulse = 0.55 + 0.45 * Math.sin(now * 3 + co * 1.7);
          g.fillStyle = "rgba(249,115,22," + (pulse * (0.35 + heat / 130)) + ")";
          g.beginPath(); g.arc(cox, coy, 6.5, 0, 7); g.fill();
        }
        // flames, height follows heat + recent puff
        var puffBoost = Math.max(0, 1 - (t - lastPuffAt) / 0.9) * puffPower * 0.5;
        var fh = 34 + heat * 1.05 + puffBoost;
        var sway = Math.sin(now * 6.2) * 7 + Math.sin(now * 11) * 3;
        flame(g, 360, 348, 62, fh, sway, "rgba(234,88,12,.92)");
        flame(g, 332, 348, 38, fh * 0.78, sway * 1.3 - 4, "rgba(249,115,22,.95)");
        flame(g, 392, 348, 36, fh * 0.7, sway * 0.8 + 5, "rgba(251,146,60,.95)");
        flame(g, 360, 348, 34, fh * 0.62, sway * 1.5, "#facc15");
        flame(g, 360, 348, 17, fh * 0.38, sway * 1.8, "#fef9c3");

        // mantel, garland, stockings, candles
        g.fillStyle = "#78350f"; rr(g, 178, 78, 364, 20, 5); g.fill();
        g.fillStyle = "#92400e"; g.fillRect(178, 78, 364, 6);
        g.strokeStyle = "#166534"; g.lineWidth = 7; g.lineCap = "round";
        g.beginPath(); g.moveTo(196, 104);
        for (var gv = 0; gv <= 6; gv++) g.quadraticCurveTo(196 + gv * 54 + 27, 122, 196 + (gv + 1) * 54, 104);
        g.stroke(); g.lineCap = "butt";
        var berryCols = ["#ef4444", "#facc15", "#38bdf8", "#f472b6"];
        for (var be = 0; be < 16; be++) {
          g.fillStyle = berryCols[be % 4];
          g.beginPath(); g.arc(210 + be * 20, 110 + Math.sin(be * 1.05) * 6, 3.6, 0, 7); g.fill();
        }
        var stockCols = ["#dc2626", "#16a34a", "#2563eb"];
        for (var st = 0; st < 3; st++) {
          var sx = 252 + st * 92;
          g.fillStyle = stockCols[st];
          rr(g, sx, 98, 30, 46, 6); g.fill();
          g.beginPath(); g.ellipse(sx + 34, 146, 20, 12, 0, 0, 7); g.fill();
          g.fillStyle = "#f8fafc"; rr(g, sx - 2, 96, 34, 13, 4); g.fill();
        }
        for (var cd = 0; cd < 2; cd++) {
          var cdx = cd ? 508 : 212;
          g.fillStyle = "#fef3c7"; rr(g, cdx - 7, 46, 14, 32, 3); g.fill();
          flame(g, cdx, 46, 6, 15 + Math.sin(now * 9 + cd * 3) * 2.5, Math.sin(now * 7 + cd) * 2, "#fbbf24");
        }
        // framed picture above mantel
        g.fillStyle = "#451a03"; rr(g, 312, 8, 96, 58, 4); g.fill();
        g.fillStyle = "#0ea5e9"; g.fillRect(319, 15, 82, 44);
        g.fillStyle = "#f8fafc";
        g.beginPath(); g.moveTo(319, 59); g.lineTo(348, 32); g.lineTo(368, 48); g.lineTo(384, 36); g.lineTo(401, 59); g.closePath(); g.fill();
        g.fillStyle = "#fde68a"; g.beginPath(); g.arc(388, 25, 6, 0, 7); g.fill();

        // log basket (left)
        g.fillStyle = "#92400e";
        g.beginPath(); g.moveTo(52, 316); g.lineTo(148, 316); g.lineTo(136, 368); g.lineTo(64, 368); g.closePath(); g.fill();
        g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 3;
        for (var wk = 0; wk < 4; wk++) { g.beginPath(); g.moveTo(56, 328 + wk * 11); g.lineTo(144, 328 + wk * 11); g.stroke(); }
        for (var lg = 0; lg < 3; lg++) {
          g.save(); g.translate(78 + lg * 24, 308); g.rotate(-0.5 + lg * 0.42);
          g.fillStyle = "#572a08"; rr(g, -10, -34, 20, 52, 8); g.fill();
          g.fillStyle = "#e5b877"; g.beginPath(); g.ellipse(0, -33, 9, 6, 0, 0, 7); g.fill();
          g.restore();
        }
        // mug of cocoa (right of hearth)
        g.fillStyle = "#0f766e"; rr(g, 566, 330, 40, 34, 6); g.fill();
        g.strokeStyle = "#0f766e"; g.lineWidth = 6;
        g.beginPath(); g.arc(612, 347, 11, -1.2, 1.2); g.stroke();
        g.fillStyle = "#f8fafc"; g.beginPath(); g.ellipse(586, 332, 17, 5, 0, 0, 7); g.fill();
        g.strokeStyle = "rgba(248,250,252,.65)"; g.lineWidth = 3; g.lineCap = "round";
        for (var stm = 0; stm < 2; stm++) {
          g.beginPath();
          g.moveTo(578 + stm * 15, 322);
          g.quadraticCurveTo(572 + stm * 15 + Math.sin(now * 3 + stm) * 4, 308, 580 + stm * 15, 294);
          g.stroke();
        }
        g.lineCap = "butt";

        // bellows (right): boards close as pressure builds
        var squeeze = pressure / 100;
        var gap = 34 - squeeze * 26;
        var bx0 = 540, by0 = 252;
        // nozzle pointing at the fire
        g.fillStyle = "#78716c";
        g.beginPath(); g.moveTo(bx0, by0 - 6); g.lineTo(478, 292); g.lineTo(482, 304); g.lineTo(bx0, by0 + 8); g.closePath(); g.fill();
        // air stream while a puff is fresh
        if (t - lastPuffAt < 0.55 && puffPower > 12) {
          g.strokeStyle = "rgba(186,230,253," + (0.75 * (1 - (t - lastPuffAt) / 0.55)) + ")";
          g.lineWidth = 4; g.lineCap = "round";
          for (var air = -1; air <= 1; air++) {
            g.beginPath();
            g.moveTo(480, 298 + air * 7);
            g.quadraticCurveTo(430, 306 + air * 13, 392, 322 + air * 10);
            g.stroke();
          }
          g.lineCap = "butt";
        }
        // leather middle
        g.fillStyle = "#b45309";
        g.beginPath();
        g.moveTo(bx0, by0);
        g.lineTo(648, by0 - gap);
        g.lineTo(664, by0);
        g.lineTo(648, by0 + gap);
        g.closePath(); g.fill();
        g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 2;
        for (var fold = 1; fold <= 3; fold++) {
          g.beginPath();
          g.moveTo(bx0 + fold * 26, by0 - gap * fold / 3.4);
          g.lineTo(bx0 + fold * 26, by0 + gap * fold / 3.4);
          g.stroke();
        }
        // wooden boards + handles
        g.fillStyle = "#92400e";
        g.save(); g.translate(bx0, by0); g.rotate(-Math.atan2(gap, 108));
        rr(g, 0, -9, 122, 13, 6); g.fill();
        rr(g, 116, -7, 42, 9, 4); g.fill();
        g.restore();
        g.save(); g.translate(bx0, by0); g.rotate(Math.atan2(gap, 108));
        rr(g, 0, -4, 122, 13, 6); g.fill();
        rr(g, 116, -2, 42, 9, 4); g.fill();
        g.restore();
        g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(bx0 + 6, by0, 5, 0, 7); g.fill();

        // particles
        for (var e = embers.length - 1; e >= 0; e--) {
          var em = embers[e]; em.life += dt;
          em.x += em.vx * dt; em.y += em.vy * dt; em.vy += 420 * dt;
          if (em.y > 398) { em.y = 398; em.vy = 0; em.vx *= 0.8; }
          if (em.life > 1.7) { embers.splice(e, 1); continue; }
          g.fillStyle = "rgba(249,115,22," + (1 - em.life / 1.7) + ")";
          g.beginPath(); g.arc(em.x, em.y, 3.2, 0, 7); g.fill();
        }
        for (var sp = sparks.length - 1; sp >= 0; sp--) {
          var sk = sparks[sp]; sk.life += dt;
          sk.x += sk.vx * dt + Math.sin(now * 8 + sp) * 22 * dt; sk.y += sk.vy * dt;
          if (sk.life > 1.1) { sparks.splice(sp, 1); continue; }
          g.fillStyle = "rgba(253,224,71," + (1 - sk.life / 1.1) + ")";
          g.beginPath(); g.arc(sk.x, sk.y, 2.4, 0, 7); g.fill();
        }
        for (var sm = smokes.length - 1; sm >= 0; sm--) {
          var so = smokes[sm]; so.life += dt;
          so.y -= 34 * dt; so.r += 13 * dt; so.x += Math.sin(now * 2 + sm) * 14 * dt;
          if (so.life > 1.8) { smokes.splice(sm, 1); continue; }
          g.fillStyle = "rgba(168,162,158," + (0.4 * (1 - so.life / 1.8)) + ")";
          g.beginPath(); g.arc(so.x, so.y, so.r, 0, 7); g.fill();
        }

        // header
        txt(g, "Puff " + Math.min(puff + 1, PUFFS) + " / " + PUFFS, 24, 28, 18, "#fed7aa", "left");
        txt(g, "Warmth " + Math.round(heat) + "%", W - 24, 28, 18, "#fed7aa", "right");
        // puff pips
        for (var pip = 0; pip < PUFFS; pip++) {
          var px = 30 + pip * 26;
          g.fillStyle = pip < scores.length ? (scores[pip] >= 78 ? "#4ade80" : scores[pip] >= 45 ? "#facc15" : "#f87171") : "rgba(248,250,252,.28)";
          g.beginPath(); g.arc(px, 56, 8, 0, 7); g.fill();
          if (pip === puff && !done) {
            g.strokeStyle = "#f8fafc"; g.lineWidth = 2;
            g.beginPath(); g.arc(px, 56, 11.5, 0, 7); g.stroke();
          }
        }
        if (flashT > 0 && flash) txt(g, flash, W / 2, 140, 21, flashGood ? "#86efac" : "#fca5a5");

        // pressure gauge
        var gx = 150, gw = 420, gy = 412;
        g.fillStyle = "rgba(12,10,9,.72)"; rr(g, gx - 10, gy - 34, gw + 20, 52, 12); g.fill();
        g.fillStyle = "#44403c"; rr(g, gx, gy - 10, gw, 16, 8); g.fill();
        if (puff < PUFFS) {
          var bandX = gx + gw * (target - bandHalf) / 100;
          var bandW = gw * bandHalf * 2 / 100;
          var pulse2 = 0.65 + 0.35 * Math.sin(now * 6);
          g.fillStyle = "rgba(74,222,128," + pulse2 + ")";
          g.fillRect(bandX, gy - 10, bandW, 16);
          g.fillStyle = "#bbf7d0";
          g.fillRect(gx + gw * target / 100 - 2, gy - 13, 4, 22);
        }
        g.fillStyle = pressure > 93 ? "#ef4444" : "#38bdf8";
        if (pressure > 0.5) { rr(g, gx, gy - 10, Math.max(10, gw * pressure / 100), 16, 8); g.fill(); }
        var nx = gx + gw * pressure / 100;
        g.fillStyle = "#f8fafc";
        g.beginPath(); g.moveTo(nx - 7, gy - 24); g.lineTo(nx + 7, gy - 24); g.lineTo(nx, gy - 11); g.closePath(); g.fill();
        txt(g, "GENTLE", gx + 34, gy + 14, 11, "#a8a29e");
        txt(g, "GLOWING BAND", gx + gw / 2, gy + 14, 11, "#86efac");
        txt(g, "EMBER ZONE", gx + gw - 42, gy + 14, 11, "#fca5a5");
        txt(g, done ? "Fire tended!" : cool > 0 ? "..." : holding ? "SQUEEZING — let go in the band!" : "HOLD TO SQUEEZE THE BELLOWS", W / 2, gy - 44, 15, holding ? "#7dd3fc" : "#fed7aa");
      }
    };
  }
});
