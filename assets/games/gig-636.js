// GoofGig #636 — Rock the Hammock
// A tiny everyday gig: the cat is napping in the hammock. Hold to push the
// sway up, let go to let it settle — keep it in the green through the gusts.
registerGame({
  n: 636,
  title: "Rock the Hammock",
  desc: "The cat is napping in the hammock. Hold to push, let go to settle — keep the sway in the green, gusts and all.",
  hint: "<b>Hold</b> to push the hammock, <b>let go</b> to let it settle. Keep the sway needle in the <b>green</b> for 18 seconds — too wild or too still wakes the cat.",
  grades: [
    ["Nap Whisperer", "Eighteen seconds of perfect sway. The cat dreamed in green."],
    ["Gentle Gardener", "Barely a stir. The hammock barely knew you were there."],
    ["Mostly Soothing", "A wobble or two, but the nap survived your technique."],
    ["Gust Magnet", "Every breeze found you holding on at exactly the wrong time."],
    ["Catapult Caretaker", "The cat has filed a formal complaint with the trees."]
  ],
  thumb: function (g) {
    g.fillStyle = "#bae6fd"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#fde68a"; g.beginPath(); g.arc(268, 16, 11, 0, 7); g.fill();
    g.fillStyle = "#86efac"; g.fillRect(0, 74, 300, 18);
    // trees
    var tx = [34, 266];
    for (var i = 0; i < 2; i++) {
      g.fillStyle = "#92400e"; g.fillRect(tx[i] - 4, 34, 8, 44);
      g.fillStyle = "#16a34a";
      g.beginPath(); g.arc(tx[i], 26, 20, 0, 7); g.arc(tx[i] - 14, 36, 13, 0, 7); g.arc(tx[i] + 14, 36, 13, 0, 7); g.fill();
    }
    // hammock
    var cols = ["#f97316", "#facc15", "#14b8a6", "#f97316"];
    for (var s = 0; s < 4; s++) {
      g.strokeStyle = cols[s]; g.lineWidth = 4;
      g.beginPath(); g.moveTo(42, 42 + s * 2);
      g.quadraticCurveTo(150, 82 + s * 3, 258, 42 + s * 2); g.stroke();
    }
    // cat
    g.fillStyle = "#334155";
    g.beginPath(); g.ellipse(150, 62, 26, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(128, 56, 10, 0, 7); g.fill();
    g.beginPath(); g.moveTo(121, 49); g.lineTo(123, 41); g.lineTo(128, 47); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(131, 47); g.lineTo(136, 41); g.lineTo(137, 49); g.closePath(); g.fill();
    g.strokeStyle = "#f8fafc"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(124, 56, 3, 0.2, Math.PI - 0.2); g.stroke();
    g.beginPath(); g.arc(133, 56, 3, 0.2, Math.PI - 0.2); g.stroke();
    txt(g, "z z", 112, 38, 11, "#0369a1");
    txt(g, "ROCK THE HAMMOCK", 150, 12, 11, "#075985");
  },
  create: function (api) {
    var DUR = 18;
    var done = false, t = 0, holding = false;
    var energy = 50, phase = 0;
    var inZone = 0, streak = 0, bestStreak = 0, stirs = 0, stirCool = 0;
    var gustT = 3.2, gustWarn = 0, gusts = 0, gustsRidden = 0, gustCheck = -1;
    var flash = "", flashT = 0, zzz = [];
    var leaves = [];
    for (var i = 0; i < 14; i++) leaves.push({ x: Math.random() * W, y: Math.random() * 300, s: 0.6 + Math.random(), p: Math.random() * 7 });

    function inSweet() { return energy >= 30 && energy <= 70; }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(inZone / DUR * 100 - stirs * 3), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Time in the sweet sway", value: clamp(inZone / DUR * 100, 0, 100), text: inZone.toFixed(1) + " of " + DUR + " seconds", good: inZone >= DUR * 0.7 },
        { label: "Longest calm streak", value: clamp(bestStreak / 8 * 100, 0, 100), text: bestStreak.toFixed(1) + " seconds unbroken", good: bestStreak >= 5 },
        { label: "Gusts ridden out", value: gusts ? clamp(gustsRidden / gusts * 100, 0, 100) : 100, text: gustsRidden + " of " + gusts + " gusts", good: gustsRidden >= gusts - 1 },
        { label: "Cat stirs", value: clamp(100 - stirs * 25, 0, 100), text: stirs + (stirs === 1 ? " stir" : " stirs"), good: stirs === 0 }
      ] });
    }
    function stir(msg) {
      if (stirCool > 0) return;
      stirCool = 1.6; stirs++; streak = 0;
      flash = msg; flashT = 1.2; sndBad();
      if (gustCheck > 0) gustCheck = -1;
    }
    function tree(g, x, flip) {
      g.fillStyle = "#92400e";
      g.beginPath();
      g.moveTo(x - 13, 392); g.quadraticCurveTo(x - 6, 270, x - 4, 168);
      g.lineTo(x + 9, 168); g.quadraticCurveTo(x + 8, 280, x + 15, 392);
      g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x - 2, 380); g.quadraticCurveTo(x + 2, 290, x, 200); g.stroke();
      // branch toward the hammock
      g.strokeStyle = "#92400e"; g.lineWidth = 11; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, 196); g.quadraticCurveTo(x + flip * 34, 178, x + flip * 52, 188); g.stroke();
      g.lineCap = "butt";
      var blobs = [[0, 104, 62], [-46, 132, 42], [46, 130, 44], [-20, 76, 40], [26, 78, 38]];
      for (var i = 0; i < blobs.length; i++) {
        g.fillStyle = i % 2 ? "#22c55e" : "#16a34a";
        g.beginPath(); g.arc(x + blobs[i][0], blobs[i][1], blobs[i][2], 0, 7); g.fill();
      }
      g.fillStyle = "rgba(255,255,255,.14)";
      g.beginPath(); g.arc(x - 18, 88, 34, 0, 7); g.fill();
      // apples
      g.fillStyle = "#ef4444";
      var ap = [[-34, 118], [22, 104], [40, 146], [-8, 140]];
      for (var a = 0; a < ap.length; a++) { g.beginPath(); g.arc(x + ap[a][0], ap[a][1], 6, 0, 7); g.fill(); }
    }
    function drawCat(g, cx, cy, awake, now) {
      var breathe = Math.sin(now * 2.2) * 1.6;
      // tail draped over the edge, tip flicking
      g.strokeStyle = "#334155"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(cx + 62, cy + 2);
      g.quadraticCurveTo(cx + 92, cy + 16, cx + 88 + Math.sin(now * 3.1) * 6, cy + 40); g.stroke();
      g.lineCap = "butt";
      // body loaf
      g.fillStyle = "#475569";
      g.beginPath(); g.ellipse(cx + 8, cy, 66, 25 + breathe, 0, 0, 7); g.fill();
      g.fillStyle = "#64748b";
      g.beginPath(); g.ellipse(cx + 14, cy - 8, 52, 17 + breathe, 0, 0, 7); g.fill();
      // stripes
      g.strokeStyle = "rgba(15,23,42,.35)"; g.lineWidth = 5;
      for (var s = 0; s < 4; s++) {
        g.beginPath(); g.arc(cx - 8 + s * 20, cy - 16, 12, Math.PI * 1.15, Math.PI * 1.7); g.stroke();
      }
      // paws tucked out front
      g.fillStyle = "#475569";
      g.beginPath(); g.ellipse(cx - 52, cy + 14, 16, 8, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(cx - 30, cy + 18, 16, 8, 0, 0, 7); g.fill();
      // head resting on paws
      var hx = cx - 58, hy = cy - 8 + breathe * 0.5;
      g.fillStyle = "#475569"; g.beginPath(); g.arc(hx, hy, 27, 0, 7); g.fill();
      g.beginPath(); g.moveTo(hx - 20, hy - 16); g.lineTo(hx - 16, hy - 36); g.lineTo(hx - 2, hy - 22); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(hx + 4, hy - 23); g.lineTo(hx + 17, hy - 37); g.lineTo(hx + 21, hy - 15); g.closePath(); g.fill();
      g.fillStyle = "#f9a8d4";
      g.beginPath(); g.moveTo(hx - 16, hy - 19); g.lineTo(hx - 14, hy - 30); g.lineTo(hx - 6, hy - 21); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(hx + 8, hy - 22); g.lineTo(hx + 15, hy - 31); g.lineTo(hx + 17, hy - 18); g.closePath(); g.fill();
      // muzzle
      g.fillStyle = "#e2e8f0"; g.beginPath(); g.ellipse(hx - 4, hy + 12, 15, 10, 0, 0, 7); g.fill();
      g.fillStyle = "#f472b6";
      g.beginPath(); g.moveTo(hx - 9, hy + 7); g.lineTo(hx + 1, hy + 7); g.lineTo(hx - 4, hy + 12); g.closePath(); g.fill();
      if (awake) {
        g.fillStyle = "#facc15";
        g.beginPath(); g.arc(hx - 13, hy - 2, 6, 0, 7); g.arc(hx + 8, hy - 2, 6, 0, 7); g.fill();
        g.fillStyle = "#0f172a";
        g.beginPath(); g.ellipse(hx - 13, hy - 2, 2, 5, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(hx + 8, hy - 2, 2, 5, 0, 0, 7); g.fill();
      } else {
        g.strokeStyle = "#0f172a"; g.lineWidth = 2.6;
        g.beginPath(); g.arc(hx - 13, hy - 4, 6, 0.25, Math.PI - 0.25); g.stroke();
        g.beginPath(); g.arc(hx + 8, hy - 4, 6, 0.25, Math.PI - 0.25); g.stroke();
      }
      // whiskers
      g.strokeStyle = "rgba(248,250,252,.8)"; g.lineWidth = 1.4;
      for (var wI = -1; wI <= 1; wI++) {
        g.beginPath(); g.moveTo(hx - 14, hy + 10 + wI * 3); g.lineTo(hx - 36, hy + 6 + wI * 6); g.stroke();
        g.beginPath(); g.moveTo(hx + 6, hy + 10 + wI * 3); g.lineTo(hx + 28, hy + 6 + wI * 6); g.stroke();
      }
    }

    return {
      status: function () {
        if (done) return "Nap over — see your score below!";
        return "Keep the sway in the green — " + Math.max(0, Math.ceil(DUR - t)) + "s of nap left.";
      },
      down: function (p, now) { if (!done && !holding) { holding = true; blip(330, 0.07, "sine", 0.05); } },
      move: function (p, now) {},
      up: function (p, now) { holding = false; },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          // sway energy: holding pushes it up, letting go lets it settle
          energy += (holding ? 24 : -9) * dt;
          energy = clamp(energy, 0, 100);
          phase += dt * (1.1 + energy / 38);
          if (stirCool > 0) stirCool -= dt;
          if (flashT > 0) flashT -= dt;
          if (inSweet()) {
            inZone += dt; streak += dt;
            if (streak > bestStreak) bestStreak = streak;
            if (Math.random() < dt * 1.4) zzz.push({ x: 268 + Math.sin(phase) * energy * 0.32, y: 238, life: 0 });
          } else streak = 0;
          if (energy > 94) stir("Too wild! The cat is awake!");
          else if (energy < 6) stir("Too still! The cat noticed.");
          // gusts: warn, then shove the sway up
          if (gustWarn > 0) {
            gustWarn -= dt;
            if (gustWarn <= 0) {
              gusts++; gustCheck = 1.6;
              energy = clamp(energy + 10 + Math.random() * 6, 0, 100);
              flash = "Gust! Let go, let it settle!"; flashT = 1.1;
              blip(190, 0.25, "triangle", 0.09);
              gustT = 3.4 + Math.random() * 1.8;
            }
          } else {
            gustT -= dt;
            if (gustT <= 0 && t < DUR - 2.2) { gustWarn = 0.85; flash = "Leaves rustling... gust coming!"; flashT = 0.85; }
          }
          if (gustCheck > 0) {
            gustCheck -= dt;
            if (gustCheck <= 0) { gustsRidden++; sndGood(); }
          }
          if (t >= DUR) fin();
        }
        // sky and garden
        g.fillStyle = dark ? "#164e63" : "#bae6fd"; g.fillRect(0, 0, W, H);
        g.fillStyle = "#fde68a"; g.beginPath(); g.arc(648, 52, 30, 0, 7); g.fill();
        g.fillStyle = "rgba(253,230,138,.35)"; g.beginPath(); g.arc(648, 52, 44, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)";
        var clouds = [[150, 48], [420, 34], [560, 78]];
        for (var c = 0; c < clouds.length; c++) {
          var cxp = clouds[c][0] + Math.sin(now * 0.08 + c * 2) * 12;
          g.beginPath();
          g.arc(cxp, clouds[c][1], 20, 0, 7); g.arc(cxp + 24, clouds[c][1] + 4, 15, 0, 7); g.arc(cxp - 24, clouds[c][1] + 5, 14, 0, 7);
          g.fill();
        }
        g.fillStyle = dark ? "#14532d" : "#4ade80"; g.fillRect(0, 384, W, H - 384);
        g.fillStyle = dark ? "#166534" : "#22c55e"; g.fillRect(0, 384, W, 10);
        // flowers
        var fl = ["#f472b6", "#facc15", "#ffffff", "#fb923c"];
        for (var f = 0; f < 26; f++) {
          var fx = 18 + ((f * 173) % 684), fy = 402 + ((f * 37) % 30);
          g.fillStyle = fl[f % 4]; g.beginPath(); g.arc(fx, fy, 3.4, 0, 7); g.fill();
          g.fillStyle = "#fef08a"; g.beginPath(); g.arc(fx, fy, 1.4, 0, 7); g.fill();
        }
        // drifting leaves (faster when a gust is coming)
        var wind = gustWarn > 0 ? 190 : 34;
        for (var li = 0; li < leaves.length; li++) {
          var lf = leaves[li];
          if (!done) { lf.x += wind * lf.s * dt; lf.y += Math.sin(now * 2 + lf.p) * 22 * dt + 7 * dt; }
          if (lf.x > W + 12) { lf.x = -12; lf.y = 60 + Math.random() * 260; }
          if (lf.y > 392) lf.y = 70;
          g.fillStyle = li % 3 ? "#65a30d" : "#eab308";
          g.beginPath(); g.ellipse(lf.x, lf.y, 6 * lf.s, 3.4 * lf.s, now * 1.6 + lf.p, 0, 7); g.fill();
        }
        tree(g, 92, 1);
        tree(g, 628, -1);
        // hammock, swinging with the sway energy
        var sway = Math.sin(phase) * energy * 0.34;
        var bob = Math.abs(Math.cos(phase)) * energy * 0.07;
        var ax = 144, ay = 192, bx = 576, by = 192;
        var midX = 360 + sway, midY = 322 + bob;
        g.strokeStyle = "#78350f"; g.lineWidth = 3;
        for (var rI = -2; rI <= 2; rI++) {
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 42 + sway * 0.25, ay + 44 + rI * 7); g.stroke();
          g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 42 + sway * 0.25, by + 44 + rI * 7); g.stroke();
        }
        var stripes = ["#f97316", "#facc15", "#14b8a6", "#fb7185", "#f97316"];
        for (var sI = 0; sI < stripes.length; sI++) {
          g.strokeStyle = stripes[sI]; g.lineWidth = 13;
          g.beginPath();
          g.moveTo(ax + 40 + sway * 0.25, ay + 40 + sI * 8);
          g.quadraticCurveTo(midX, midY + sI * 9, bx - 40 + sway * 0.25, by + 40 + sI * 8);
          g.stroke();
        }
        // shadow on the grass
        g.fillStyle = "rgba(0,0,0,.14)";
        g.beginPath(); g.ellipse(midX, 404, 150 - energy * 0.3, 12, 0, 0, 7); g.fill();
        var awake = stirCool > 0.7 || energy > 94 || energy < 6;
        drawCat(g, midX, midY - 34, awake, now);
        // zzz bubbles
        for (var z = zzz.length - 1; z >= 0; z--) {
          var zb = zzz[z]; zb.life += dt; zb.y -= 26 * dt; zb.x -= 12 * dt;
          if (zb.life > 1.8) { zzz.splice(z, 1); continue; }
          txt(g, "z", zb.x, zb.y, 13 + zb.life * 7, "rgba(3,105,161," + (1 - zb.life / 1.8) + ")");
        }
        // header: time left + nap quality
        txt(g, "Nap left: " + Math.max(0, Math.ceil(DUR - t)) + "s", 24, 26, 17, dark ? "#e0f2fe" : "#075985", "left");
        txt(g, "Sweet sway: " + Math.round(inZone / DUR * 100) + "%", W - 24, 26, 17, dark ? "#e0f2fe" : "#075985", "right");
        if (flashT > 0 && flash) txt(g, flash, W / 2, 58, 20, energy > 94 || energy < 6 ? "#dc2626" : "#b45309");
        // sway meter
        var mx = 150, mw = 420, my = 414;
        g.fillStyle = "rgba(15,23,42,.55)"; rr(g, mx - 8, my - 22, mw + 16, 44, 12); g.fill();
        g.fillStyle = "#f87171"; rr(g, mx, my - 8, mw * 0.30, 15, 7); g.fill();
        g.fillStyle = "#4ade80"; g.fillRect(mx + mw * 0.30, my - 8, mw * 0.40, 15);
        g.fillStyle = "#f87171"; rr(g, mx + mw * 0.65, my - 8, mw * 0.30, 15, 7); g.fill();
        g.fillStyle = "#facc15"; g.fillRect(mx + mw * 0.30 - 3, my - 8, 6, 15); g.fillRect(mx + mw * 0.70 - 3, my - 8, 6, 15);
        var nx = mx + mw * energy / 100;
        g.fillStyle = "#0f172a";
        g.beginPath(); g.moveTo(nx - 8, my - 18); g.lineTo(nx + 8, my - 18); g.lineTo(nx, my - 6); g.closePath(); g.fill();
        g.fillRect(nx - 2, my - 8, 4, 15);
        txt(g, "TOO STILL", mx + mw * 0.15, my + 16, 11, "#fecaca");
        txt(g, "JUST RIGHT", mx + mw * 0.5, my + 16, 11, "#bbf7d0");
        txt(g, "TOO WILD", mx + mw * 0.85, my + 16, 11, "#fecaca");
        txt(g, done ? "Nap over!" : (holding ? "PUSHING..." : "HOLD TO PUSH"), W / 2, my - 32, 15, holding ? "#ea580c" : (dark ? "#e0f2fe" : "#075985"));
      }
    };
  }
});
