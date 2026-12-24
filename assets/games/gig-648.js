// GoofGig #648 — Tape the Presents
// A tiny everyday gig: five presents, five flapping wrapping-paper seams,
// one tape roll, and midnight creeping closer. Drag the roll along each
// glowing seam, dot to dot, to seal it. Wander off the seam and the tape
// goes on crooked — neatness counts.
registerGame({
  n: 648,
  title: "Tape the Presents",
  desc: "Five presents, five flapping paper seams, one tape roll. Drag along each glowing seam to seal it before midnight — crooked tape counts against you.",
  hint: "Press and <b>drag the tape roll</b> along the <b>glowing seam</b>, dot to dot. Stay on the line: wandering lays crooked tape and costs neatness. Seal all <b>5 presents</b> before the clock runs out.",
  grades: [
    ["Midnight Wrapper Royalty", "Five crisp seams, zero crooked tape. The presents look shop-wrapped."],
    ["Ribbon-Ready", "Nearly every seam sealed straight. Midnight never stood a chance."],
    ["Decent Tape Wrangler", "Sealed, mostly straight, one corner held by pure optimism."],
    ["Crooked Tape Enthusiast", "The paper is on. The tape is... also on. Somewhere."],
    ["Flap Disaster", "The presents escaped their paper before midnight. Bold look."],
  ],
  thumb: function (g) {
    g.fillStyle = "#173f35"; g.fillRect(0, 0, 300, 92);
    // gift box
    g.fillStyle = "#b91c1c"; rr(g, 88, 16, 124, 62, 6); g.fill();
    g.fillStyle = "rgba(255,255,255,.35)";
    for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) {
      g.beginPath(); g.arc(104 + i * 24, 28 + j * 18, 3, 0, 7); g.fill();
    }
    // seam: sealed tape on the left, glowing dots on the right
    g.fillStyle = "rgba(254,243,199,.92)"; rr(g, 88, 41, 62, 12, 3); g.fill();
    g.fillStyle = "#fcd34d";
    for (var d = 0; d < 4; d++) { g.beginPath(); g.arc(162 + d * 16, 47, 4, 0, 7); g.fill(); }
    // tape roll
    g.fillStyle = "#fef3c7"; g.beginPath(); g.arc(150, 47, 17, 0, 7); g.fill();
    g.strokeStyle = "#d6a75c"; g.lineWidth = 3;
    g.beginPath(); g.arc(150, 47, 17, 0, 7); g.stroke();
    g.fillStyle = "#173f35"; g.beginPath(); g.arc(150, 47, 7.5, 0, 7); g.fill();
    // bow
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.ellipse(132, 12, 13, 6, -0.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(168, 12, 13, 6, 0.5, 0, 7); g.fill();
    g.beginPath(); g.arc(150, 13, 5, 0, 7); g.fill();
    txt(g, "TAPE IT!", 44, 36, 15, "#fcd34d");
    txt(g, "5 GIFTS", 44, 56, 10, "#a7f3d0");
    txt(g, "STAY ON", 256, 36, 10, "#fde68a");
    txt(g, "THE SEAM", 256, 52, 10, "#fde68a");
  },
  create: function (api) {
    var GIFTS = 5, CAP = 28, HARD_CAP = 36;
    var GX = 190, GY = 108, GW = 340, GH = 244;
    var styles = [
      { paper: "#b91c1c", edge: "#7f1d1d", pat: "rgba(255,255,255,.32)", ribbon: "#f59e0b", kind: "dots" },
      { paper: "#0f766e", edge: "#134e4a", pat: "rgba(254,243,199,.4)", ribbon: "#fcd34d", kind: "stripes" },
      { paper: "#1d4ed8", edge: "#1e3a8a", pat: "rgba(191,219,254,.55)", ribbon: "#f8fafc", kind: "stars" },
      { paper: "#7c3aed", edge: "#4c1d95", pat: "rgba(221,214,254,.45)", ribbon: "#fbbf24", kind: "checks" },
      { paper: "#be185d", edge: "#831843", pat: "rgba(251,207,232,.5)", ribbon: "#fef3c7", kind: "dots" }
    ];
    var seams = [
      [[228, 230], [492, 230]],
      [[360, 142], [360, 318]],
      [[244, 150], [244, 302], [478, 302]],
      [[238, 156], [482, 156], [238, 304], [482, 304]],
      [[240, 308], [240, 154], [360, 248], [480, 154], [480, 308]]
    ];
    var done = false, t = 0, totalT = 0;
    var gift = 0, sealedGifts = 0;
    var dots = [], dotIdx = 0, totalDots = 0, sealedDots = 0;
    var phase = "play", phaseT = 0;
    var dragging = false, px = 228, py = 230, rollX = 228, rollY = 230, prevX = 228, prevY = 230;
    var stray = 0, strayMarks = [], particles = [];
    var verdict = "";
    var seed = Math.random() * 10;
    var cheers = ["Sealed! Ribbon on.", "Crisp seam. Next present!", "Taped tight. Lovely.", "No flap survives you.", "Last one sealed — midnight beaten!"];

    function buildDots(path) {
      var out = [];
      for (var s = 0; s < path.length - 1; s++) {
        var x1 = path[s][0], y1 = path[s][1], x2 = path[s + 1][0], y2 = path[s + 1][1];
        var len = dist(x1, y1, x2, y2);
        var steps = Math.max(1, Math.round(len / 30));
        for (var i = (s === 0 ? 0 : 1); i <= steps; i++) {
          out.push({ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps });
        }
      }
      return out;
    }
    // pre-count every dot so the score knows the full job
    for (var gi = 0; gi < GIFTS; gi++) totalDots += buildDots(seams[gi]).length;

    function startGift() {
      dots = buildDots(seams[gift]);
      dotIdx = 0; phase = "play"; phaseT = 0; verdict = "";
      rollX = px = prevX = dots[0].x; rollY = py = prevY = dots[0].y;
      dragging = false; strayMarks = [];
    }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 50 + Math.random() * 160;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
          life: 0.6 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3.5 });
      }
    }
    function neatness() { return clamp(100 - stray / 9, 0, 100); }
    function fin() {
      if (done) return; done = true;
      var cover = totalDots ? sealedDots / totalDots : 0;
      var score = clamp(Math.round(cover * 75 + neatness() * 0.15 + sealedGifts / GIFTS * 10), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Presents sealed", value: clamp(Math.round(sealedGifts / GIFTS * 100), 0, 100), text: sealedGifts + " of " + GIFTS + " presents", good: sealedGifts >= 4 },
        { label: "Seam covered", value: clamp(Math.round(cover * 100), 0, 100), text: Math.round(cover * 100) + "% of every seam taped", good: cover >= 0.8 },
        { label: "Tape neatness", value: clamp(Math.round(neatness()), 0, 100), text: Math.round(neatness()) + "% straight tape", good: neatness() >= 75 },
        { label: "Crooked tape", value: clamp(Math.round(100 - stray / 9), 0, 100), text: Math.round(stray / 14) + " cm laid off-seam", good: stray < 220 }
      ] });
    }
    function capture(x, y) {
      if (phase !== "play" || done) return;
      var guard = 0;
      while (dotIdx < dots.length && dist(x, y, dots[dotIdx].x, dots[dotIdx].y) <= 40 && guard++ < 40) {
        dotIdx++; sealedDots++;
        if (dotIdx % 3 === 0) blip(520 + dotIdx * 22, 0.07, "sine", 0.05);
      }
      if (dotIdx >= dots.length) {
        sealedGifts++;
        verdict = cheers[Math.min(gift, cheers.length - 1)];
        sndGood();
        burst(360, 200, ["#fcd34d", "#fef3c7", styles[gift].ribbon], 26);
        phase = "celebrate"; phaseT = 0; dragging = false;
      }
    }
    function segNearDot(x1, y1, x2, y2) {
      if (dotIdx >= dots.length) return false;
      var d = dots[dotIdx];
      var vx = x2 - x1, vy = y2 - y1;
      var len2 = vx * vx + vy * vy;
      var u = len2 ? clamp(((d.x - x1) * vx + (d.y - y1) * vy) / len2, 0, 1) : 0;
      return dist(d.x, d.y, x1 + vx * u, y1 + vy * u) <= 40;
    }

    startGift();
    return {
      status: function () {
        if (done) return "Wrapping done — see your score below!";
        if (phase === "celebrate") return verdict;
        return "Present " + (gift + 1) + " of " + GIFTS + " — drag the tape along the glowing seam!";
      },
      down: function (p, now) {
        if (done || phase !== "play") return;
        dragging = true; px = p.x; py = p.y; prevX = p.x; prevY = p.y;
        capture(p.x, p.y);
      },
      move: function (p, now) {
        if (done || phase !== "play") return;
        px = p.x; py = p.y;
        if (!dragging) { prevX = p.x; prevY = p.y; return; }
        var moved = dist(prevX, prevY, p.x, p.y);
        var next = dots[Math.min(dotIdx, dots.length - 1)];
        var onPaper = p.x > GX - 30 && p.x < GX + GW + 30 && p.y > GY - 30 && p.y < GY + GH + 30;
        if (onPaper && moved > 2 && next && dist(p.x, p.y, next.x, next.y) > 78 && !segNearDot(prevX, prevY, p.x, p.y)) {
          stray += moved;
          if (strayMarks.length < 36 && p.x > GX && p.x < GX + GW && p.y > GY && p.y < GY + GH && Math.random() < 0.4)
            strayMarks.push({ x: p.x, y: p.y, a: Math.atan2(p.y - prevY, p.x - prevX) });
        }
        // walk the pointer segment so fast drags still catch dots
        var steps = Math.max(1, Math.ceil(moved / 18));
        for (var i = 1; i <= steps && phase === "play"; i++)
          capture(prevX + (p.x - prevX) * i / steps, prevY + (p.y - prevY) * i / steps);
        prevX = p.x; prevY = p.y;
      },
      up: function (p, now) { dragging = false; },
      draw: function (g, dt, now) {
        var dark = isDark();
        for (var pi = particles.length - 1; pi >= 0; pi--) {
          var pt = particles[pi];
          pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 430 * dt;
          if (pt.life <= 0) particles.splice(pi, 1);
        }
        if (!done) {
          totalT += dt;
          if (phase === "play") {
            t += dt;
            if (dragging) capture(rollX, rollY);
            if (t >= CAP) fin();
          } else {
            phaseT += dt;
            if (phaseT >= 0.85) {
              if (gift >= GIFTS - 1) fin(); else { gift++; startGift(); }
            }
          }
          if (!done && totalT >= HARD_CAP) fin();
        }
        // tape roll chases the pointer
        var chase = dragging ? 0.55 : 0.12;
        rollX += (px - rollX) * chase;
        rollY += (py - rollY) * chase;
        rollX = clamp(rollX, 30, W - 30); rollY = clamp(rollY, 40, H - 26);

        var st = styles[gift];
        // room + table
        g.fillStyle = dark ? "#0d2420" : "#173f35"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#081713" : "#12332b"; g.fillRect(0, 356, W, 84);
        g.fillStyle = "rgba(255,255,255,.05)";
        for (var wx = 0; wx < W; wx += 90) g.fillRect(wx, 0, 2, 356);
        g.fillStyle = "#6b4423"; g.fillRect(0, 352, W, 8);
        // garland lights
        for (var li = 0; li <= 22; li++) {
          var lx = 16 + li * 31.5;
          var ly = 20 + Math.sin(li / 22 * Math.PI * 3 + seed) * 6 + Math.sin(li / 22 * Math.PI) * 9;
          g.fillStyle = "#166534"; g.beginPath(); g.arc(lx, ly, 8, 0, 7); g.fill();
          var cols = ["#f87171", "#fcd34d", "#4ade80", "#93c5fd"];
          g.globalAlpha = 0.55 + 0.45 * Math.sin(now * 3 + li * 1.7);
          g.fillStyle = cols[li % 4];
          g.beginPath(); g.arc(lx, ly + 6, 3.4, 0, 7); g.fill();
          g.globalAlpha = 1;
        }
        // HUD: present pips + clock
        for (var i2 = 0; i2 < GIFTS; i2++) {
          var bx = 36 + i2 * 40;
          g.fillStyle = i2 < sealedGifts ? styles[i2].paper : (i2 === gift ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.22)");
          rr(g, bx, 52, 28, 22, 4); g.fill();
          g.fillStyle = i2 < sealedGifts ? styles[i2].ribbon : "rgba(23,63,53,.55)";
          g.fillRect(bx + 12, 52, 4, 22); g.fillRect(bx, 61, 28, 4);
        }
        var left = Math.max(0, CAP - t);
        txt(g, "to midnight", 640, 56, 12, "rgba(220,252,231,.8)");
        txt(g, left.toFixed(0) + "s", 640, 80, 24, left < 6 ? "#f87171" : "#fde68a");
        // timer bar
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, 250, 54, 220, 12, 6); g.fill();
        g.fillStyle = left < 6 ? "#ef4444" : "#f59e0b";
        rr(g, 252, 56, 216 * clamp(left / CAP, 0, 1), 8, 4); g.fill();
        txt(g, "neat " + Math.round(neatness()) + "%", 360, 84, 13, neatness() >= 75 ? "#86efac" : "#fca5a5");

        // side props: cocoa mug (right), spare paper roll (left)
        g.fillStyle = "#b91c1c"; rr(g, 612, 296, 52, 44, 8); g.fill();
        g.strokeStyle = "#b91c1c"; g.lineWidth = 7;
        g.beginPath(); g.arc(672, 318, 15, -1.2, 1.2); g.stroke();
        g.fillStyle = "#5b3418"; g.beginPath(); g.ellipse(638, 300, 23, 6, 0, 0, 7); g.fill();
        g.fillStyle = "#fff7ed";
        g.beginPath(); g.arc(628, 298, 6, 0, 7); g.arc(646, 299, 5, 0, 7); g.fill();
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.lineCap = "round";
        for (var si = 0; si < 2; si++) {
          var sx = 628 + si * 18;
          g.beginPath();
          g.moveTo(sx, 288);
          g.quadraticCurveTo(sx + Math.sin(now * 2.4 + si * 2) * 6, 272, sx, 258);
          g.stroke();
        }
        g.save();
        g.translate(88, 300); g.rotate(-0.5);
        g.fillStyle = "#1d4ed8"; rr(g, -16, -74, 32, 148, 14); g.fill();
        g.fillStyle = "rgba(191,219,254,.6)";
        for (var ri = 0; ri < 5; ri++) { g.beginPath(); g.arc(0, -52 + ri * 27, 4, 0, 7); g.fill(); }
        g.fillStyle = "#dbeafe"; g.beginPath(); g.ellipse(0, -74, 16, 6, 0, 0, 7); g.fill();
        g.restore();
        txt(g, "cocoa break later", 638, 362, 11, "rgba(220,252,231,.65)");

        // ---- the present ----
        var wig = phase === "play" ? Math.sin(now * 5) * (1 - dotIdx / Math.max(1, dots.length)) * 2.2 : 0;
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, GX + 8, GY + 12, GW, GH, 12); g.fill();
        g.fillStyle = st.paper; rr(g, GX, GY + wig * 0.3, GW, GH, 12); g.fill();
        g.strokeStyle = st.edge; g.lineWidth = 4;
        rr(g, GX, GY + wig * 0.3, GW, GH, 12); g.stroke();
        // paper pattern (clipped to the box)
        g.save();
        rr(g, GX + 3, GY + 3 + wig * 0.3, GW - 6, GH - 6, 10); g.clip();
        g.fillStyle = st.pat; g.strokeStyle = st.pat;
        if (st.kind === "dots") {
          for (var dx = 0; dx < 9; dx++) for (var dy = 0; dy < 7; dy++) {
            g.beginPath(); g.arc(GX + 26 + dx * 37 + (dy % 2) * 16, GY + 24 + dy * 34, 5, 0, 7); g.fill();
          }
        } else if (st.kind === "stripes") {
          g.lineWidth = 9;
          for (var sx2 = -6; sx2 < 14; sx2++) {
            g.beginPath(); g.moveTo(GX + sx2 * 34, GY + GH); g.lineTo(GX + sx2 * 34 + 120, GY); g.stroke();
          }
        } else if (st.kind === "stars") {
          for (var ax = 0; ax < 7; ax++) for (var ay = 0; ay < 5; ay++) {
            var cxp = GX + 34 + ax * 47 + (ay % 2) * 20, cyp = GY + 30 + ay * 47;
            g.beginPath();
            g.moveTo(cxp, cyp - 8); g.lineTo(cxp + 2.6, cyp - 2.6); g.lineTo(cxp + 8, cyp);
            g.lineTo(cxp + 2.6, cyp + 2.6); g.lineTo(cxp, cyp + 8); g.lineTo(cxp - 2.6, cyp + 2.6);
            g.lineTo(cxp - 8, cyp); g.lineTo(cxp - 2.6, cyp - 2.6);
            g.closePath(); g.fill();
          }
        } else {
          for (var qx = 0; qx < 8; qx++) for (var qy = 0; qy < 6; qy++)
            if ((qx + qy) % 2 === 0) g.fillRect(GX + qx * 44, GY + qy * 44, 44, 44);
        }
        // flap shadow along the unsealed seam
        g.strokeStyle = "rgba(0,0,0,.38)"; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
        g.beginPath();
        for (var fi = Math.max(0, dotIdx - 1); fi < dots.length; fi++) {
          if (fi === Math.max(0, dotIdx - 1)) g.moveTo(dots[fi].x, dots[fi].y + wig);
          else g.lineTo(dots[fi].x, dots[fi].y + wig);
        }
        g.stroke();
        g.restore();

        // crooked stray tape marks
        for (var mi = 0; mi < strayMarks.length; mi++) {
          var m = strayMarks[mi];
          g.save(); g.translate(m.x, m.y); g.rotate(m.a);
          g.fillStyle = "rgba(254,243,199,.4)"; rr(g, -13, -5, 26, 10, 3); g.fill();
          g.restore();
        }
        // sealed tape along the seam
        if (dotIdx > 1 || phase === "celebrate") {
          var upto = phase === "celebrate" ? dots.length : dotIdx;
          g.strokeStyle = "rgba(254,243,199,.94)"; g.lineWidth = 17; g.lineCap = "round"; g.lineJoin = "round";
          g.beginPath();
          for (var ti2 = 0; ti2 < upto; ti2++) {
            if (ti2 === 0) g.moveTo(dots[ti2].x, dots[ti2].y);
            else g.lineTo(dots[ti2].x, dots[ti2].y);
          }
          g.stroke();
          g.strokeStyle = "rgba(217,180,100,.55)"; g.lineWidth = 3;
          g.beginPath();
          for (var tj = 0; tj < upto; tj++) {
            if (tj === 0) g.moveTo(dots[tj].x, dots[tj].y - 5);
            else g.lineTo(dots[tj].x, dots[tj].y - 5);
          }
          g.stroke();
        }
        // remaining glowing dots
        if (phase === "play") {
          for (var di = dotIdx; di < dots.length; di++) {
            var isNext = di === dotIdx;
            var pulse = isNext ? 1 + Math.sin(now * 8) * 0.35 : 1;
            g.fillStyle = isNext ? "#fde047" : "rgba(253,224,71,.75)";
            g.beginPath(); g.arc(dots[di].x, dots[di].y + wig, (isNext ? 7 : 4.6) * pulse, 0, 7); g.fill();
            if (isNext) {
              g.strokeStyle = "rgba(253,224,71,.85)"; g.lineWidth = 3;
              g.beginPath(); g.arc(dots[di].x, dots[di].y + wig, 15 * pulse, 0, 7); g.stroke();
            }
          }
          if (dotIdx === 0) txt(g, "start here — drag!", dots[0].x, dots[0].y - 34, 15, "#fde68a");
        }
        // gift tag
        g.save();
        g.translate(GX + GW - 52, GY + GH - 34); g.rotate(-0.18);
        g.fillStyle = "#fef9c3"; rr(g, -34, -15, 68, 30, 5); g.fill();
        g.strokeStyle = "#d6a75c"; g.lineWidth = 2; rr(g, -34, -15, 68, 30, 5); g.stroke();
        txt(g, "for you", 0, 1, 13, "#92400e");
        g.restore();

        // ribbon + bow appear once sealed
        if (phase === "celebrate" || done) {
          var pop = phase === "celebrate" ? clamp(phaseT / 0.3, 0, 1) : 1;
          g.globalAlpha = pop;
          g.fillStyle = st.ribbon;
          g.fillRect(GX + GW / 2 - 13, GY, 26, GH);
          g.fillRect(GX, GY + GH / 2 - 13, GW, 26);
          var bs = 0.6 + pop * 0.4;
          g.beginPath(); g.ellipse(360 - 34 * bs, GY + GH / 2 - 16, 36 * bs, 17 * bs, -0.55, 0, 7); g.fill();
          g.beginPath(); g.ellipse(360 + 34 * bs, GY + GH / 2 - 16, 36 * bs, 17 * bs, 0.55, 0, 7); g.fill();
          g.beginPath(); g.arc(360, GY + GH / 2 - 8, 13 * bs, 0, 7); g.fill();
          g.globalAlpha = 1;
        }

        // tape tail from last sealed dot to the roll
        if (phase === "play" && dotIdx > 0 && dotIdx < dots.length &&
            dist(rollX, rollY, dots[dotIdx - 1].x, dots[dotIdx - 1].y) < 190) {
          g.strokeStyle = "rgba(254,243,199,.65)"; g.lineWidth = 11; g.lineCap = "round";
          g.beginPath();
          g.moveTo(dots[dotIdx - 1].x, dots[dotIdx - 1].y);
          g.lineTo(rollX, rollY);
          g.stroke();
        }
        // the tape roll itself
        if (!done) {
          g.fillStyle = "rgba(0,0,0,.3)";
          g.beginPath(); g.ellipse(rollX + 3, rollY + 24, 24, 7, 0, 0, 7); g.fill();
          g.fillStyle = "#fef3c7";
          g.beginPath(); g.arc(rollX, rollY, 25, 0, 7); g.fill();
          g.strokeStyle = "#d6a75c"; g.lineWidth = 4;
          g.beginPath(); g.arc(rollX, rollY, 25, 0, 7); g.stroke();
          g.strokeStyle = "rgba(214,167,92,.6)"; g.lineWidth = 2.5;
          g.beginPath(); g.arc(rollX, rollY, 18, now * (dragging ? 3 : 0.6), now * (dragging ? 3 : 0.6) + 4.2); g.stroke();
          g.fillStyle = dark ? "#0d2420" : "#173f35";
          g.beginPath(); g.arc(rollX, rollY, 10.5, 0, 7); g.fill();
          g.fillStyle = "#f59e0b";
          g.beginPath(); g.arc(rollX, rollY, 4, 0, 7); g.fill();
          if (!dragging && phase === "play")
            txt(g, "tape", rollX, rollY + 42, 12, "rgba(254,243,199,.9)");
        }

        // particles
        for (var qi = 0; qi < particles.length; qi++) {
          var qp = particles[qi];
          g.globalAlpha = clamp(qp.life * 1.6, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;

        if (phase === "celebrate" && verdict) txt(g, verdict, W / 2, 386, 20, "#fde68a");
        else if (!done) txt(g, "Follow the glowing dots — stay on the seam!", W / 2, 386, 16, "rgba(220,252,231,.9)");
        if (done) txt(g, "Wrapping done — see your score below!", W / 2, 386, 18, "#fde68a");
        txt(g, "Present " + Math.min(gift + 1, GIFTS) + " / " + GIFTS, 84, 386, 15, "#a7f3d0");
      }
    };
  }
});
