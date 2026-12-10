// GoofGig #634 — Seagull Snack Run
// A tiny everyday gig: beachgoers drop fries from the pier — steer the seagull to catch them, dodge the beach balls.
registerGame({
  n: 634,
  title: "Seagull Snack Run",
  desc: "Fries rain off the pier. Steer the seagull to catch them — and dodge the beach balls.",
  hint: "Move your pointer to steer the seagull. Catch <b>fries</b>, dodge <b>beach balls</b>. 20 seconds.",
  grades: [
    ["Fry King of the Pier", "The seagull ate like royalty and never touched a ball."],
    ["Top Gull", "Nearly every fry found its beak."],
    ["Hungry Gull", "A decent haul, with a few fries lost to the sand."],
    ["Picky Pecker", "More balls than fries. The pier is unimpressed."],
    ["Beached Gull", "The fries fell, the balls bounced, and you caught mostly air."]
  ],
  thumb: function (g) {
    g.fillStyle = "#bae6fd"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#fde68a"; g.beginPath(); g.arc(262, 18, 12, 0, 7); g.fill();
    // sea
    g.fillStyle = "#38bdf8"; g.fillRect(0, 58, 300, 34);
    // sand strip
    g.fillStyle = "#fde68a"; g.fillRect(0, 78, 300, 14);
    // pier planks
    g.fillStyle = "#92400e"; g.fillRect(0, 0, 300, 8);
    g.fillStyle = "#78350f"; g.fillRect(20, 0, 4, 8); g.fillRect(90, 0, 4, 8); g.fillRect(160, 0, 4, 8); g.fillRect(230, 0, 4, 8);
    // falling fries
    g.fillStyle = "#facc15";
    g.fillRect(96, 22, 5, 16); g.fillRect(104, 26, 5, 16); g.fillRect(112, 22, 5, 16);
    g.fillRect(196, 30, 5, 16); g.fillRect(204, 34, 5, 16);
    // beach ball
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(150, 46, 12, 0, 7); g.fill();
    g.fillStyle = "#f8fafc"; g.beginPath(); g.moveTo(150, 46); g.arc(150, 46, 12, -1.2, 0.6); g.closePath(); g.fill();
    // seagull
    g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(140, 72, 22, 9, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(160, 66, 7, 0, 7); g.fill();
    g.fillStyle = "#f59e0b"; g.beginPath(); g.moveTo(166, 66); g.lineTo(174, 68); g.lineTo(166, 70); g.closePath(); g.fill();
    g.fillStyle = "#0f172a"; g.beginPath(); g.arc(161, 64, 1.5, 0, 7); g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(130, 66); g.quadraticCurveTo(118, 52, 104, 56); g.stroke();
    g.beginPath(); g.moveTo(130, 68); g.quadraticCurveTo(118, 82, 104, 78); g.stroke();
    txt(g, "CATCH THE FRIES!", 150, 14, 10, "#0c4a6e");
  },
  create: function (api) {
    var DUR = 20, GULL_Y = 352;
    var done = false, t = 0, spawnT = 0;
    var gx = W / 2, targetX = W / 2;
    var items = [];
    var caught = 0, missed = 0, hits = 0, streak = 0, bestStreak = 0;
    var flash = 0, flashTxt = "", flashCol = "#16a34a";
    var wing = 0;

    function spawn() {
      var isBall = Math.random() < 0.28;
      items.push({
        kind: isBall ? "ball" : "fry",
        x: 40 + Math.random() * (W - 80),
        y: -30,
        vy: 150 + Math.random() * 90,
        sway: Math.random() * 2 * Math.PI,
        swaySpd: 1.5 + Math.random() * 2,
        rot: Math.random() * 6.28
      });
    }
    function fin() {
      if (done) return; done = true;
      var total = caught + missed;
      var acc = total ? Math.round(caught / total * 100) : 0;
      var score = clamp(Math.round(caught * 9 - hits * 12 + bestStreak * 2), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Fries caught", value: clamp(caught / 12 * 100, 0, 100), text: caught + " fries", good: caught >= 8 },
        { label: "Fry accuracy", value: acc, text: acc + "% of dropped fries", good: acc >= 70 },
        { label: "Beach balls dodged", value: clamp((hits === 0 ? 100 : Math.max(0, 100 - hits * 34)), 0, 100), text: hits + " ball" + (hits === 1 ? "" : "s") + " hit you", good: hits === 0 },
        { label: "Best catch streak", value: clamp(bestStreak / 6 * 100, 0, 100), text: bestStreak + " in a row", good: bestStreak >= 5 }
      ] });
    }
    function drawFry(g, x, y, rot) {
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = "#dc2626";
      g.beginPath(); g.moveTo(-13, -4); g.lineTo(13, -4); g.lineTo(9, 12); g.lineTo(-9, 12); g.closePath(); g.fill();
      g.fillStyle = "#facc15";
      g.fillRect(-10, -20, 4, 18); g.fillRect(-3, -23, 4, 21); g.fillRect(4, -20, 4, 18); g.fillRect(10, -17, 4, 15);
      g.restore();
    }
    function drawBall(g, x, y, rot) {
      g.save(); g.translate(x, y); g.rotate(rot);
      var cols = ["#ef4444", "#f8fafc", "#3b82f6", "#facc15", "#22c55e", "#f8fafc"];
      for (var i = 0; i < 6; i++) {
        g.fillStyle = cols[i];
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 17, i * Math.PI / 3, (i + 1) * Math.PI / 3); g.closePath(); g.fill();
      }
      g.fillStyle = "#f8fafc"; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
      g.restore();
    }
    function drawGull(g, x, y, flap) {
      // wings
      g.fillStyle = "#e2e8f0";
      g.beginPath(); g.ellipse(x - 26, y - 12 - flap * 10, 24, 7, -0.5 - flap * 0.3, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 26, y - 12 - flap * 10, 24, 7, 0.5 + flap * 0.3, 0, 7); g.fill();
      // body
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, y, 30, 13, 0, 0, 7); g.fill();
      // tail
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.moveTo(x - 26, y - 2); g.lineTo(x - 42, y - 8); g.lineTo(x - 42, y + 4); g.closePath(); g.fill();
      // head + beak
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x + 26, y - 8, 10, 0, 7); g.fill();
      g.fillStyle = "#f59e0b"; g.beginPath(); g.moveTo(x + 34, y - 9); g.lineTo(x + 46, y - 6); g.lineTo(x + 34, y - 3); g.closePath(); g.fill();
      g.fillStyle = "#0f172a"; g.beginPath(); g.arc(x + 29, y - 10, 2, 0, 7); g.fill();
    }

    return {
      status: function () {
        if (done) return "Snack run over — see your score below!";
        return "Catch fries, dodge beach balls — " + Math.ceil(DUR - t) + "s left";
      },
      down: function (p, now) { targetX = clamp(p.x, 40, W - 40); },
      move: function (p, now) { targetX = clamp(p.x, 40, W - 40); },
      up: function (p, now) { targetX = clamp(p.x, 40, W - 40); },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (flash > 0) flash -= dt;
        if (!done) {
          t += dt;
          wing += dt * 6;
          spawnT += dt;
          if (spawnT >= 0.62) { spawnT = 0; spawn(); }
          gx += (targetX - gx) * Math.min(1, dt * 10);
          if (t >= DUR) { fin(); }
        }
        // sky
        g.fillStyle = dark ? "#0c2437" : "#bae6fd"; g.fillRect(0, 0, W, H);
        // sun
        g.fillStyle = "#fde68a"; g.beginPath(); g.arc(640, 58, 30, 0, 7); g.fill();
        g.fillStyle = dark ? "#fde68a" : "#fef3c7"; g.beginPath(); g.arc(640, 58, 22, 0, 7); g.fill();
        // clouds
        g.fillStyle = dark ? "#1e3a4c" : "#ffffff";
        g.beginPath(); g.ellipse(140, 60, 46, 14, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(180, 52, 34, 12, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(430, 100, 40, 12, 0, 0, 7); g.fill();
        // pier
        g.fillStyle = "#92400e"; g.fillRect(0, 0, W, 16);
        g.fillStyle = "#78350f";
        for (var px = 30; px < W; px += 70) g.fillRect(px, 0, 5, 16);
        // sea
        g.fillStyle = dark ? "#155e75" : "#38bdf8"; g.fillRect(0, 300, W, 60);
        g.fillStyle = dark ? "#0e7490" : "#7dd3fc";
        for (var wv = 0; wv < 5; wv++) {
          var wy = 312 + wv * 10;
          g.beginPath();
          for (var wx = 0; wx <= W; wx += 20) {
            var yy = wy + Math.sin(wx * 0.03 + now * 2 + wv) * 3;
            if (wx === 0) g.moveTo(wx, yy); else g.lineTo(wx, yy);
          }
          g.lineWidth = 2; g.strokeStyle = dark ? "#0e7490" : "#7dd3fc"; g.stroke();
        }
        // sand
        g.fillStyle = dark ? "#57534e" : "#fde68a"; g.fillRect(0, 360, W, 80);
        g.fillStyle = dark ? "#44403c" : "#fcd34d";
        g.beginPath(); g.arc(90, 410, 6, 0, 7); g.fill();
        g.beginPath(); g.arc(600, 400, 5, 0, 7); g.fill();
        g.beginPath(); g.arc(300, 425, 4, 0, 7); g.fill();
        // items
        for (var i = items.length - 1; i >= 0; i--) {
          var it = items[i];
          if (!done) {
            it.y += it.vy * dt;
            it.x += Math.sin(it.sway + t * it.swaySpd) * 22 * dt;
            it.rot += dt * 0.8;
          }
          if (it.kind === "fry") drawFry(g, it.x, it.y, it.rot * 0.2);
          else drawBall(g, it.x, it.y, it.rot);
          if (!done) {
            if (it.y > GULL_Y - 24 && it.y < GULL_Y + 24 && Math.abs(it.x - gx) < 46) {
              if (it.kind === "fry") {
                caught++; streak++; if (streak > bestStreak) bestStreak = streak;
                flash = 0.5; flashTxt = "Yum! +" + streak + " streak"; flashCol = "#16a34a";
                sndGood(); blip();
              } else {
                hits++; streak = 0;
                caught = Math.max(0, caught - 1);
                flash = 0.8; flashTxt = "Ouch! Beach ball!"; flashCol = "#dc2626";
                sndBad();
              }
              items.splice(i, 1);
              continue;
            }
            if (it.y > 400) {
              if (it.kind === "fry") { missed++; streak = 0; }
              items.splice(i, 1);
            }
          }
        }
        // gull
        var flap = Math.sin(wing);
        drawGull(g, gx, GULL_Y, flap);
        // HUD
        txt(g, "Fries " + caught + "   Missed " + missed + "   Balls " + hits, 200, 40, 20, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, Math.ceil(Math.max(0, DUR - t)) + "s", 668, 40, 22, (DUR - t) <= 5 ? "#dc2626" : (dark ? "#e2e8f0" : "#0c4a6e"));
        // timer bar
        g.fillStyle = dark ? "#334155" : "#e0f2fe"; g.fillRect(40, 52, 640, 8);
        g.fillStyle = "#f59e0b"; g.fillRect(40, 52, 640 * clamp(1 - t / DUR, 0, 1), 8);
        if (flash > 0) txt(g, flashTxt, W / 2, 120, 26, flashCol);
        if (streak >= 3) txt(g, "Streak x" + streak + "!", gx, GULL_Y - 46, 18, "#dc2626");
        if (done) txt(g, "The pier is quiet again — see your score below!", W / 2, 420, 20, dark ? "#e2e8f0" : "#0c4a6e");
      }
    };
  }
});
