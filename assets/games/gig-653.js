// GoofGig #653 — Stamp the Loyalty Card
// A tiny everyday gig: six empty circles, one rubber stamp, and a customer
// who keeps nudging the card. Stamp every circle dead-centre, dip the stamp
// in the ink pad before it fades, and keep the counter clean.
registerGame({
  n: 653,
  title: "Stamp the Loyalty Card",
  desc: "Six empty circles, one rubber stamp, and a customer who keeps nudging the card. Stamp each circle dead-centre — and re-ink before the stamp fades.",
  hint: "Move to aim the stamp, <b>click or tap to stamp</b>. Fill all <b>6 circles</b> dead-centre. The ink fades after a few stamps — <b>stamp the ink pad</b> on the right to re-ink. Watch for the customer's hand: a <b>nudge</b> is coming, so don't stamp mid-shove!",
  grades: [
    ["Master of the Stamp", "Six perfect beans, crisp and centred. The next coffee is on the house."],
    ["Counter Professional", "Neat, dark and nearly centred. Regulars ask for you by name."],
    ["Cheerful Stamper", "All circles filled, give or take a wobble. The customer leaves happy."],
    ["Faint Impression", "Pale beans and a few strays. The card has seen things."],
    ["Ink Everywhere", "The counter is stamped, the card is mostly innocent. A bold technique."]
  ],
  thumb: function (g) {
    g.fillStyle = "#3b2314"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#5d3a1f"; g.fillRect(0, 62, 300, 30);
    g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(0, 62, 300, 3);
    // card
    g.save(); g.translate(205, 46); g.rotate(-0.05);
    g.fillStyle = "rgba(0,0,0,.35)"; rr(g, -76, -34, 156, 76, 9); g.fill();
    g.fillStyle = "#fff7e6"; rr(g, -80, -38, 156, 76, 9); g.fill();
    g.fillStyle = "#b45309"; rr(g, -80, -38, 156, 17, 9); g.fill();
    g.fillStyle = "#fff7e6"; g.fillRect(-80, -28, 156, 7);
    txt(g, "LOYALTY CARD", -2, -29, 10, "#fff7e6");
    for (var i = 0; i < 6; i++) {
      var cx = -48 + (i % 3) * 48, cy = -6 + Math.floor(i / 3) * 26;
      g.strokeStyle = "#d6a35c"; g.lineWidth = 2; g.setLineDash([4, 3]);
      g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.stroke(); g.setLineDash([]);
      if (i < 3) {
        g.strokeStyle = "rgba(146,64,14,.9)"; g.lineWidth = 2.4;
        g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.stroke();
        g.fillStyle = "rgba(146,64,14,.9)";
        g.beginPath(); g.ellipse(cx, cy, 4.5, 6.5, 0.5, 0, 7); g.fill();
      }
    }
    g.restore();
    // stamp hovering over the next circle
    g.fillStyle = "rgba(0,0,0,.3)";
    g.beginPath(); g.ellipse(205, 62, 17, 4.5, 0, 0, 7); g.fill();
    g.fillStyle = "#7c2d12"; rr(g, 188, 40, 34, 11, 3); g.fill();
    g.fillStyle = "#9a3412"; rr(g, 196, 30, 18, 12, 4); g.fill();
    g.fillStyle = "#c2410c"; g.beginPath(); g.arc(205, 27, 9, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(201, 23, 3, 0, 7); g.fill();
    txt(g, "STAMP THE", 56, 30, 15, "#fde68a");
    txt(g, "LOYALTY CARD", 56, 50, 13, "#fde68a");
    txt(g, "six circles, no strays!", 56, 70, 9.5, "#fcd9a8");
  },
  create: function (api) {
    var CAP = 25;
    var done = false, t = 0, phase = "play", phaseT = 0;
    var px = 330, py = 138, pressT = 0;
    var ink = 100, stamps = 0, dips = 0, strays = 0, overstamps = 0;
    var cardX = 322, cardY = 232, baseAng = -0.02, offX = 0, offY = 0;
    var nudgeIn = 3.4, warnT = 0, nudging = false;
    var imprints = [], particles = [], floaters = [];
    var seed = Math.random() * 10;
    var circles = [];
    for (var i = 0; i < 6; i++) {
      circles.push({
        lx: -122 + (i % 3) * 122, ly: -34 + Math.floor(i / 3) * 92,
        quality: 0, center: 0, dark: 0, filled: false
      });
    }

    function cardAng(now) { return baseAng + Math.sin(now * 0.55 + seed) * 0.035; }
    function circleWorld(c, now) {
      var a = cardAng(now), ca = Math.cos(a), sa = Math.sin(a);
      return {
        x: cardX + offX + c.lx * ca - c.ly * sa,
        y: cardY + offY + c.lx * sa + c.ly * ca
      };
    }
    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.3 }); }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 26 + Math.random() * 95;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 55,
          life: 0.4 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3 });
      }
    }
    function filledCount() {
      var n = 0;
      for (var i = 0; i < 6; i++) if (circles[i].filled) n++;
      return n;
    }

    function fin() {
      if (done) return; done = true;
      var qSum = 0, cSum = 0, dSum = 0, filled = filledCount();
      for (var i = 0; i < 6; i++) {
        qSum += circles[i].quality;
        cSum += circles[i].center;
        dSum += circles[i].dark;
      }
      var fillPct = qSum / 6 * 100;
      var centerPct = filled > 0 ? cSum / filled * 100 : 0;
      var darkPct = filled > 0 ? dSum / filled * 100 : 0;
      var clean = clamp(100 - strays * 24 - overstamps * 10, 0, 100);
      var bonus = filled === 6 ? clamp((CAP - t) * 0.7, 0, 7) : 0;
      var score = clamp(Math.round(
        fillPct * 0.55 + centerPct * 0.18 + darkPct * 0.14 + clean * 0.13 + bonus), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Circles stamped", value: clamp(Math.round(filled / 6 * 100), 0, 100),
          text: filled + " of 6 circles filled" +
            (filled === 6 ? " — next coffee free!" : ""),
          good: filled >= 5 },
        { label: "Dead-centre aim", value: clamp(Math.round(centerPct), 0, 100),
          text: filled === 0 ? "no beans landed at all" :
            centerPct > 82 ? "every bean right in the middle" :
            centerPct > 58 ? "mostly centred, a wobble or two" :
            "beans wandering near the edges",
          good: centerPct >= 62 },
        { label: "Ink darkness", value: clamp(Math.round(darkPct), 0, 100),
          text: dips === 0 ? "never re-inked — brave" :
            "re-inked " + dips + (dips === 1 ? " time" : " times") + ", beans stayed bold",
          good: darkPct >= 62 },
        { label: "Clean counter", value: clean,
          text: strays === 0 && overstamps === 0 ? "not a single stray stamp" :
            strays + " stray" + (strays === 1 ? "" : "s") + ", " +
            overstamps + " double-stamp" + (overstamps === 1 ? "" : "s"),
          good: clean >= 76 }
      ] });
    }

    function doStamp(now) {
      pressT = 0.22;
      // ink pad on the right?
      if (px > 552 && px < 692 && py > 248 && py < 356) {
        if (ink > 82) {
          floater(px, py - 44, "already juicy!", "#fcd9a8");
          blip(520, 0.08, "sine", 0.04);
        } else {
          ink = 100; dips++;
          floater(px, py - 44, "re-inked!", "#5eead4");
          burst(px, py, ["#92400e", "#b45309", "#fcd9a8"], 10);
          blip(392, 0.1, "triangle", 0.06);
          blip(587, 0.12, "triangle", 0.05, 0.07);
        }
        return;
      }
      stamps++;
      var inkF = ink >= 55 ? 1 : ink >= 25 ? 0.66 : 0.36;
      ink = Math.max(0, ink - 36);
      var best = -1, bestD = 1e9;
      for (var i = 0; i < 6; i++) {
        var w = circleWorld(circles[i], now);
        var d = dist(px, py, w.x, w.y);
        if (d < bestD) { bestD = d; best = i; }
      }
      var rot = (Math.random() - 0.5) * 0.9;
      if (bestD > 54) {
        strays++;
        imprints.push({ x: px, y: py, rot: rot, a: 0.28 + inkF * 0.6, stray: true });
        floater(px, py - 40, "stray stamp!", "#fca5a5");
        sndBad();
        return;
      }
      var c = circles[best];
      var centerF = clamp(1 - bestD / 48, 0, 1);
      var quality = centerF * inkF;
      imprints.push({ x: px, y: py, rot: rot, a: 0.3 + inkF * 0.65, stray: false });
      if (c.filled && quality <= c.quality) {
        overstamps++;
        floater(px, py - 40, "already stamped!", "#fcd9a8");
        blip(300, 0.1, "square", 0.035);
      } else {
        c.quality = quality; c.center = centerF; c.dark = inkF;
        c.filled = quality >= 0.3;
        if (bestD < 11 && inkF > 0.9) {
          floater(px, py - 42, "dead centre!", "#5eead4");
          burst(px, py, ["#fde68a", "#5eead4", "#ffffff"], 14);
          sndGood();
        } else if (inkF < 0.5) {
          floater(px, py - 42, "so faint… re-ink!", "#fca5a5");
          blip(340, 0.1, "sine", 0.045);
        } else if (bestD < 24) {
          floater(px, py - 42, "nice and neat", "#fde68a");
          blip(660, 0.09, "triangle", 0.05);
        } else {
          floater(px, py - 42, "a bit off-centre", "#fcd9a8");
          blip(440, 0.09, "sine", 0.045);
        }
      }
      if (filledCount() === 6 && phase === "play") {
        phase = "celebrate"; phaseT = 0;
        sndGood();
        burst(cardX, cardY - 60, ["#fde68a", "#5eead4", "#f9a8d4", "#ffffff"], 32);
        floater(cardX, 96, "card complete — next one's free!", "#5eead4");
      }
    }

    function update(dt, now) {
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var j = floaters.length - 1; j >= 0; j--) {
        floaters[j].life -= dt; floaters[j].y -= 24 * dt;
        if (floaters[j].life <= 0) floaters.splice(j, 1);
      }
      if (pressT > 0) pressT -= dt;
      if (done) return;
      if (phase !== "play") {
        phaseT += dt;
        if (phaseT >= 0.95) fin();
        return;
      }
      t += dt;
      // the customer nudges the card every few seconds
      if (!nudging) {
        nudgeIn -= dt;
        if (nudgeIn <= 0.75 && t < CAP - 2) { nudging = true; warnT = 0; }
      } else {
        warnT += dt;
        if (warnT >= 0.75) {
          nudging = false;
          nudgeIn = 3.4 + Math.random() * 1.6;
          offX = clamp(offX + (Math.random() - 0.5) * 64, -34, 34);
          offY = clamp(offY + (Math.random() - 0.5) * 36, -18, 18);
          baseAng = clamp(baseAng + (Math.random() - 0.5) * 0.09, -0.09, 0.09);
          blip(210, 0.09, "sine", 0.04);
          floater(cardX + offX, cardY + offY + 148, "nudge!", "#fcd9a8");
        }
      }
      if (t >= CAP) {
        phase = "timeup"; phaseT = 0;
        if (filledCount() === 6) sndGood(); else sndBad();
        floater(cardX, 96, "time! the queue moves on…", "#fcd9a8");
      }
    }

    function drawBean(g, x, y, rot, alpha, r) {
      g.save(); g.translate(x, y); g.rotate(rot);
      g.strokeStyle = "rgba(146,64,14," + alpha + ")"; g.lineWidth = 3.2;
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
      g.fillStyle = "rgba(146,64,14," + alpha + ")";
      g.beginPath(); g.ellipse(0, 0, r * 0.42, r * 0.62, 0.45, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,247,230," + alpha * 0.85 + ")"; g.lineWidth = 2.2;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-r * 0.28, -r * 0.5);
      g.quadraticCurveTo(r * 0.3, 0, -r * 0.28, r * 0.5);
      g.stroke();
      g.restore();
    }

    return {
      status: function () {
        if (done) return "Card handed back — see your score below!";
        if (phase === "celebrate") return "All six circles stamped. The next coffee is free!";
        if (phase === "timeup") return "Time's up — the queue shuffles forward.";
        if (nudging) return "The customer's hand is coming — hold your stamp!";
        if (ink < 25) return "The stamp is nearly dry — dip it in the ink pad on the right!";
        if (ink < 55) return "Ink is fading. One more stamp, then re-ink on the pad.";
        return "Stamp all 6 circles dead-centre — " + filledCount() + " done so far.";
      },
      down: function (p, now) {
        px = clamp(p.x, 24, W - 24); py = clamp(p.y, 24, H - 24);
        if (done || phase !== "play") return;
        doStamp(now);
      },
      move: function (p, now) {
        px = clamp(p.x, 24, W - 24); py = clamp(p.y, 24, H - 24);
      },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        update(dt, now);

        // ---- café wall + counter ----
        g.fillStyle = dark ? "#241610" : "#3b2314"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#2e1c12" : "#4a2c17"; g.fillRect(0, 0, W, 150);
        // menu board
        g.fillStyle = "#1c1917"; rr(g, 238, 14, 244, 86, 8); g.fill();
        g.strokeStyle = "#92400e"; g.lineWidth = 4; rr(g, 238, 14, 244, 86, 8); g.stroke();
        txt(g, "— MENU —", 360, 34, 15, "#fde68a");
        txt(g, "flat white    3.50", 360, 56, 13, "#e7e5e4");
        txt(g, "buy 6, next one free!", 360, 78, 13, "#5eead4");
        // hanging lamps
        for (var li = 0; li < 2; li++) {
          var lx = li === 0 ? 110 : 610;
          g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = 3;
          g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, 34); g.stroke();
          g.fillStyle = "rgba(251,191,36,.16)";
          g.beginPath(); g.arc(lx, 58, 44, 0, 7); g.fill();
          g.fillStyle = "#b45309";
          g.beginPath(); g.moveTo(lx - 24, 56); g.lineTo(lx + 24, 56);
          g.lineTo(lx + 9, 32); g.lineTo(lx - 9, 32); g.closePath(); g.fill();
          g.fillStyle = "#fde68a"; g.beginPath(); g.arc(lx, 58, 7, 0, 7); g.fill();
        }
        // counter
        g.fillStyle = dark ? "#3a2413" : "#5d3a1f"; g.fillRect(0, 150, W, H - 150);
        g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(0, 150, W, 4);
        g.fillStyle = "rgba(0,0,0,.16)";
        for (var wi = 0; wi < 5; wi++) g.fillRect(0, 196 + wi * 52, W, 3);
        // a waiting coffee, top left of the counter
        g.fillStyle = "rgba(0,0,0,.3)";
        g.beginPath(); g.ellipse(88, 206, 40, 8, 0, 0, 7); g.fill();
        g.fillStyle = "#f5f5f4"; g.beginPath(); g.ellipse(88, 202, 38, 9, 0, 0, 7); g.fill();
        g.fillStyle = "#0f766e"; rr(g, 62, 162, 52, 40, 7); g.fill();
        g.strokeStyle = "#0f766e"; g.lineWidth = 7;
        g.beginPath(); g.arc(120, 182, 13, -1.2, 1.2); g.stroke();
        g.fillStyle = "#78350f"; g.beginPath(); g.ellipse(88, 165, 24, 6, 0, 0, 7); g.fill();
        g.fillStyle = "#fde68a"; g.beginPath(); g.ellipse(88, 165, 10, 3.4, 0, 0, 7); g.fill();
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.lineCap = "round";
        g.beginPath(); g.moveTo(80, 152);
        g.quadraticCurveTo(74 + Math.sin(now * 2.6) * 3, 140, 82, 128); g.stroke();
        g.beginPath(); g.moveTo(97, 152);
        g.quadraticCurveTo(92 + Math.sin(now * 2.6 + 1.4) * 3, 140, 99, 128); g.stroke();
        // tip jar, top right
        g.fillStyle = "rgba(186,230,253,.28)"; rr(g, 618, 158, 56, 66, 9); g.fill();
        g.strokeStyle = "rgba(186,230,253,.6)"; g.lineWidth = 2.5;
        rr(g, 618, 158, 56, 66, 9); g.stroke();
        g.fillStyle = "#f59e0b";
        g.beginPath(); g.arc(638, 210, 9, 0, 7); g.arc(656, 214, 8, 0, 7);
        g.arc(647, 198, 8, 0, 7); g.fill();
        txt(g, "tips", 646, 176, 12, "rgba(224,242,254,.9)");

        // ---- the card ----
        var ang = cardAng(now);
        var shake = nudging ? Math.sin(now * 42) * 1.6 : 0;
        g.save();
        g.translate(cardX + offX + shake, cardY + offY);
        g.rotate(ang);
        g.fillStyle = "rgba(0,0,0,.38)"; rr(g, -204, -112, 416, 240, 16); g.fill();
        g.fillStyle = "#fff7e6"; rr(g, -208, -120, 416, 240, 16); g.fill();
        g.fillStyle = "#b45309"; rr(g, -208, -120, 416, 46, 16); g.fill();
        g.fillStyle = "#fff7e6"; g.fillRect(-208, -92, 416, 18);
        txt(g, "LOYALTY CARD", 0, -98, 21, "#fff7e6");
        txt(g, "one stamp per coffee", 0, -62, 12.5, "#b45309");
        for (var ci = 0; ci < 6; ci++) {
          var c = circles[ci];
          g.strokeStyle = c.filled ? "rgba(180,83,9,.55)" : "#d6a35c";
          g.lineWidth = 2.6; g.setLineDash([6, 5]);
          g.beginPath(); g.arc(c.lx, c.ly, 35, 0, 7); g.stroke();
          g.setLineDash([]);
          if (!c.filled) txt(g, String(ci + 1), c.lx, c.ly + 1, 17, "rgba(180,83,9,.4)");
        }
        txt(g, "the 7th is on us", 0, 108, 12.5, "#b45309");
        g.restore();
        // imprints sit on top of the card (and the counter, oops)
        for (var ii = 0; ii < imprints.length; ii++) {
          var im = imprints[ii];
          drawBean(g, im.x, im.y, im.rot, im.a, 27);
        }

        // customer's hand slides in before a nudge
        if (nudging) {
          var hp = clamp(warnT / 0.75, 0, 1);
          var hx = cardX + offX - 150, hy = H + 30 - hp * 92;
          g.fillStyle = "#0f766e"; rr(g, hx - 26, hy + 34, 58, 70, 10); g.fill();
          g.fillStyle = "#f2c49b";
          g.beginPath(); g.ellipse(hx, hy + 22, 27, 34, 0.15, 0, 7); g.fill();
          for (var f = 0; f < 4; f++) {
            rr(g, hx - 22 + f * 13, hy - 34 + Math.abs(f - 1.5) * 5, 10, 42, 5); g.fill();
          }
          txt(g, "nudge incoming!", hx + 6, hy - 52, 14, "#fca5a5");
        }

        // ---- ink pad ----
        var padGlow = ink < 55 && phase === "play";
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, 556, 258, 140, 104, 12); g.fill();
        g.fillStyle = "#292524"; rr(g, 552, 252, 140, 104, 12); g.fill();
        g.fillStyle = padGlow ? "#7c2d12" : "#44403c"; rr(g, 564, 264, 116, 68, 9); g.fill();
        g.fillStyle = "rgba(146,64,14," + (0.35 + ink / 100 * 0.55) + ")";
        rr(g, 572, 272, 100, 52, 8); g.fill();
        if (padGlow) {
          g.strokeStyle = "rgba(253,224,71," + (0.55 + 0.35 * Math.sin(now * 7)) + ")";
          g.lineWidth = 3; rr(g, 552, 252, 140, 104, 12); g.stroke();
        }
        txt(g, "INK PAD", 622, 344, 13, padGlow ? "#fde68a" : "#d6d3d1");
        txt(g, "stamp here to re-ink", 622, 372, 11.5, "rgba(231,229,228,.75)");

        // ---- the stamp follows the pointer ----
        var press = pressT > 0 ? Math.sin(clamp(pressT / 0.22, 0, 1) * 3.14) : 0;
        var lift = 30 - press * 26;
        g.fillStyle = "rgba(0,0,0," + (0.18 + press * 0.22) + ")";
        g.beginPath(); g.ellipse(px, py + 8, 30 - press * 5, 8, 0, 0, 7); g.fill();
        // aim ring on the surface
        g.strokeStyle = "rgba(253,224,71,.75)"; g.lineWidth = 2; g.setLineDash([5, 5]);
        g.beginPath(); g.arc(px, py, 27, 0, 7); g.stroke(); g.setLineDash([]);
        g.fillStyle = "rgba(253,224,71,.9)";
        g.beginPath(); g.arc(px, py, 2.6, 0, 7); g.fill();
        var sy = py - lift;
        g.fillStyle = "#7c2d12"; rr(g, px - 31, sy - 8, 62, 17, 4); g.fill();
        g.fillStyle = "rgba(146,64,14," + (0.25 + ink / 100 * 0.75) + ")";
        rr(g, px - 31, sy + 6, 62, 5, 2); g.fill();
        g.fillStyle = "#9a3412"; rr(g, px - 15, sy - 30, 30, 24, 6); g.fill();
        g.fillStyle = "#c2410c"; g.beginPath(); g.arc(px, sy - 38, 17, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.35)";
        g.beginPath(); g.arc(px - 6, sy - 45, 5.5, 0, 7); g.fill();

        // ---- HUD ----
        txt(g, "ink", 44, 26, 14, ink < 25 ? "#fca5a5" : "#fcd9a8");
        g.fillStyle = "rgba(0,0,0,.65)"; rr(g, 72, 18, 140, 15, 7); g.fill();
        g.fillStyle = ink >= 55 ? "#d97706" : ink >= 25 ? "#f97316" : "#ef4444";
        if (ink > 1) { rr(g, 74, 20, 136 * clamp(ink / 100, 0, 1), 11, 5); g.fill(); }
        var left = Math.max(0, CAP - t);
        g.fillStyle = "rgba(0,0,0,.65)"; rr(g, 508, 18, 140, 15, 7); g.fill();
        g.fillStyle = left < 5 ? "#ef4444" : "#38bdf8";
        rr(g, 510, 20, 136 * clamp(left / CAP, 0, 1), 11, 5); g.fill();
        txt(g, left.toFixed(0) + "s", 678, 26, 16, left < 5 ? "#f87171" : "#bae6fd");
        txt(g, "stamped " + filledCount() + " / 6", 142, 52, 14, "#fde68a");

        // particles + floaters
        for (var qi = 0; qi < particles.length; qi++) {
          var qp = particles[qi];
          g.globalAlpha = clamp(qp.life * 1.7, 0, 1);
          g.fillStyle = qp.col;
          g.beginPath(); g.arc(qp.x, qp.y, qp.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        for (var flo = 0; flo < floaters.length; flo++) {
          var fo = floaters[flo];
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, fo.x, fo.y, 17, fo.col);
        }
        g.globalAlpha = 1;

        if (phase === "celebrate") txt(g, "Card complete! The next coffee is free.", 360, 424, 16, "#5eead4");
        else if (phase === "timeup") txt(g, "The queue moves on — card handed back as-is.", 360, 424, 15, "#fcd9a8");
        else if (done) txt(g, "See your score below!", 360, 424, 16, "#fde68a");
        else txt(g, "Click to stamp each circle dead-centre — dip in the ink pad before it fades.",
          360, 424, 14.5, "rgba(254,243,199,.92)");
      }
    };
  }
});
