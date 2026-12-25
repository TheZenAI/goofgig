// GoofGig #649 — Magnet Crane Cleanup
// A tiny everyday gig: the workshop floor is littered with metal scraps
// and a few impostors. Swing the magnet crane over the real metal, let
// pieces latch on, then carry them gently to the scrap bin. Whip the
// magnet around too fast and your load slips right off.
registerGame({
  n: 649,
  title: "Magnet Crane Cleanup",
  desc: "Eight metal scraps, one swinging magnet crane, and a floor full of impostors. Hover to latch pieces on, carry them gently to the bin — whip it too fast and they slip off.",
  hint: "<b>Move</b> to swing the magnet crane. Hover over metal scraps to <b>latch them on</b> (up to 4 at once), then carry them over the <b>scrap bin</b> to drop them in. Move gently: fast swings shake pieces loose, and wood, fruit and rubber ducks are not magnetic.",
  grades: [
    ["Crane Whisperer", "Every scrap binned, nothing dropped. The workshop floor gleams."],
    ["Smooth Operator", "Nearly everything delivered with barely a wobble."],
    ["Steady Enough", "The bin is mostly full. A few pieces took the scenic route."],
    ["Slip-Happy Swinger", "Half the load ended up back on the floor. Twice."],
    ["Magnet Menace", "The scraps are more scattered than when you started. Impressive."],
  ],
  thumb: function (g) {
    g.fillStyle = "#1e293b"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#334155"; g.fillRect(0, 74, 300, 18);
    // rail + trolley + cable
    g.fillStyle = "#f59e0b"; g.fillRect(0, 6, 300, 7);
    g.fillStyle = "#475569"; rr(g, 118, 4, 44, 16, 4); g.fill();
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(140, 20); g.lineTo(132, 46); g.stroke();
    // horseshoe magnet
    g.strokeStyle = "#dc2626"; g.lineWidth = 11; g.lineCap = "butt";
    g.beginPath(); g.arc(132, 52, 15, Math.PI, 0); g.stroke();
    g.fillStyle = "#dc2626"; g.fillRect(111.5, 50, 11, 14); g.fillRect(141.5, 50, 11, 14);
    g.fillStyle = "#e2e8f0"; g.fillRect(111.5, 60, 11, 5); g.fillRect(141.5, 60, 11, 5);
    // dangling scraps
    g.fillStyle = "#94a3b8";
    g.beginPath(); g.arc(118, 76, 7, 0, 7); g.fill();
    g.fillStyle = "#1e293b"; g.beginPath(); g.arc(118, 76, 3, 0, 7); g.fill();
    g.fillStyle = "#cbd5e1"; rr(g, 138, 70, 16, 9, 3); g.fill();
    // scrap bin
    g.fillStyle = "#0f766e";
    g.beginPath(); g.moveTo(238, 44); g.lineTo(288, 44); g.lineTo(282, 84); g.lineTo(244, 84); g.closePath(); g.fill();
    g.fillStyle = "#134e4a"; g.beginPath(); g.ellipse(263, 44, 25, 6, 0, 0, 7); g.fill();
    g.fillStyle = "#5eead4"; g.beginPath(); g.arc(252, 40, 6, 0, 7); g.arc(270, 38, 7, 0, 7); g.fill();
    txt(g, "MAGNET", 52, 34, 15, "#fcd34d");
    txt(g, "CRANE", 52, 54, 15, "#fcd34d");
    txt(g, "BIN IT!", 263, 66, 11, "#ccfbf1");
  },
  create: function (api) {
    var TOTAL = 8, CAP = 28, MAXHOLD = 4;
    var BIN = { x1: 566, x2: 698, mouthY: 292 };
    var done = false, t = 0, phase = "play", phaseT = 0;
    var tx = 210, ty = 190;              // pointer target
    var mx = 210, my = 190, mvx = 0, mvy = 0;  // magnet + velocity
    var delivered = 0, slips = 0, latchCount = 0;
    var particles = [], floaters = [];
    var seed = Math.random() * 10;
    var kinds = ["gear", "can", "key", "shoe", "wrench", "bolt", "spring", "scissors"];
    var spots = [78, 138, 196, 254, 312, 368, 426, 486];
    var pieces = [];
    for (var i = 0; i < TOTAL; i++) {
      pieces.push({
        kind: kinds[i], x: spots[i] + (Math.random() * 22 - 11),
        y: 378 + (i % 3) * 9 + Math.random() * 5,
        state: "ground", vx: 0, vy: 0, rot: Math.random() * 0.8 - 0.4,
        grace: 0, slot: 0
      });
    }
    var decoys = [
      { kind: "block", x: 108, y: 398, wob: 0, said: 0 },
      { kind: "duck", x: 226, y: 396, wob: 0, said: 0 },
      { kind: "apple", x: 342, y: 400, wob: 0, said: 0 },
      { kind: "sock", x: 458, y: 398, wob: 0, said: 0 }
    ];

    function held() {
      var n = 0;
      for (var i = 0; i < pieces.length; i++) if (pieces[i].state === "held") n++;
      return n;
    }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 40 + Math.random() * 140;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
          life: 0.5 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3 });
      }
    }
    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.1 }); }
    function fin() {
      if (done) return; done = true;
      var neat = clamp(100 - slips * 14, 0, 100);
      var timeBonus = delivered === TOTAL ? clamp((CAP - t) / CAP, 0, 1) * 10 : delivered / TOTAL * 5;
      var score = clamp(Math.round(delivered / TOTAL * 70 + neat * 0.2 + timeBonus), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Scraps binned", value: clamp(Math.round(delivered / TOTAL * 100), 0, 100), text: delivered + " of " + TOTAL + " pieces in the bin", good: delivered >= 6 },
        { label: "Gentle carrying", value: clamp(Math.round(neat), 0, 100), text: slips === 0 ? "nothing slipped off" : slips + (slips === 1 ? " piece" : " pieces") + " slipped off", good: slips <= 1 },
        { label: "Magnet latches", value: clamp(Math.round(Math.min(latchCount, 12) / 12 * 100), 0, 100), text: latchCount + " latches onto metal", good: latchCount >= TOTAL },
        { label: "Floor cleared", value: clamp(Math.round(delivered / TOTAL * 100), 0, 100), text: Math.round(delivered / TOTAL * 100) + "% of the mess gone", good: delivered >= 6 }
      ] });
    }

    function drawPiece(g, p, s) {
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(s, s);
      if (p.kind === "gear") {
        g.fillStyle = "#94a3b8";
        for (var i = 0; i < 8; i++) {
          g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-3.5, -17, 7, 8); g.restore();
        }
        g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
        g.fillStyle = "#334155"; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill();
      } else if (p.kind === "can") {
        g.fillStyle = "#cbd5e1"; rr(g, -10, -15, 20, 30, 4); g.fill();
        g.fillStyle = "#38bdf8"; g.fillRect(-10, -5, 20, 11);
        g.fillStyle = "#94a3b8"; g.beginPath(); g.ellipse(0, -15, 10, 3.5, 0, 0, 7); g.fill();
      } else if (p.kind === "key") {
        g.strokeStyle = "#fbbf24"; g.lineWidth = 5;
        g.beginPath(); g.arc(-9, 0, 8, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(-2, 0); g.lineTo(17, 0); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(11, 0); g.lineTo(11, 8); g.moveTo(17, 0); g.lineTo(17, 9); g.stroke();
      } else if (p.kind === "shoe") {
        g.strokeStyle = "#a8a29e"; g.lineWidth = 8; g.lineCap = "round";
        g.beginPath(); g.arc(0, -2, 12, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
        g.fillStyle = "#78716c";
        g.beginPath(); g.arc(-12, 8, 2.6, 0, 7); g.arc(12, 8, 2.6, 0, 7); g.fill();
      } else if (p.kind === "wrench") {
        g.strokeStyle = "#cbd5e1"; g.lineWidth = 7; g.lineCap = "round";
        g.beginPath(); g.moveTo(-12, 10); g.lineTo(8, -8); g.stroke();
        g.lineWidth = 6;
        g.beginPath(); g.arc(12, -12, 7.5, 0.7, 5.6); g.stroke();
      } else if (p.kind === "bolt") {
        g.fillStyle = "#94a3b8";
        g.beginPath();
        for (var j = 0; j < 6; j++) {
          var a = j * Math.PI / 3;
          if (j === 0) g.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
          else g.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
        }
        g.closePath(); g.fill();
        g.fillStyle = "#64748b"; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
      } else if (p.kind === "spring") {
        g.strokeStyle = "#7dd3fc"; g.lineWidth = 4.5; g.lineCap = "round";
        g.beginPath();
        for (var k = 0; k <= 24; k++) {
          var sx = -16 + k * 32 / 24, sy = Math.sin(k / 24 * Math.PI * 6) * 8;
          if (k === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
        }
        g.stroke();
      } else { // scissors
        g.strokeStyle = "#e2e8f0"; g.lineWidth = 4.5; g.lineCap = "round";
        g.beginPath(); g.moveTo(-4, -3); g.lineTo(17, -11); g.moveTo(-4, 3); g.lineTo(17, 11); g.stroke();
        g.strokeStyle = "#f472b6"; g.lineWidth = 4;
        g.beginPath(); g.arc(-11, -7, 6, 0, 7); g.stroke();
        g.beginPath(); g.arc(-11, 7, 6, 0, 7); g.stroke();
      }
      g.restore();
    }
    function drawDecoy(g, d, now) {
      var wob = d.wob > 0 ? Math.sin(now * 26) * 0.14 * d.wob : 0;
      g.save(); g.translate(d.x, d.y); g.rotate(wob);
      if (d.kind === "block") {
        g.fillStyle = "#b45309"; rr(g, -15, -15, 30, 30, 4); g.fill();
        g.strokeStyle = "#92400e"; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(-15, -5); g.lineTo(15, -5); g.moveTo(-15, 6); g.lineTo(15, 6); g.stroke();
        txt(g, "B", 0, 1, 15, "#fde68a");
      } else if (d.kind === "duck") {
        g.fillStyle = "#facc15";
        g.beginPath(); g.ellipse(0, 2, 16, 11, 0, 0, 7); g.fill();
        g.beginPath(); g.arc(11, -8, 8, 0, 7); g.fill();
        g.fillStyle = "#f97316";
        g.beginPath(); g.moveTo(17, -9); g.lineTo(26, -6); g.lineTo(17, -3); g.closePath(); g.fill();
        g.fillStyle = "#1e293b"; g.beginPath(); g.arc(13, -10, 1.8, 0, 7); g.fill();
      } else if (d.kind === "apple") {
        g.fillStyle = "#dc2626";
        g.beginPath(); g.arc(-6, 2, 11, 0, 7); g.arc(6, 2, 11, 0, 7); g.fill();
        g.strokeStyle = "#78350f"; g.lineWidth = 3.5; g.lineCap = "round";
        g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(2, -14, 6, -16); g.stroke();
        g.fillStyle = "#22c55e";
        g.beginPath(); g.ellipse(11, -13, 7, 3.5, 0.5, 0, 7); g.fill();
      } else { // sock
        g.fillStyle = "#a78bfa";
        g.beginPath();
        g.moveTo(-8, -16); g.lineTo(6, -16); g.lineTo(6, 2);
        g.quadraticCurveTo(16, 6, 14, 13); g.quadraticCurveTo(12, 18, 4, 17);
        g.lineTo(-8, 14); g.closePath(); g.fill();
        g.fillStyle = "#ede9fe"; g.fillRect(-8, -16, 14, 5);
      }
      g.restore();
    }

    return {
      status: function () {
        if (done) return "Cleanup done — see your score below!";
        if (phase === "celebrate") return "Floor spotless. Every scrap binned!";
        return "Binned " + delivered + " of " + TOTAL + " — hover over metal to latch it, carry gently to the bin!";
      },
      down: function (p, now) { tx = clamp(p.x, 40, W - 40); ty = clamp(p.y, 96, 352); },
      move: function (p, now) { tx = clamp(p.x, 40, W - 40); ty = clamp(p.y, 96, 352); },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        // particles + floaters
        for (var pi = particles.length - 1; pi >= 0; pi--) {
          var pt = particles[pi];
          pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
          if (pt.life <= 0) particles.splice(pi, 1);
        }
        for (var fi = floaters.length - 1; fi >= 0; fi--) {
          floaters[fi].life -= dt; floaters[fi].y -= 26 * dt;
          if (floaters[fi].life <= 0) floaters.splice(fi, 1);
        }
        if (!done) {
          if (phase === "play") {
            t += dt;
            if (t >= CAP) fin();
          } else {
            phaseT += dt;
            if (phaseT >= 0.9) fin();
          }
        }
        // magnet spring physics (pendulum-ish sway toward the pointer)
        if (phase === "play" && !done) {
          mvx += (tx - mx) * 30 * dt;
          mvy += (ty - my) * 30 * dt;
          var damp = Math.exp(-4.2 * dt);
          mvx *= damp; mvy *= damp;
          mx += mvx * dt; my += mvy * dt;
          mx = clamp(mx, 36, W - 36); my = clamp(my, 92, 356);
        }
        var speed = dist(0, 0, mvx, mvy);
        var tooFast = speed > 720;

        if (phase === "play" && !done) {
          // latch ground pieces
          for (var i = 0; i < pieces.length; i++) {
            var p = pieces[i];
            if (p.grace > 0) p.grace -= dt;
            if (p.state === "ground" && held() < MAXHOLD && dist(mx, my, p.x, p.y) < 62) {
              p.state = "held"; p.grace = 0.9; latchCount++;
              blip(440 + held() * 90, 0.09, "square", 0.04);
              burst(p.x, p.y - 8, ["#fcd34d", "#e2e8f0"], 7);
            }
          }
          // held pieces dangle, slip, or drop in the bin
          var slot = 0;
          for (var j = 0; j < pieces.length; j++) {
            var q = pieces[j];
            if (q.state !== "held") continue;
            var offs = [-34, -12, 12, 34];
            var gx = mx + offs[slot % 4], gy = my + 44 + (slot % 2) * 12;
            slot++;
            q.x += (gx - q.x) * Math.min(1, dt * 9);
            q.y += (gy - q.y) * Math.min(1, dt * 9);
            q.rot += (clamp(mvx * 0.0006, -0.5, 0.5) - q.rot) * Math.min(1, dt * 6);
            if (q.x > BIN.x1 + 8 && q.x < BIN.x2 - 8 && q.y > BIN.mouthY - 120) {
              q.state = "binned"; delivered++;
              sndGood();
              burst(q.x, BIN.mouthY, ["#5eead4", "#fcd34d", "#e2e8f0"], 16);
              floater(q.x, BIN.mouthY - 34, "binned!", "#5eead4");
              if (delivered >= TOTAL) { phase = "celebrate"; phaseT = 0; }
            } else if (tooFast && q.grace <= 0 && Math.random() < dt * 1.5) {
              q.state = "falling"; q.vx = mvx * 0.35; q.vy = 30; slips++;
              sndBad();
              floater(q.x, q.y - 26, "slipped!", "#fca5a5");
            }
          }
          // falling pieces land back on the floor
          for (var k = 0; k < pieces.length; k++) {
            var r = pieces[k];
            if (r.state !== "falling") continue;
            r.vy += 900 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
            r.rot += dt * 3;
            if (r.y >= 392) {
              r.y = 392; r.state = "ground"; r.grace = 0.6;
              r.x = clamp(r.x, 44, 540);
              burst(r.x, r.y + 8, ["#94a3b8"], 5);
            }
          }
          // decoys wobble and confess
          for (var di = 0; di < decoys.length; di++) {
            var d = decoys[di];
            if (d.wob > 0) d.wob -= dt;
            if (d.said > 0) d.said -= dt;
            if (dist(mx, my, d.x, d.y) < 58) {
              d.wob = 0.5;
              if (d.said <= 0) { floater(d.x, d.y - 30, "not metal!", "#cbd5e1"); d.said = 2.4; }
            }
          }
        }

        // ---- scene ----
        g.fillStyle = dark ? "#0b1220" : "#1e293b"; g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,.04)";
        for (var wx = 0; wx < W; wx += 72) g.fillRect(wx, 0, 2, 360);
        // window with evening sky
        g.fillStyle = dark ? "#111c30" : "#27364d"; rr(g, 596, 52, 104, 92, 8); g.fill();
        g.strokeStyle = "#475569"; g.lineWidth = 4; rr(g, 596, 52, 104, 92, 8); g.stroke();
        g.beginPath(); g.moveTo(648, 52); g.lineTo(648, 144); g.moveTo(596, 98); g.lineTo(700, 98); g.stroke();
        g.fillStyle = "#fde68a";
        for (var si = 0; si < 7; si++) {
          g.beginPath();
          g.arc(612 + (si * 37 + seed * 9) % 80, 64 + (si * 23) % 66, 1.8, 0, 7);
          g.fill();
        }
        g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(678, 74, 10, 0, 7); g.fill();
        g.fillStyle = dark ? "#111c30" : "#27364d"; g.beginPath(); g.arc(673, 70, 9, 0, 7); g.fill();
        // pegboard with tool silhouettes (left)
        g.fillStyle = "rgba(180,83,9,.28)"; rr(g, 18, 120, 92, 150, 8); g.fill();
        g.fillStyle = "rgba(226,232,240,.5)";
        for (var px2 = 0; px2 < 4; px2++) for (var py2 = 0; py2 < 6; py2++) {
          g.beginPath(); g.arc(34 + px2 * 21, 138 + py2 * 23, 2, 0, 7); g.fill();
        }
        g.strokeStyle = "rgba(203,213,225,.75)"; g.lineWidth = 6; g.lineCap = "round";
        g.beginPath(); g.moveTo(44, 160); g.lineTo(44, 210); g.stroke();
        g.beginPath(); g.moveTo(76, 158); g.lineTo(88, 206); g.stroke();
        g.fillStyle = "rgba(248,113,113,.8)"; rr(g, 36, 146, 16, 18, 4); g.fill();
        // floor
        g.fillStyle = dark ? "#131c2c" : "#334155"; g.fillRect(0, 360, W, 80);
        g.fillStyle = "#f59e0b"; g.fillRect(0, 360, W, 5);
        g.fillStyle = "rgba(0,0,0,.25)";
        for (var fx = 30; fx < W; fx += 86) g.fillRect(fx, 392, 46, 4);

        // HUD: pips + timer + load
        for (var hi = 0; hi < TOTAL; hi++) {
          g.fillStyle = hi < delivered ? "#2dd4bf" : "rgba(255,255,255,.2)";
          g.beginPath(); g.arc(38 + hi * 26, 66, 9, 0, 7); g.fill();
          if (hi < delivered) txt(g, "✓", 38 + hi * 26, 67, 11, "#042f2e");
        }
        var left = Math.max(0, CAP - t);
        g.fillStyle = "rgba(0,0,0,.4)"; rr(g, 262, 56, 200, 13, 6); g.fill();
        g.fillStyle = left < 6 ? "#ef4444" : "#f59e0b";
        rr(g, 264, 58, 196 * clamp(left / CAP, 0, 1), 9, 4); g.fill();
        txt(g, left.toFixed(0) + "s", 362, 88, 17, left < 6 ? "#f87171" : "#fde68a");
        txt(g, "on magnet: " + held() + " / " + MAXHOLD, 512, 66, 14, "#a5f3fc");
        if (tooFast && held() > 0 && phase === "play")
          txt(g, "TOO FAST — pieces slipping!", W / 2, 112, 17, "#f87171");

        // scrap bin
        g.fillStyle = "rgba(0,0,0,.35)";
        g.beginPath(); g.ellipse(632, 416, 66, 9, 0, 0, 7); g.fill();
        g.fillStyle = "#0f766e";
        g.beginPath();
        g.moveTo(BIN.x1, BIN.mouthY); g.lineTo(BIN.x2, BIN.mouthY);
        g.lineTo(BIN.x2 - 16, 414); g.lineTo(BIN.x1 + 16, 414);
        g.closePath(); g.fill();
        g.fillStyle = "rgba(255,255,255,.09)";
        for (var bi = 0; bi < 4; bi++) g.fillRect(BIN.x1 + 18 + bi * 30, BIN.mouthY + 16, 9, 96);
        g.fillStyle = "#042f2e";
        g.beginPath(); g.ellipse(632, BIN.mouthY, 66, 13, 0, 0, 7); g.fill();
        // binned pile peeking out
        var pile = Math.min(delivered, 6);
        for (var pj = 0; pj < pile; pj++) {
          drawPiece(g, { kind: kinds[pj % TOTAL], x: 592 + pj * 16, y: BIN.mouthY - 4 - (pj % 2) * 7, rot: pj * 0.7 }, 0.62);
        }
        g.strokeStyle = "#14b8a6"; g.lineWidth = 5;
        g.beginPath(); g.ellipse(632, BIN.mouthY, 66, 13, 0, 0, 7); g.stroke();
        txt(g, "SCRAP BIN", 632, 356, 15, "#ccfbf1");
        txt(g, "drop here", 632, 376, 11, "rgba(204,251,241,.75)");

        // decoys + ground/falling pieces (shadows first)
        for (var d2 = 0; d2 < decoys.length; d2++) drawDecoy(g, decoys[d2], now);
        for (var gi = 0; gi < pieces.length; gi++) {
          var gp = pieces[gi];
          if (gp.state === "ground" || gp.state === "falling") {
            g.fillStyle = "rgba(0,0,0,.3)";
            g.beginPath(); g.ellipse(gp.x, 414, 17, 4.5, 0, 0, 7); g.fill();
            drawPiece(g, gp, 1);
          }
        }
        // magnet field rings when close to metal
        var nearMetal = false;
        for (var ni = 0; ni < pieces.length; ni++)
          if (pieces[ni].state === "ground" && dist(mx, my, pieces[ni].x, pieces[ni].y) < 90) nearMetal = true;
        if (nearMetal && phase === "play" && !done) {
          g.strokeStyle = "rgba(252,211,77,.55)"; g.lineWidth = 2.5;
          for (var ri = 0; ri < 2; ri++) {
            var rr2 = 34 + ((now * 46 + ri * 26) % 52);
            g.globalAlpha = clamp(1 - rr2 / 96, 0, 1);
            g.beginPath(); g.arc(mx, my + 16, rr2, 0.25, Math.PI - 0.25); g.stroke();
          }
          g.globalAlpha = 1;
        }
        // held pieces under the magnet
        for (var hj = 0; hj < pieces.length; hj++)
          if (pieces[hj].state === "held") drawPiece(g, pieces[hj], 1);

        // crane rail, trolley, cable, magnet
        g.fillStyle = "#f59e0b"; g.fillRect(0, 22, W, 10);
        g.fillStyle = "#b45309";
        for (var rx = 12; rx < W; rx += 44) g.fillRect(rx, 22, 5, 10);
        var trolX = clamp(mx, 48, W - 48);
        g.fillStyle = "#475569"; rr(g, trolX - 30, 14, 60, 26, 6); g.fill();
        g.fillStyle = "#1e293b";
        g.beginPath(); g.arc(trolX - 17, 40, 7, 0, 7); g.arc(trolX + 17, 40, 7, 0, 7); g.fill();
        g.fillStyle = "#fcd34d"; g.beginPath(); g.arc(trolX, 27, 5, 0, 7); g.fill();
        g.strokeStyle = "#cbd5e1"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(trolX, 40); g.lineTo(mx, my - 24); g.stroke();
        // horseshoe magnet, tilts with swing
        g.save(); g.translate(mx, my); g.rotate(clamp(mvx * 0.00045, -0.4, 0.4));
        g.strokeStyle = "#dc2626"; g.lineWidth = 17; g.lineCap = "butt";
        g.beginPath(); g.arc(0, 2, 24, Math.PI, 0); g.stroke();
        g.fillStyle = "#dc2626";
        g.fillRect(-32.5, 0, 17, 26); g.fillRect(15.5, 0, 17, 26);
        g.fillStyle = "#e2e8f0";
        g.fillRect(-32.5, 18, 17, 8); g.fillRect(15.5, 18, 17, 8);
        g.fillStyle = "#991b1b"; rr(g, -10, -34, 20, 14, 4); g.fill();
        g.restore();

        // particles + floaters
        for (var qi = 0; qi < particles.length; qi++) {
          var qp = particles[qi];
          g.globalAlpha = clamp(qp.life * 1.7, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        for (var fl = 0; fl < floaters.length; fl++) {
          var fo = floaters[fl];
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, fo.x, fo.y, 15, fo.col);
        }
        g.globalAlpha = 1;

        if (phase === "celebrate") txt(g, "Floor spotless — every scrap binned!", W / 2, 150, 21, "#5eead4");
        else if (done) txt(g, "Cleanup done — see your score below!", W / 2, 150, 19, "#fde68a");
        else txt(g, "Hover over metal to latch it — carry gently to the bin!", 300, 428, 15, "rgba(226,232,240,.9)");
      }
    };
  }
});
