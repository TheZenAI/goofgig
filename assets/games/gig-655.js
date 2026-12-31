// GoofGig #655 — Ring In the New Year
// A tiny everyday gig, New Year's Eve edition: you are the bell-ringer
// on the town tower. Six pulls of the rope take the clock from 23:00 to
// midnight. The clapper swings faster with every strike, the golden
// strike zone narrows, and from the third strike a rooftop wind starts
// pushing the swing off-centre — watch the flags, tap when the clapper
// crosses the glow, and give the crowd a midnight worth cheering for.
registerGame({
  n: 655,
  title: "Ring In the New Year",
  desc: "Six pulls of the rope take the tower clock from 23:00 to midnight. Tap when the swinging clapper crosses the golden zone — and mind the rooftop wind.",
  hint: "<b>Tap</b> to pull the rope when the <b>clapper</b> swings through the <b>golden zone</b> under the bell. Each strike speeds the swing up and narrows the zone; from the third strike the <b>wind</b> (watch the flags) pushes the swing off-centre. Six strikes, 28 seconds — ring in midnight!",
  grades: [
    ["Midnight Maestro", "Six perfect peals. The whole town set its watches by you."],
    ["Bell of the Ball", "A glorious racket — the crowd is still cheering your name."],
    ["Steady Ringer", "Midnight arrived on time and mostly in tune."],
    ["Wobbly Chimer", "A few clangs, a few clunks. The pigeons have opinions."],
    ["Rope Tangler", "The bell mostly rang itself out of pity. Happy New Year anyway!"],
  ],
  thumb: function (g) {
    g.fillStyle = "#101736"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#f5f0d8"; g.beginPath(); g.arc(268, 20, 11, 0, 7); g.fill();
    g.fillStyle = "#101736"; g.beginPath(); g.arc(262, 16, 10, 0, 7); g.fill();
    g.fillStyle = "#ffffff";
    var sx = [18, 52, 96, 140, 196, 232, 30, 168], sy = [12, 30, 16, 36, 12, 34, 52, 22];
    for (var i = 0; i < sx.length; i++) { g.beginPath(); g.arc(sx[i], sy[i], 1.6, 0, 7); g.fill(); }
    // rooftops
    g.fillStyle = "#1c2450";
    g.fillRect(0, 74, 92, 18); g.fillRect(208, 78, 92, 14);
    g.beginPath(); g.moveTo(0, 74); g.lineTo(46, 58); g.lineTo(92, 74); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(208, 78); g.lineTo(254, 64); g.lineTo(300, 78); g.closePath(); g.fill();
    // tower
    g.fillStyle = "#2a3368"; g.fillRect(128, 30, 44, 62);
    g.fillStyle = "#39448a";
    g.beginPath(); g.moveTo(122, 32); g.lineTo(150, 8); g.lineTo(178, 32); g.closePath(); g.fill();
    // clock
    g.fillStyle = "#f8ead0"; g.beginPath(); g.arc(150, 44, 10, 0, 7); g.fill();
    g.strokeStyle = "#2a3368"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(150, 44); g.lineTo(150, 37); g.stroke();
    g.beginPath(); g.moveTo(150, 44); g.lineTo(155, 44); g.stroke();
    // bell in the arch
    g.fillStyle = "#0d1230"; rr(g, 134, 58, 32, 34, 14); g.fill();
    g.fillStyle = "#f2b93c";
    g.beginPath();
    g.moveTo(150, 60);
    g.bezierCurveTo(140, 60, 138, 70, 137, 78);
    g.lineTo(163, 78);
    g.bezierCurveTo(162, 70, 160, 60, 150, 60);
    g.closePath(); g.fill();
    g.fillRect(135, 78, 30, 4);
    g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(150, 86, 4, 0, 7); g.fill();
    txt(g, "RING IN", 52, 26, 15, "#fde68a");
    txt(g, "THE NEW YEAR", 52, 44, 15, "#fde68a");
  },
  create: function (api) {
    var TOTAL = 6, LIMIT = 28;
    var CX = 360, PIVOT_Y = 196, LEN = 118; // clapper pendulum
    var WIND = [0, 0, 0.11, -0.13, 0.15, -0.11]; // rad, per strike
    var startAt = null, done = false, finished = false;
    var strike = 0;               // pulls made so far
    var phase = 0.9;              // swing phase
    var lock = 0;                 // seconds of ring animation left
    var celebrate = 0;            // >0 while celebrating before finish
    var points = [], hits = 0, perfects = 0, misses = 0;
    var ringFx = 0, ringGood = false, ropePull = 0, crowdBounce = 0;
    var floaters = [], confetti = [], sparks = [];
    var stars = [];
    for (var i = 0; i < 90; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * 250, r: 0.8 + Math.random() * 1.6, tw: Math.random() * 6.28 });
    }
    var crowd = [];
    var hatCols = ["#f43f5e", "#f59e0b", "#22c55e", "#38bdf8", "#a78bfa", "#facc15"];
    for (var c = 0; c < 16; c++) {
      crowd.push({ x: 26 + c * 44 + (c % 3) * 6, h: 34 + (c * 37) % 22, hat: hatCols[c % hatCols.length], ph: c * 1.37 });
    }

    function zoneHalf() { return 0.30 - strike * 0.03; }
    function angle() { return Math.sin(phase) * 0.62 + (WIND[Math.min(strike, TOTAL - 1)] || 0); }
    function clockText() {
      var mins = strike * 10;
      if (mins >= 60) return "00:00";
      return "23:" + (mins < 10 ? "0" : "") + mins;
    }
    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.1 }); }
    function burst(x, y, n, cols) {
      for (var i = 0; i < n; i++) {
        confetti.push({
          x: x, y: y, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 190,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
          col: cols[i % cols.length], life: 1.4 + Math.random() * 0.8, w: 5 + Math.random() * 5
        });
      }
    }
    function finish() {
      if (finished) return;
      finished = true; done = true;
      var sum = 0;
      for (var i = 0; i < points.length; i++) sum += points[i];
      var score = Math.round(sum / TOTAL);
      var left = startAt === null ? LIMIT : clamp(LIMIT - (lastNow - startAt), 0, LIMIT);
      api.finish({
        score: clamp(score, 0, 100),
        rows: [
          { label: "Bell accuracy", value: clamp(score, 0, 100), text: score + " / 100 over six strikes", good: score >= 70 },
          { label: "Clean strikes", value: Math.round(hits / TOTAL * 100), text: hits + " of " + TOTAL + " in the golden zone", good: hits >= 4 },
          { label: "Perfect peals", value: Math.round(perfects / TOTAL * 100), text: perfects + " dead-centre", good: perfects >= 2 },
          { label: "Time to spare", value: clamp(Math.round(left / LIMIT * 100), 0, 100), text: strike >= TOTAL ? Math.ceil(left) + "s left at midnight" : "the clock beat you to it", good: strike >= TOTAL && left >= 6 },
        ],
      });
    }
    var lastNow = 0;

    function pull(now) {
      if (done || lock > 0 || celebrate > 0 || strike >= TOTAL) return;
      var a = angle(), off = Math.abs(a), zone = zoneHalf();
      var pts = Math.round(clamp(100 - off * 155, 0, 100));
      points.push(pts);
      strike++;
      lock = 0.55; ropePull = 1; ringFx = 1;
      var bx = CX + Math.sin(a) * LEN, by = PIVOT_Y + Math.cos(a) * LEN;
      if (off <= 0.06) {
        perfects++; hits++; ringGood = true; crowdBounce = 1;
        sndGood(); blip(880, 0.5, "sine", 0.06); blip(1320, 0.35, "sine", 0.03);
        floater(CX, 150, "PERFECT PEAL!", "#5eead4");
        burst(bx, by, 26, hatCols);
      } else if (off <= zone) {
        hits++; ringGood = true; crowdBounce = 0.7;
        sndGood(); blip(660, 0.4, "sine", 0.05);
        floater(CX, 150, a < 0 ? "a touch early — it rings!" : "a touch late — it rings!", "#a7f3d0");
        burst(bx, by, 12, hatCols);
      } else {
        misses++; ringGood = false;
        sndBad(); blip(180, 0.18, "triangle", 0.05);
        floater(CX, 150, a < 0 ? "CLUNK — too early!" : "CLUNK — too late!", "#fca5a5");
        for (var i = 0; i < 6; i++) sparks.push({ x: bx, y: by, vx: (Math.random() - 0.5) * 160, vy: Math.random() * 90, life: 0.4 });
      }
      if (strike >= TOTAL) {
        celebrate = 1.6;
        burst(CX, 170, 70, hatCols);
        burst(150, 120, 40, hatCols);
        burst(570, 120, 40, hatCols);
      }
    }

    function drawBell(g, now) {
      // tower
      g.fillStyle = "#232b5c"; g.fillRect(288, 128, 144, 250);
      g.fillStyle = "#2c3672"; g.fillRect(288, 128, 144, 14);
      g.fillStyle = "#39448a";
      g.beginPath(); g.moveTo(276, 132); g.lineTo(360, 58); g.lineTo(444, 132); g.closePath(); g.fill();
      g.fillStyle = "#f2b93c"; g.beginPath(); g.arc(360, 56, 6, 0, 7); g.fill();
      // lit windows
      g.fillStyle = "#ffd97a";
      rr(g, 306, 330, 16, 24, 7); g.fill();
      rr(g, 398, 330, 16, 24, 7); g.fill();
      // clock face
      g.fillStyle = "#f8ead0"; g.beginPath(); g.arc(360, 168, 30, 0, 7); g.fill();
      g.strokeStyle = "#c9a24d"; g.lineWidth = 4; g.beginPath(); g.arc(360, 168, 30, 0, 7); g.stroke();
      g.fillStyle = "#2a3368";
      for (var t = 0; t < 12; t++) {
        var ta = t / 12 * 6.283;
        g.beginPath(); g.arc(360 + Math.sin(ta) * 24, 168 - Math.cos(ta) * 24, t % 3 === 0 ? 2.6 : 1.4, 0, 7); g.fill();
      }
      var mins = strike * 10; // minutes past 23:00
      var hourA = ((11 + mins / 60) / 12) * 6.283, minA = (mins / 60) * 6.283;
      g.strokeStyle = "#2a3368"; g.lineCap = "round";
      g.lineWidth = 5; g.beginPath(); g.moveTo(360, 168);
      g.lineTo(360 + Math.sin(hourA) * 15, 168 - Math.cos(hourA) * 15); g.stroke();
      g.lineWidth = 3.5; g.beginPath(); g.moveTo(360, 168);
      g.lineTo(360 + Math.sin(minA) * 22, 168 - Math.cos(minA) * 22); g.stroke();
      // arch opening
      g.fillStyle = "#0d1230"; rr(g, 306, 206, 108, 122, 50); g.fill();
      // golden strike zone: glowing band under the bell mouth
      var zone = zoneHalf();
      var zx = Math.sin(zone) * LEN;
      for (var band = 4; band >= 1; band--) {
        g.fillStyle = "rgba(242,185,60," + (0.10 + (4 - band) * 0.13) + ")";
        g.fillRect(CX - zx * band / 4, 252, zx * band / 2, 76);
      }
      g.strokeStyle = "rgba(253,230,138,.9)"; g.lineWidth = 2;
      g.setLineDash([5, 5]);
      g.beginPath(); g.moveTo(CX, 250); g.lineTo(CX, 330); g.stroke();
      g.setLineDash([]);
      // bell body (sways a little opposite the clapper, pulses when rung)
      var sway = Math.sin(phase) * 0.05 + (ringFx > 0 ? Math.sin(now * 40) * 0.03 * ringFx : 0);
      g.save();
      g.translate(CX, 214); g.rotate(sway);
      g.fillStyle = "#f2b93c";
      g.beginPath();
      g.moveTo(0, -6);
      g.bezierCurveTo(-30, -6, -38, 18, -42, 44);
      g.lineTo(42, 44);
      g.bezierCurveTo(38, 18, 30, -6, 0, -6);
      g.closePath(); g.fill();
      g.fillStyle = "rgba(255,233,168,.65)";
      g.beginPath(); g.ellipse(-13, 16, 9, 24, 0.18, 0, 7); g.fill();
      g.fillStyle = "rgba(138,92,18,.45)";
      g.beginPath(); g.ellipse(30, 20, 10, 24, -0.15, 0, 7); g.fill();
      g.fillStyle = "#8a5c12"; g.fillRect(-46, 44, 92, 9);
      g.fillStyle = "#ffe9a8"; g.fillRect(-46, 44, 92, 3);
      g.restore();
      // clapper pendulum
      var a = angle();
      var bx = CX + Math.sin(a) * LEN, by = PIVOT_Y + Math.cos(a) * LEN;
      g.strokeStyle = "#94a3b8"; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.moveTo(CX, PIVOT_Y + 40); g.lineTo(bx, by); g.stroke();
      var inZone = Math.abs(a) <= zone;
      g.fillStyle = inZone ? "#5eead4" : "#e2e8f0";
      g.beginPath(); g.arc(bx, by, 13, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,.75)";
      g.beginPath(); g.arc(bx - 4, by - 4, 4, 0, 7); g.fill();
      // sound rings
      if (ringFx > 0) {
        g.strokeStyle = ringGood ? "rgba(94,234,212," + (ringFx * 0.8) + ")" : "rgba(252,165,165," + (ringFx * 0.7) + ")";
        g.lineWidth = 3;
        for (var r = 0; r < 3; r++) {
          var rad = (1 - ringFx) * 120 + 30 + r * 26;
          g.beginPath(); g.arc(CX, 248, rad, 0, 7); g.stroke();
        }
      }
      // rope down the tower side
      var pullY = ropePull * 26;
      g.strokeStyle = "#d6b25e"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(424, 250);
      g.quadraticCurveTo(438, 300 + pullY * 0.4, 430, 344 + pullY); g.stroke();
      g.fillStyle = "#f43f5e"; g.beginPath(); g.arc(430, 350 + pullY, 7, 0, 7); g.fill();
    }

    function drawFlag(g, x, y, dir, col, now) {
      g.strokeStyle = "#cbd5e1"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 44); g.stroke();
      var wave = Math.sin(now * 7 + x) * 4;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x, y - 44);
      g.lineTo(x + dir * (34 + Math.abs(dir) * 10), y - 36 + wave);
      g.lineTo(x, y - 26);
      g.closePath(); g.fill();
    }

    return {
      status: function () {
        if (finished) return "Midnight rung in — " + hits + " clean strikes of " + TOTAL;
        return "Strike " + Math.min(strike + 1, TOTAL) + " of " + TOTAL + " · clock " + clockText();
      },
      down: function (p, now) {
        if (startAt === null) startAt = now;
        lastNow = now;
        pull(now);
      },
      move: function (p, now) { lastNow = now; },
      up: function (p, now) { lastNow = now; },
      draw: function (g, dt, now) {
        if (startAt === null) startAt = now;
        lastNow = now;
        dt = clamp(dt, 0, 0.05);
        var elapsed = now - startAt;
        // swing physics
        if (!done) phase += dt * (2.15 + strike * 0.38);
        if (lock > 0) lock -= dt;
        if (ringFx > 0) ringFx = Math.max(0, ringFx - dt * 1.6);
        if (ropePull > 0) ropePull = Math.max(0, ropePull - dt * 2.4);
        if (crowdBounce > 0) crowdBounce = Math.max(0, crowdBounce - dt * 1.4);
        if (celebrate > 0) {
          celebrate -= dt;
          if (celebrate <= 0) finish();
        } else if (!done && elapsed >= LIMIT) {
          floater(CX, 150, "Midnight came without you!", "#fca5a5");
          finish();
        }
        // sky
        g.fillStyle = "#0b1030"; g.fillRect(0, 0, W, 170);
        g.fillStyle = "#141b42"; g.fillRect(0, 170, W, 130);
        g.fillStyle = "#1e2456"; g.fillRect(0, 300, W, 80);
        g.fillStyle = "#2c2a5e"; g.fillRect(0, 380, W, 60);
        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(now * 1.6 + st.tw));
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(st.x, st.y, st.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        // moon
        g.fillStyle = "#f5f0d8"; g.beginPath(); g.arc(646, 62, 27, 0, 7); g.fill();
        g.fillStyle = "#141b42"; g.beginPath(); g.arc(632, 52, 24, 0, 7); g.fill();
        // distant rooftops + lit windows
        g.fillStyle = "#171f4a";
        g.fillRect(0, 330, 288, 110); g.fillRect(432, 330, 288, 110);
        g.beginPath(); g.moveTo(0, 330); g.lineTo(120, 282); g.lineTo(288, 330); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(432, 330); g.lineTo(580, 288); g.lineTo(720, 330); g.closePath(); g.fill();
        g.fillStyle = "#ffd97a";
        var wins = [[44, 356], [96, 372], [168, 352], [226, 378], [486, 360], [556, 348], [628, 374], [676, 354]];
        for (var wi = 0; wi < wins.length; wi++) {
          g.globalAlpha = 0.55 + 0.45 * Math.sin(now * 0.9 + wi * 2.1);
          g.fillRect(wins[wi][0], wins[wi][1], 13, 17);
        }
        g.globalAlpha = 1;
        // wind flags on the rooftops (direction = swing push)
        var wind = WIND[Math.min(strike, TOTAL - 1)] || 0;
        var dir = wind === 0 ? 0.25 : (wind > 0 ? 1 : -1);
        drawFlag(g, 120, 300, dir, "#f43f5e", now);
        drawFlag(g, 584, 306, dir, "#38bdf8", now);
        if (wind !== 0 && !done) {
          txt(g, wind > 0 ? "wind pushing right →" : "← wind pushing left", CX, 110, 15, "#bae6fd");
        }
        drawBell(g, now);
        // confetti + sparks
        for (var ci = confetti.length - 1; ci >= 0; ci--) {
          var cf = confetti[ci];
          cf.life -= dt; cf.vy += 300 * dt; cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.rot += cf.vr * dt;
          if (cf.life <= 0 || cf.y > H + 12) { confetti.splice(ci, 1); continue; }
          g.save(); g.translate(cf.x, cf.y); g.rotate(cf.rot);
          g.fillStyle = cf.col; g.fillRect(-cf.w / 2, -3, cf.w, 6);
          g.restore();
        }
        for (var si = sparks.length - 1; si >= 0; si--) {
          var sp = sparks[si];
          sp.life -= dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt;
          if (sp.life <= 0) { sparks.splice(si, 1); continue; }
          g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(sp.x, sp.y, 2.4, 0, 7); g.fill();
        }
        // crowd along the bottom
        g.fillStyle = "#0a0e28"; g.fillRect(0, 398, W, 42);
        for (var pi = 0; pi < crowd.length; pi++) {
          var person = crowd[pi];
          var bounce = Math.abs(Math.sin(now * (2 + crowdBounce * 6) + person.ph)) * (3 + crowdBounce * 13);
          var hy = 412 - bounce;
          g.fillStyle = "#05081c";
          g.beginPath(); g.arc(person.x, hy, 13, 0, 7); g.fill();
          g.fillRect(person.x - 14, hy + 8, 28, 34);
          g.fillStyle = person.hat;
          g.beginPath();
          g.moveTo(person.x - 10, hy - 9); g.lineTo(person.x + 3, hy - 9 - person.h * 0.55); g.lineTo(person.x + 11, hy - 9);
          g.closePath(); g.fill();
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(person.x + 3, hy - 9 - person.h * 0.55, 3.4, 0, 7); g.fill();
        }
        // HUD: strike pips, clock, timer bar
        for (var p = 0; p < TOTAL; p++) {
          g.beginPath(); g.arc(40 + p * 30, 34, 11, 0, 7);
          g.fillStyle = p < points.length ? (points[p] >= 55 ? "#f2b93c" : "#475569") : "rgba(226,232,240,.25)";
          g.fill();
          if (p < points.length) txt(g, "♪", 40 + p * 30, 35, 12, "#1e293b");
        }
        txt(g, clockText(), 640, 36, 24, strike >= TOTAL ? "#5eead4" : "#fde68a");
        var left = clamp(LIMIT - elapsed, 0, LIMIT);
        g.fillStyle = "rgba(226,232,240,.2)"; rr(g, 220, 24, 280, 10, 5); g.fill();
        g.fillStyle = left < 7 ? "#f87171" : "#38bdf8";
        if (left > 0) { rr(g, 220, 24, 280 * left / LIMIT, 10, 5); g.fill(); }
        txt(g, Math.ceil(left) + "s to midnight", CX, 52, 14, "#bae6fd");
        // floaters
        for (var fi = floaters.length - 1; fi >= 0; fi--) {
          var fo = floaters[fi];
          fo.life -= dt; fo.y -= dt * 26;
          if (fo.life <= 0) { floaters.splice(fi, 1); continue; }
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, fo.x, fo.y, 21, fo.col);
          g.globalAlpha = 1;
        }
        if (celebrate > 0) txt(g, "HAPPY NEW YEAR!", CX, 96, 34, "#fde68a");
        else if (done) txt(g, "Midnight has rung — see your score below!", CX, 96, 19, "#fde68a");
        else if (strike === 0) txt(g, "Tap when the clapper crosses the golden glow!", CX, 386, 16, "#e0e7ff");
      },
    };
  },
});
