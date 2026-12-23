// GoofGig #647 — Crack the Walnuts
// A tiny everyday gig: the wooden nutcracker is on duty. His lever swings
// back and forth — tap to bite when the needle is in the green. Too weak
// and the walnut just gets dented, too strong and it becomes crumbs.
registerGame({
  n: 647,
  title: "Crack the Walnuts",
  desc: "Eight walnuts, one very serious wooden soldier. Tap to bite when the lever needle hits the green — too weak dents it, too strong smashes it.",
  hint: "Tap <b>CRACK!</b> when the swinging needle is inside the <b>green zone</b>. Left of it is too weak, right of it smashes the walnut to crumbs. 8 walnuts.",
  grades: [
    ["Nutcracker General", "Eight clean cracks. The wooden soldier salutes you."],
    ["Kernel Keeper", "Mostly perfect bites, kernels intact and gleaming."],
    ["Decent Biter", "Some clean, some dented, a little crumb dust. Edible."],
    ["Crumb Collector", "The floor ate better than you did tonight."],
    ["Walnut's Best Friend", "Eight walnuts survived you. They are telling the others."],
  ],
  thumb: function (g) {
    g.fillStyle = "#3f1d1d"; g.fillRect(0, 0, 300, 92);
    // mini nutcracker
    g.fillStyle = "#111827"; rr(g, 118, 6, 64, 26, 4); g.fill();
    g.fillStyle = "#f59e0b"; g.fillRect(118, 28, 64, 5);
    g.fillStyle = "#f2c79b"; rr(g, 122, 33, 56, 30, 6); g.fill();
    g.fillStyle = "#111827";
    g.beginPath(); g.arc(138, 44, 3.4, 0, 7); g.arc(162, 44, 3.4, 0, 7); g.fill();
    g.fillStyle = "#f8fafc"; rr(g, 128, 54, 44, 9, 2); g.fill();
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.4;
    for (var i = 1; i < 5; i++) { g.beginPath(); g.moveTo(128 + i * 8.8, 54); g.lineTo(128 + i * 8.8, 63); g.stroke(); }
    // walnut in the mouth
    g.fillStyle = "#8a5a2b"; g.beginPath(); g.arc(150, 68, 10, 0, 7); g.fill();
    g.strokeStyle = "#5d3a17"; g.lineWidth = 2;
    g.beginPath(); g.arc(150, 68, 6.5, 0.4, 2.6); g.stroke();
    g.beginPath(); g.arc(150, 68, 6.5, 3.6, 5.8); g.stroke();
    g.fillStyle = "#b91c1c"; rr(g, 116, 76, 68, 16, 4); g.fill();
    g.fillStyle = "#f59e0b"; g.fillRect(146, 76, 8, 16);
    // lever
    g.strokeStyle = "#d6a75c"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(182, 48); g.lineTo(228, 22); g.stroke();
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(230, 21, 8, 0, 7); g.fill();
    txt(g, "CRACK!", 52, 40, 15, "#fcd34d");
    txt(g, "8 WALNUTS", 52, 60, 10, "#fecaca");
    txt(g, "GREEN =", 252, 52, 10, "#86efac");
    txt(g, "CLEAN", 252, 66, 10, "#86efac");
  },
  create: function (api) {
    var WALNUTS = 8, CAP = 30, ROUND_TIME = 3.4;
    var done = false, t = 0;
    var round = 0, earned = 0;
    var clean = 0, dented = 0, smashed = 0, best = 0;
    var phase = "swing", phaseT = 0;
    var zoneC = 0, zoneHalf = 0.2, speed = 2.2, swingPh = 0;
    var verdict = "", verdictCol = "#fcd34d", biteKind = "", biteV = 0;
    var particles = [];
    var seed = Math.random() * 10;

    function needle() { return Math.sin(swingPh); }
    function startRound() {
      round++;
      zoneC = -0.45 + Math.random() * 0.9;
      zoneHalf = Math.max(0.12, 0.23 - round * 0.013);
      speed = 2.05 + round * 0.34;
      swingPh = Math.random() * 6.28;
      phase = "swing"; phaseT = 0; verdict = ""; biteKind = "";
    }
    function burst(x, y, cols, n, spread) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 40 + Math.random() * spread;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
          life: 0.55 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3.5 });
      }
    }
    function bite(auto) {
      if (phase !== "swing") return;
      biteV = needle();
      var err = Math.abs(biteV - zoneC);
      var quality = clamp(1 - err / 0.58, 0, 1);
      earned += quality * (100 / WALNUTS);
      best = Math.max(best, quality);
      if (!auto && err <= zoneHalf * 0.5) {
        biteKind = "perfect"; clean++;
        verdict = "PERFECT BITE! Clean halves, golden kernel.";
        verdictCol = "#4ade80"; sndGood();
        burst(330, 232, ["#fcd34d", "#fff7ed", "#8a5a2b"], 22, 150);
      } else if (!auto && err <= zoneHalf) {
        biteKind = "clean"; clean++;
        verdict = "Clean crack! The kernel survives.";
        verdictCol = "#86efac"; sndGood();
        burst(330, 232, ["#d6a75c", "#8a5a2b"], 14, 110);
      } else if (auto || biteV < zoneC) {
        biteKind = "dented"; dented++;
        verdict = auto ? "Too slow — he bit the air and sulked."
          : "Too weak! Just a dent. The walnut smirks.";
        verdictCol = "#fcd34d"; blip(240, 0.14, "sine", 0.09);
        burst(330, 232, ["#a8a29e"], 5, 50);
      } else {
        biteKind = "smashed"; smashed++;
        verdict = "TOO STRONG! Walnut confetti everywhere.";
        verdictCol = "#f87171"; sndBad();
        burst(330, 232, ["#8a5a2b", "#5d3a17", "#e7c496"], 30, 230);
      }
      phase = "react"; phaseT = 0;
    }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(earned), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Clean cracks", value: clamp(clean / WALNUTS * 100, 0, 100), text: clean + " of " + WALNUTS + " walnuts", good: clean >= 5 },
        { label: "Too weak (dented)", value: clamp(100 - dented * 26, 0, 100), text: dented + " dented", good: dented === 0 },
        { label: "Too strong (smashed)", value: clamp(100 - smashed * 26, 0, 100), text: smashed + " smashed", good: smashed === 0 },
        { label: "Best bite", value: clamp(best * 100, 0, 100), text: Math.round(best * 100) + "% of a perfect bite", good: best >= 0.85 }
      ] });
    }
    function drawWalnut(g, x, y, r, kind, open) {
      if (kind === "smashed") {
        g.fillStyle = "#8a5a2b";
        var bits = [[-26, 8], [-8, 14], [10, 10], [26, 15], [0, 4]];
        for (var i = 0; i < bits.length; i++) {
          g.beginPath(); g.arc(x + bits[i][0], y + bits[i][1], 5.5 - i * 0.5, 0, 7); g.fill();
        }
        g.fillStyle = "#e7c496";
        g.beginPath(); g.arc(x - 14, y + 16, 4, 0, 7); g.arc(x + 18, y + 17, 3.4, 0, 7); g.fill();
        return;
      }
      if (kind === "perfect" || kind === "clean") {
        var gap = 6 + open * 16;
        // two shell halves
        g.fillStyle = "#8a5a2b";
        g.beginPath(); g.arc(x - gap, y, r, Math.PI * 0.5, Math.PI * 1.5); g.closePath(); g.fill();
        g.beginPath(); g.arc(x + gap, y, r, -Math.PI * 0.5, Math.PI * 0.5); g.closePath(); g.fill();
        g.strokeStyle = "#5d3a17"; g.lineWidth = 2.4;
        g.beginPath(); g.arc(x - gap, y, r * 0.62, 0.7, 2.5); g.stroke();
        g.beginPath(); g.arc(x + gap, y, r * 0.62, 3.8, 5.6); g.stroke();
        // kernel
        g.fillStyle = "#e9c07f";
        g.beginPath(); g.arc(x - 6, y - 2, r * 0.42, 0, 7); g.arc(x + 6, y - 2, r * 0.42, 0, 7); g.fill();
        g.strokeStyle = "#b9834a"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, y - r * 0.4); g.lineTo(x, y + r * 0.32); g.stroke();
        return;
      }
      // whole (or dented) walnut
      g.fillStyle = "#96662f";
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = "#a8743a";
      g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.45, 0, 7); g.fill();
      g.strokeStyle = "#5d3a17"; g.lineWidth = 2.6; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + 5, y, x, y + r); g.stroke();
      g.beginPath(); g.arc(x - r * 0.42, y, r * 0.4, 0.6, 2.4); g.stroke();
      g.beginPath(); g.arc(x + r * 0.42, y, r * 0.4, 3.7, 5.5); g.stroke();
      if (kind === "dented") {
        g.strokeStyle = "#3f2810"; g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - 10, y - 12); g.lineTo(x - 2, y - 3); g.lineTo(x - 9, y + 6);
        g.moveTo(x - 2, y - 3); g.lineTo(x + 8, y - 8);
        g.stroke();
      }
    }

    startRound();
    return {
      status: function () {
        if (done) return "Duty done — see your score below!";
        return "Walnut " + round + " of " + WALNUTS + " — tap CRACK in the green zone!";
      },
      down: function (p, now) { if (!done) bite(false); },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        // particles always drift
        for (var pi = particles.length - 1; pi >= 0; pi--) {
          var pt = particles[pi];
          pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
          if (pt.life <= 0) particles.splice(pi, 1);
        }
        if (!done) {
          t += dt; phaseT += dt;
          if (phase === "swing") {
            swingPh += dt * speed;
            if (phaseT >= ROUND_TIME) bite(true);
          } else if (phase === "react" && phaseT >= 0.95) {
            if (round >= WALNUTS) fin(); else startRound();
          }
          if (!done && t >= CAP) fin();
        }
        var v = phase === "swing" ? needle() : biteV;
        var inZone = Math.abs(v - zoneC) <= zoneHalf;
        var jawOpen = phase === "swing" ? 0.35 + (v + 1) * 0.32
          : clamp(1 - phaseT / 0.16, 0, 1) * (0.35 + (biteV + 1) * 0.32);

        // room
        g.fillStyle = dark ? "#2a1214" : "#5b2330"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#1c0b0d" : "#47202a"; g.fillRect(0, 318, W, 122);
        g.fillStyle = "rgba(255,220,180,.06)";
        for (var wx = 0; wx < W; wx += 72) g.fillRect(wx, 0, 2, 318);
        // garland with lights
        for (var gi = 0; gi <= 24; gi++) {
          var gx = 14 + gi * 29.5;
          var gy = 26 + Math.sin(gi / 24 * Math.PI * 3 + seed) * 7 + Math.sin(gi / 24 * Math.PI) * 10;
          g.fillStyle = "#166534";
          g.beginPath(); g.arc(gx, gy, 9, 0, 7); g.fill();
          var cols = ["#f87171", "#fcd34d", "#4ade80", "#93c5fd"];
          var tw = 0.55 + 0.45 * Math.sin(now * 3 + gi * 1.7);
          g.fillStyle = cols[gi % 4];
          g.globalAlpha = tw;
          g.beginPath(); g.arc(gx, gy + 7, 3.6, 0, 7); g.fill();
          g.globalAlpha = 1;
        }
        // walnut pips
        for (var i = 0; i < WALNUTS; i++) {
          var px = 38 + i * 30;
          g.fillStyle = i < round - 1 ? "#8a5a2b" : (i === round - 1 ? "#d6a75c" : "rgba(255,255,255,.25)");
          g.beginPath(); g.arc(px, 66, 9, 0, 7); g.fill();
          g.strokeStyle = "rgba(63,40,16,.7)"; g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(px, 58); g.quadraticCurveTo(px + 3, 66, px, 74); g.stroke();
        }
        txt(g, "Clean: " + clean, 684, 66, 16, "#fde68a", "right");

        // side bowl of waiting walnuts
        g.fillStyle = "#7c2d12";
        g.beginPath(); g.arc(108, 292, 52, 0.15 * Math.PI, 0.85 * Math.PI); g.closePath(); g.fill();
        g.fillStyle = "#9a3412"; rr(g, 52, 282, 112, 12, 6); g.fill();
        var waiting = Math.max(0, WALNUTS - round);
        for (var wi = 0; wi < Math.min(6, waiting + 1); wi++) {
          drawWalnut(g, 74 + (wi % 3) * 34, 272 - Math.floor(wi / 3) * 22, 14, "", 0);
        }
        txt(g, "waiting", 108, 330, 12, "rgba(254,226,226,.75)");

        // ---- nutcracker soldier (centre x=330) ----
        var cx = 330;
        // legs + boots
        g.fillStyle = "#1e3a5f"; rr(g, cx - 52, 300, 40, 34, 5); g.fill(); rr(g, cx + 12, 300, 40, 34, 5); g.fill();
        g.fillStyle = "#111827"; rr(g, cx - 58, 330, 48, 13, 5); g.fill(); rr(g, cx + 10, 330, 48, 13, 5); g.fill();
        // jacket
        g.fillStyle = "#b91c1c"; rr(g, cx - 72, 238, 144, 72, 12); g.fill();
        g.fillStyle = "#991b1b"; rr(g, cx - 72, 238, 144, 16, 8); g.fill();
        g.fillStyle = "#f59e0b"; g.fillRect(cx - 5, 238, 10, 72);
        g.fillStyle = "#fcd34d";
        for (var bi = 0; bi < 3; bi++) {
          g.beginPath(); g.arc(cx - 26, 258 + bi * 20, 4.5, 0, 7); g.arc(cx + 26, 258 + bi * 20, 4.5, 0, 7); g.fill();
        }
        // arms
        g.strokeStyle = "#b91c1c"; g.lineWidth = 24; g.lineCap = "round";
        g.beginPath(); g.moveTo(cx - 66, 252); g.lineTo(cx - 92, 306); g.stroke();
        g.beginPath(); g.moveTo(cx + 66, 252); g.lineTo(cx + 92, 306); g.stroke();
        g.fillStyle = "#f2c79b";
        g.beginPath(); g.arc(cx - 93, 312, 12, 0, 7); g.arc(cx + 93, 312, 12, 0, 7); g.fill();
        // head
        g.fillStyle = "#f2c79b"; rr(g, cx - 58, 118, 116, 96, 14); g.fill();
        g.fillStyle = "#eab086"; rr(g, cx - 58, 118, 116, 18, 9); g.fill();
        // rosy cheeks
        g.fillStyle = "rgba(244,114,182,.5)";
        g.beginPath(); g.arc(cx - 38, 172, 11, 0, 7); g.arc(cx + 38, 172, 11, 0, 7); g.fill();
        // eyes (look at the needle)
        var look = v * 4;
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(cx - 24, 152, 10, 0, 7); g.arc(cx + 24, 152, 10, 0, 7); g.fill();
        g.fillStyle = "#111827";
        g.beginPath(); g.arc(cx - 24 + look, 153, 4.6, 0, 7); g.arc(cx + 24 + look, 153, 4.6, 0, 7); g.fill();
        // brows
        g.strokeStyle = "#374151"; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx - 36, 136); g.lineTo(cx - 13, 133); g.stroke();
        g.beginPath(); g.moveTo(cx + 36, 136); g.lineTo(cx + 13, 133); g.stroke();
        // nose
        g.fillStyle = "#eab086";
        g.beginPath(); g.arc(cx, 168, 8, 0, 7); g.fill();
        // moustache + beard sides
        g.fillStyle = "#f8fafc";
        g.beginPath(); g.ellipse(cx - 26, 188, 27, 10, 0.35, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 26, 188, 27, 10, -0.35, 0, 7); g.fill();
        rr(g, cx - 66, 150, 15, 86, 7); g.fill();
        rr(g, cx + 51, 150, 15, 86, 7); g.fill();
        // hat
        g.fillStyle = "#111827"; rr(g, cx - 62, 52, 124, 66, 8); g.fill();
        g.fillStyle = "#1f2937"; rr(g, cx - 70, 108, 140, 16, 7); g.fill();
        g.fillStyle = "#f59e0b"; g.fillRect(cx - 62, 100, 124, 9);
        g.beginPath(); g.arc(cx, 78, 13, 0, 7); g.fill();
        g.fillStyle = "#b91c1c"; g.beginPath(); g.arc(cx, 78, 7, 0, 7); g.fill();
        // mouth: upper teeth fixed, lower jaw drops with the lever
        var jawY = 214 + jawOpen * 26;
        g.fillStyle = "#7f1d1d"; rr(g, cx - 34, 200, 68, jawY - 188, 6); g.fill();
        g.fillStyle = "#ffffff"; rr(g, cx - 34, 200, 68, 15, 3); g.fill();
        g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.8;
        for (var ti = 1; ti < 6; ti++) {
          g.beginPath(); g.moveTo(cx - 34 + ti * 11.3, 200); g.lineTo(cx - 34 + ti * 11.3, 215); g.stroke();
        }
        // the walnut itself
        var wob = phase === "swing" ? Math.sin(now * 7) * 1.2 : 0;
        drawWalnut(g, cx, 232 + wob, 21, phase === "react" ? biteKind : "", clamp(phaseT / 0.3, 0, 1));
        // lower jaw + teeth
        g.fillStyle = "#f2c79b"; rr(g, cx - 40, jawY + 8, 80, 26, 8); g.fill();
        g.fillStyle = "#ffffff"; rr(g, cx - 34, jawY - 4, 68, 13, 3); g.fill();
        g.strokeStyle = "#cbd5e1";
        for (var tj = 1; tj < 6; tj++) {
          g.beginPath(); g.moveTo(cx - 34 + tj * 11.3, jawY - 4); g.lineTo(cx - 34 + tj * 11.3, jawY + 9); g.stroke();
        }
        g.fillStyle = "#f8fafc"; rr(g, cx - 30, jawY + 22, 60, 20, 9); g.fill();

        // lever (right side, swings with the needle)
        var pivX = cx + 128, pivY = 196;
        var ang = -0.9 + (v + 1) * 0.62;
        var endX = pivX + Math.cos(ang) * 128, endY = pivY + Math.sin(ang) * 128;
        g.strokeStyle = "#8a5a2b"; g.lineWidth = 13; g.lineCap = "round";
        g.beginPath(); g.moveTo(pivX, pivY); g.lineTo(endX, endY); g.stroke();
        g.strokeStyle = "#d6a75c"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(pivX, pivY); g.lineTo(endX, endY); g.stroke();
        g.fillStyle = inZone && phase === "swing" ? "#4ade80" : "#dc2626";
        g.beginPath(); g.arc(endX, endY, 17, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.45)";
        g.beginPath(); g.arc(endX - 5, endY - 6, 5.5, 0, 7); g.fill();
        g.fillStyle = "#374151"; g.beginPath(); g.arc(pivX, pivY, 11, 0, 7); g.fill();
        g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(pivX, pivY, 5, 0, 7); g.fill();
        txt(g, "lever", pivX + 34, pivY + 66, 12, "rgba(254,226,226,.75)");

        // particles
        for (var qi = 0; qi < particles.length; qi++) {
          var qp = particles[qi];
          g.globalAlpha = clamp(qp.life * 1.6, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;

        // gauge bar
        var gx0 = 150, gx1 = 570, gy = 362;
        g.fillStyle = "rgba(0,0,0,.4)"; rr(g, gx0 - 8, gy - 13, gx1 - gx0 + 16, 26, 13); g.fill();
        g.fillStyle = "#78716c"; rr(g, gx0, gy - 7, gx1 - gx0, 14, 7); g.fill();
        var zx0 = gx0 + (zoneC - zoneHalf + 1) / 2 * (gx1 - gx0);
        var zx1 = gx0 + (zoneC + zoneHalf + 1) / 2 * (gx1 - gx0);
        g.fillStyle = inZone && phase === "swing" ? "#4ade80" : "#22c55e";
        rr(g, zx0, gy - 7, zx1 - zx0, 14, 6); g.fill();
        var nx = gx0 + (v + 1) / 2 * (gx1 - gx0);
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.moveTo(nx, gy - 17); g.lineTo(nx - 8, gy - 28); g.lineTo(nx + 8, gy - 28);
        g.closePath(); g.fill();
        g.fillRect(nx - 2, gy - 17, 4, 34);
        txt(g, "TOO WEAK", gx0 + 6, gy + 26, 12, "#fcd34d", "left");
        txt(g, "JUST RIGHT", (zx0 + zx1) / 2, gy + 26, 12, "#86efac");
        txt(g, "SMASH!", gx1 - 6, gy + 26, 12, "#fca5a5", "right");
        // round timer ring text
        if (phase === "swing") {
          var left = Math.max(0, ROUND_TIME - phaseT);
          txt(g, left.toFixed(1), 640, gy, 20, left < 1 ? "#f87171" : "#fde68a");
        }

        // crack button
        var ready = phase === "swing";
        var pulse = ready && inZone ? Math.sin(now * 14) * 3 : 0;
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, 232, 402, 256, 34, 17); g.fill();
        g.fillStyle = ready ? (inZone ? "#16a34a" : "#dc2626") : "#78716c";
        rr(g, 232 - pulse, 398 - pulse / 2, 256 + pulse * 2, 34 + pulse, 17); g.fill();
        txt(g, ready ? "CRACK!" : (biteKind === "smashed" ? "CRUMBS..." : "CRACKED!"), 360, 416, 21, "#ffffff");

        if (phase === "react" && verdict) txt(g, verdict, W / 2, 92, 18, verdictCol);
        if (done) txt(g, "Duty done — see your score below!", W / 2, 92, 18, "#fde68a");
      }
    };
  }
});
