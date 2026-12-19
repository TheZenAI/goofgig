// GoofGig #643 — Shovel the Driveway
// A tiny everyday gig: fresh snow fell overnight and the car is not
// going anywhere until the driveway is clear. Steer the shovel,
// sweep every patch, mind the ice hiding underneath.
registerGame({
  n: 643,
  title: "Shovel the Driveway",
  desc: "Fresh snow, one shovel, 25 seconds. Clear the whole driveway — watch for ice hiding under the drifts.",
  hint: "Move your pointer to <b>steer the shovel</b>. Sweep every snowy patch clear in 25 seconds — deep drifts need <b>two passes</b>, and bare ice will send you sliding!",
  grades: [
    ["Driveway Royalty", "Bare asphalt, straight edges. The neighbours are taking notes."],
    ["Snow-Day Hero", "Nearly spotless. The car can leave whenever it likes."],
    ["Good Enough to Drive", "A clear path and a few snowy souvenirs. It'll do."],
    ["Half-Shovelled Optimist", "You cleared a route. Sort of. In spirit."],
    ["Snowed In and Proud", "The driveway won. Hot chocolate is a valid strategy."],
  ],
  thumb: function (g) {
    g.fillStyle = "#dbeafe"; g.fillRect(0, 0, 300, 92);
    // garage across the top
    g.fillStyle = "#94a3b8"; g.fillRect(88, 0, 150, 30);
    g.strokeStyle = "rgba(71,85,105,.6)"; g.lineWidth = 2;
    for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(88, 8 + i * 7); g.lineTo(238, 8 + i * 7); g.stroke(); }
    // driveway with a cleared zigzag path
    g.fillStyle = "#f8fafc"; g.fillRect(88, 30, 150, 62);
    g.strokeStyle = "#475569"; g.lineWidth = 17; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(112, 92); g.lineTo(196, 66); g.lineTo(122, 46); g.lineTo(206, 32); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(112, 92); g.lineTo(196, 66); g.lineTo(122, 46); g.lineTo(206, 32); g.stroke();
    // snowbanks + pine
    g.fillStyle = "#ffffff";
    g.beginPath(); g.ellipse(66, 88, 52, 15, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(262, 88, 48, 15, 0, 0, 7); g.fill();
    g.fillStyle = "#166534";
    g.beginPath(); g.moveTo(38, 12); g.lineTo(58, 52); g.lineTo(18, 52); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(38, 30); g.lineTo(62, 70); g.lineTo(14, 70); g.closePath(); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(38, 12, 6, 0, 7); g.fill();
    // shoveller
    g.strokeStyle = "#92400e"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(196, 66); g.lineTo(220, 78); g.stroke();
    g.fillStyle = "#dc2626"; rr(g, 216, 74, 18, 10, 3); g.fill();
    g.fillStyle = "#2563eb"; g.beginPath(); g.arc(192, 60, 11, 0, 7); g.fill();
    g.fillStyle = "#f2c29b"; g.beginPath(); g.arc(192, 50, 7, 0, 7); g.fill();
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(192, 47, 7, Math.PI, 0); g.fill();
    txt(g, "25 SECONDS!", 262, 22, 11, "#1e40af");
    txt(g, "MIND THE ICE", 260, 40, 9, "#1e40af");
  },
  create: function (api) {
    var TIME = 25;
    var done = false, t = 0;
    var DX = 96, DY = 104, CELL = 30, COLS = 18, ROWS = 9;
    var cells = [], totalWork = 0, doneWork = 0;
    var driftsTotal = 0, driftsCleared = 0;
    var slips = 0;
    var gustAt = [8, 16], gustMsg = 0;
    var scrapeSoundAt = -9, stepAt = 0;
    var spray = [], flakes = [], prints = [];
    var i, j;

    for (j = 0; j < ROWS; j++) {
      for (i = 0; i < COLS; i++) {
        var drift = Math.random() < 0.16;
        var depth = drift ? 2 : 1;
        cells.push({
          cx: DX + i * CELL + CELL / 2, cy: DY + j * CELL + CELL / 2,
          col: i, row: j, depth: depth, maxDepth: depth, scrape: 0,
          ice: Math.random() < 0.07, iceCool: 0,
          sparkle: Math.random()
        });
        totalWork += depth;
        if (drift) driftsTotal++;
      }
    }
    for (i = 0; i < 46; i++)
      flakes.push({ x: Math.random() * W, y: Math.random() * H, s: 18 + Math.random() * 34, r: 1.4 + Math.random() * 2.2, ph: Math.random() * 7 });

    var hero = { x: 360, y: 398, vx: 0, vy: 0, tx: 360, ty: 398, active: false, face: -Math.PI / 2, slip: 0, walk: 0 };

    function clearedPct() { return totalWork ? doneWork / totalWork * 100 : 100; }
    function bladePos() {
      return { x: hero.x + Math.cos(hero.face) * 30, y: hero.y + Math.sin(hero.face) * 30 };
    }
    function fin() {
      if (done) return; done = true;
      var pct = clearedPct();
      var steady = clamp(100 - slips * 20, 0, 100);
      var score = pct * 0.85 + steady * 0.15;
      if (pct >= 99.5) score += clamp((TIME - t) * 0.8, 0, 6);
      score = clamp(Math.round(score), 0, 100);
      if (score >= 70) sndGood(); else sndBad();
      api.finish({ score: score, rows: [
        { label: "Driveway cleared", value: clamp(pct, 0, 100), text: Math.round(pct) + "% of the snow gone", good: pct >= 85 },
        { label: "Deep drifts", value: driftsTotal ? driftsCleared / driftsTotal * 100 : 100, text: driftsCleared + " of " + driftsTotal + " drifts flattened", good: driftsTotal === 0 || driftsCleared >= driftsTotal * 0.8 },
        { label: "Slips on ice", value: steady, text: slips === 0 ? "never lost your footing" : slips + (slips === 1 ? " graceful slide" : " graceful slides"), good: slips <= 1 },
        { label: "Time", value: clamp(t / TIME * 100, 0, 100), text: pct >= 99.5 && t < TIME ? "done with " + Math.ceil(TIME - t) + "s to spare" : "used the full 25 seconds", good: pct >= 99.5 }
      ] });
    }
    function gust() {
      var added = 0, guard = 0;
      while (added < 6 && guard < 90) {
        guard++;
        var c = cells[Math.floor(Math.random() * cells.length)];
        if (c.depth === 0 && dist(c.cx, c.cy, hero.x, hero.y) > 130) {
          c.depth = 1; c.scrape = 0; doneWork--; added++;
        }
      }
      if (added > 0) { gustMsg = 1.6; blip(180, 0.22, "triangle", 0.06); }
    }
    function scrape(dt, now) {
      var speed = Math.sqrt(hero.vx * hero.vx + hero.vy * hero.vy);
      if (speed < 45 || hero.slip > 0) return;
      var b = bladePos();
      var hit = false;
      for (var k = 0; k < cells.length; k++) {
        var c = cells[k];
        if (c.depth <= 0) continue;
        if (dist(b.x, b.y, c.cx, c.cy) > 34) continue;
        hit = true;
        c.scrape += dt * clamp(speed / 190, 0.7, 1.5);
        if (c.scrape >= 0.2) {
          c.scrape = 0; c.depth--; doneWork++;
          if (c.maxDepth === 2 && c.depth === 0) driftsCleared++;
          for (var s = 0; s < 5; s++)
            spray.push({ x: c.cx, y: c.cy, vx: -hero.vx * 0.35 + (Math.random() - 0.5) * 130,
              vy: -hero.vy * 0.35 - 30 - Math.random() * 60, life: 0.45, r: 2 + Math.random() * 3 });
          if (now - scrapeSoundAt > 0.16) {
            scrapeSoundAt = now;
            blip(c.depth === 0 ? 520 : 300, 0.06, "triangle", 0.04);
          }
        }
      }
      if (hit && Math.random() < 0.5)
        spray.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 50, life: 0.35, r: 1.8 + Math.random() * 2.4 });
      if (clearedPct() >= 99.5) fin();
    }
    function checkIce(dt) {
      for (var k = 0; k < cells.length; k++) {
        var c = cells[k];
        if (c.iceCool > 0) c.iceCool -= dt;
        if (!c.ice || c.depth > 0 || c.iceCool > 0 || hero.slip > 0) continue;
        var speed = Math.sqrt(hero.vx * hero.vx + hero.vy * hero.vy);
        if (speed > 120 && dist(hero.x, hero.y, c.cx, c.cy) < 20) {
          hero.slip = 0.75; slips++; c.iceCool = 4;
          hero.vx *= 1.35; hero.vy *= 1.35;
          sndBad();
          txtFlash = 1;
        }
      }
    }
    var txtFlash = 0;

    function drawHouse(g, dark) {
      // house wall + garage door
      g.fillStyle = dark ? "#334155" : "#cbd5e1"; g.fillRect(70, 44, 580, 60);
      g.fillStyle = dark ? "#1e293b" : "#94a3b8"; g.fillRect(70, 44, 580, 10);
      g.fillStyle = dark ? "#475569" : "#e2e8f0"; rr(g, 196, 54, 328, 50, 4); g.fill();
      g.strokeStyle = dark ? "rgba(226,232,240,.35)" : "rgba(100,116,139,.55)"; g.lineWidth = 2;
      for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(196, 66 + i * 11); g.lineTo(524, 66 + i * 11); g.stroke(); }
      for (i = 0; i < 4; i++) {
        g.fillStyle = dark ? "#fbbf24" : "#bae6fd";
        rr(g, 222 + i * 76, 58, 52, 12, 3); g.fill();
      }
      // warm window + door wreath
      g.fillStyle = "#f59e0b"; rr(g, 104, 58, 44, 36, 4); g.fill();
      g.strokeStyle = dark ? "#78350f" : "#92400e"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(126, 58); g.lineTo(126, 94); g.moveTo(104, 76); g.lineTo(148, 76); g.stroke();
      g.fillStyle = dark ? "#7f1d1d" : "#b91c1c"; rr(g, 566, 54, 48, 50, 4); g.fill();
      g.strokeStyle = "#16a34a"; g.lineWidth = 6;
      g.beginPath(); g.arc(590, 74, 11, 0, 7); g.stroke();
      g.fillStyle = "#ef4444"; g.beginPath(); g.arc(590, 63, 4, 0, 7); g.fill();
    }
    function drawTree(g, x, y, s, dark) {
      g.fillStyle = "#92400e"; g.fillRect(x - 4 * s, y + 34 * s, 8 * s, 14 * s);
      g.fillStyle = dark ? "#14532d" : "#166534";
      g.beginPath(); g.moveTo(x, y - 44 * s); g.lineTo(x + 26 * s, y + 6 * s); g.lineTo(x - 26 * s, y + 6 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x, y - 22 * s); g.lineTo(x + 32 * s, y + 38 * s); g.lineTo(x - 32 * s, y + 38 * s); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)";
      g.beginPath(); g.ellipse(x, y - 40 * s, 10 * s, 5 * s, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x - 14 * s, y + 4 * s, 13 * s, 4 * s, -0.4, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 16 * s, y + 24 * s, 14 * s, 4 * s, 0.4, 0, 7); g.fill();
    }
    function drawSnowman(g, x, y, now) {
      var bob = Math.sin(now * 1.4) * 1.5;
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
      g.beginPath(); g.arc(x, y - 26 + bob, 13, 0, 7); g.fill();
      g.fillStyle = "#1f2937";
      g.beginPath(); g.arc(x - 4, y - 29 + bob, 2, 0, 7); g.fill();
      g.beginPath(); g.arc(x + 4, y - 29 + bob, 2, 0, 7); g.fill();
      g.fillStyle = "#f97316";
      g.beginPath(); g.moveTo(x, y - 25 + bob); g.lineTo(x + 13, y - 22 + bob); g.lineTo(x, y - 21 + bob); g.closePath(); g.fill();
      g.strokeStyle = "#92400e"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(x - 14, y - 8); g.lineTo(x - 30, y - 22 + bob); g.stroke();
      g.beginPath(); g.moveTo(x + 14, y - 8); g.lineTo(x + 29, y - 16 - bob); g.stroke();
      g.fillStyle = "#dc2626"; rr(g, x - 12, y - 16 + bob, 24, 6, 3); g.fill();
    }

    return {
      status: function () {
        if (done) return "Driveway done — see your score below!";
        return "Clear the driveway! " + Math.round(clearedPct()) + "% clear, " +
          Math.max(0, Math.ceil(TIME - t)) + "s left.";
      },
      down: function (p, now) { hero.tx = p.x; hero.ty = p.y; hero.active = true; },
      move: function (p, now) { hero.tx = p.x; hero.ty = p.y; hero.active = true; },
      up: function (p, now) { hero.tx = p.x; hero.ty = p.y; },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          for (i = gustAt.length - 1; i >= 0; i--)
            if (t >= gustAt[i]) { gustAt.splice(i, 1); gust(); }
          if (t >= TIME) fin();
        }
        if (gustMsg > 0) gustMsg -= dt;
        if (txtFlash > 0) txtFlash -= dt;

        // --- hero movement ---
        if (!done) {
          if (hero.slip > 0) {
            hero.slip -= dt;
            hero.vx *= Math.pow(0.35, dt); hero.vy *= Math.pow(0.35, dt);
          } else if (hero.active) {
            var dx = hero.tx - hero.x, dy = hero.ty - hero.y;
            var d = Math.sqrt(dx * dx + dy * dy);
            var want = clamp(d * 4.2, 0, 315);
            var wvx = d > 4 ? dx / d * want : 0, wvy = d > 4 ? dy / d * want : 0;
            hero.vx += (wvx - hero.vx) * clamp(dt * 7, 0, 1);
            hero.vy += (wvy - hero.vy) * clamp(dt * 7, 0, 1);
          }
          hero.x = clamp(hero.x + hero.vx * dt, 44, W - 44);
          hero.y = clamp(hero.y + hero.vy * dt, 66, H - 26);
          var spd = Math.sqrt(hero.vx * hero.vx + hero.vy * hero.vy);
          if (spd > 30) {
            var targetFace = Math.atan2(hero.vy, hero.vx);
            var diff = targetFace - hero.face;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            hero.face += diff * clamp(dt * (hero.slip > 0 ? 9 : 12), 0, 1);
            hero.walk += dt * spd * 0.055;
            if (now - stepAt > 0.34) {
              stepAt = now;
              prints.push({ x: hero.x, y: hero.y + 12, a: hero.face, life: 5 });
              if (prints.length > 42) prints.shift();
            }
          }
          scrape(dt, now);
          checkIce(dt);
        }

        // --- scene ---
        g.fillStyle = dark ? "#1e3a5f" : "#dbeafe"; g.fillRect(0, 0, W, H);
        // lawns
        g.fillStyle = dark ? "#e8eef7" : "#f1f5f9"; g.fillRect(0, 100, W, H - 100);
        // street
        g.fillStyle = dark ? "#334155" : "#64748b"; g.fillRect(0, 378, W, 62);
        g.fillStyle = "rgba(250,204,21,.85)";
        for (i = 0; i < 9; i++) g.fillRect(18 + i * 82, 406, 42, 6);
        g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(0, 378, W, 7);

        drawHouse(g, dark);

        // driveway base (bare asphalt)
        g.fillStyle = dark ? "#3f4c63" : "#52627a";
        rr(g, DX - 6, DY - 6, COLS * CELL + 12, ROWS * CELL + 12, 10); g.fill();
        g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 2;
        g.setLineDash([14, 12]);
        g.beginPath(); g.moveTo(360, DY); g.lineTo(360, DY + ROWS * CELL); g.stroke();
        g.setLineDash([]);

        // snow cells
        for (var k = 0; k < cells.length; k++) {
          var c = cells[k];
          var x0 = DX + c.col * CELL, y0 = DY + c.row * CELL;
          if (c.depth > 0) {
            var deep = c.depth === 2;
            g.fillStyle = deep ? "#ffffff" : (dark ? "#eef4fc" : "#f8fafc");
            rr(g, x0 + 1, y0 + 1, CELL - 2, CELL - 2, 9); g.fill();
            if (deep) {
              g.fillStyle = "rgba(191,219,254,.9)";
              g.beginPath(); g.ellipse(c.cx, c.cy + 4, 12, 8, 0, 0, 7); g.fill();
              g.fillStyle = "rgba(255,255,255,.95)";
              g.beginPath(); g.ellipse(c.cx - 3, c.cy - 2, 9, 6, 0, 0, 7); g.fill();
            } else if (c.scrape > 0) {
              g.fillStyle = "rgba(82,98,122," + (c.scrape / 0.2 * 0.55).toFixed(2) + ")";
              rr(g, x0 + 4, y0 + 4, CELL - 8, CELL - 8, 8); g.fill();
            }
            if (c.sparkle > 0.82) {
              g.fillStyle = "rgba(147,197,253,.9)";
              g.beginPath(); g.arc(c.cx + 7, c.cy - 6, 1.8, 0, 7); g.fill();
            }
          } else if (c.ice) {
            g.fillStyle = "rgba(125,211,252,.55)";
            g.beginPath(); g.ellipse(c.cx, c.cy, 13, 10, 0.4, 0, 7); g.fill();
            g.strokeStyle = "rgba(224,242,254,.9)"; g.lineWidth = 1.6;
            g.beginPath(); g.moveTo(c.cx - 8, c.cy + 3); g.lineTo(c.cx + 2, c.cy - 3); g.lineTo(c.cx + 9, c.cy + 2); g.stroke();
          }
        }

        // footprints
        for (i = prints.length - 1; i >= 0; i--) {
          var pr = prints[i];
          pr.life -= dt;
          if (pr.life <= 0) { prints.splice(i, 1); continue; }
          g.fillStyle = "rgba(100,116,139," + clamp(pr.life / 5 * 0.4, 0, 0.4).toFixed(2) + ")";
          g.beginPath(); g.ellipse(pr.x, pr.y, 5, 3, pr.a, 0, 7); g.fill();
        }

        // snowbanks along the edges
        g.fillStyle = "#ffffff";
        for (i = 0; i < 10; i++) {
          g.beginPath(); g.ellipse(78, 122 + i * 28, 17, 15, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(652, 122 + i * 28, 17, 15, 0, 0, 7); g.fill();
        }
        drawTree(g, 40, 150, 1, dark);
        drawTree(g, 684, 138, 0.9, dark);
        drawTree(g, 676, 300, 1.1, dark);
        drawSnowman(g, 42, 322, now);
        // mailbox
        g.fillStyle = "#92400e"; g.fillRect(676, 384, 6, 34);
        g.fillStyle = "#2563eb"; rr(g, 656, 360, 46, 26, 12); g.fill();
        g.fillStyle = "#ffffff"; rr(g, 654, 356, 50, 9, 5); g.fill();
        g.fillStyle = "#ef4444"; g.fillRect(698, 346, 5, 18); g.fillRect(698, 346, 14, 8);

        // snow spray
        for (i = spray.length - 1; i >= 0; i--) {
          var sp = spray[i];
          sp.life -= dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 340 * dt;
          if (sp.life <= 0) { spray.splice(i, 1); continue; }
          g.fillStyle = "rgba(255,255,255,.95)";
          g.beginPath(); g.arc(sp.x, sp.y, sp.r, 0, 7); g.fill();
        }

        // --- hero (top-down, facing movement) ---
        g.save();
        g.translate(hero.x, hero.y);
        g.fillStyle = "rgba(15,23,42,.22)";
        g.beginPath(); g.ellipse(0, 15, 20, 7, 0, 0, 7); g.fill();
        g.rotate(hero.face + Math.PI / 2 + (hero.slip > 0 ? Math.sin(now * 22) * 0.35 : 0));
        var legSwing = Math.sin(hero.walk) * 7;
        // boots
        g.fillStyle = "#1f2937";
        rr(g, -13, 8 + legSwing * 0.5, 10, 15, 4); g.fill();
        rr(g, 3, 8 - legSwing * 0.5, 10, 15, 4); g.fill();
        // shovel: handle + blade ahead (up = facing)
        g.strokeStyle = "#92400e"; g.lineWidth = 5; g.lineCap = "round";
        g.beginPath(); g.moveTo(9, -2); g.lineTo(5, -34); g.stroke();
        g.fillStyle = "#dc2626"; rr(g, -13, -48, 36, 17, 5); g.fill();
        g.fillStyle = "rgba(255,255,255,.45)"; rr(g, -9, -45, 28, 5, 3); g.fill();
        // coat
        g.fillStyle = "#2563eb";
        g.beginPath(); g.ellipse(0, 2, 17, 19, 0, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.25)";
        g.beginPath(); g.ellipse(-6, -4, 6, 11, 0.3, 0, 7); g.fill();
        // arms to the handle
        g.strokeStyle = "#1d4ed8"; g.lineWidth = 9;
        g.beginPath(); g.moveTo(-13, -4); g.lineTo(6, -16); g.stroke();
        g.beginPath(); g.moveTo(13, -4); g.lineTo(8, -27); g.stroke();
        g.fillStyle = "#f59e0b";
        g.beginPath(); g.arc(6, -16, 5.5, 0, 7); g.fill();
        g.beginPath(); g.arc(8, -27, 5.5, 0, 7); g.fill();
        // head + bobble hat + scarf
        g.fillStyle = "#f2c29b"; g.beginPath(); g.arc(0, -10, 10, 0, 7); g.fill();
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(0, -13, 10.5, Math.PI * 0.95, Math.PI * 2.05); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(0, -24, 4.5, 0, 7); g.fill();
        g.strokeStyle = "#f59e0b"; g.lineWidth = 6;
        g.beginPath(); g.arc(0, -6, 10, 0.3, Math.PI - 0.3); g.stroke();
        g.restore();

        if (txtFlash > 0) txt(g, "WHOA — ICE!", hero.x, hero.y - 58, 19, "#0284c7");
        if (gustMsg > 0) txt(g, "A gust dusts the driveway again!", W / 2, 92, 17, dark ? "#bfdbfe" : "#1e40af");

        // falling snow
        g.fillStyle = "rgba(255,255,255,.9)";
        for (i = 0; i < flakes.length; i++) {
          var fl = flakes[i];
          fl.y += fl.s * dt; fl.x += Math.sin(now * 1.6 + fl.ph) * 14 * dt;
          if (fl.y > H + 4) { fl.y = -4; fl.x = Math.random() * W; }
          g.beginPath(); g.arc(fl.x, fl.y, fl.r, 0, 7); g.fill();
        }

        // header
        txt(g, "SHOVEL THE DRIVEWAY", 24, 26, 20, dark ? "#bfdbfe" : "#1e40af", "left");
        var left = clamp(1 - t / TIME, 0, 1);
        g.fillStyle = dark ? "rgba(255,255,255,.16)" : "rgba(30,64,175,.18)";
        rr(g, 300, 15, 190, 20, 10); g.fill();
        g.fillStyle = left < 0.22 ? "#ef4444" : "#2563eb";
        if (left > 0.01) { rr(g, 300, 15, Math.max(20, 190 * left), 20, 10); g.fill(); }
        txt(g, Math.max(0, Math.ceil(TIME - t)) + "s", 395, 25, 14, "#ffffff");
        txt(g, Math.round(clearedPct()) + "% clear", 696, 26, 18, dark ? "#bfdbfe" : "#1e40af", "right");

        if (done) txt(g, "Driveway done — see your score below!", W / 2, 426, 17, "#ffffff");
        else txt(g, "Steer the shovel over every snowy patch — drifts need two passes, ice sends you sliding!", W / 2, 426, 15, "#ffffff");
      }
    };
  }
});
