// GoofGig #651 — Build the Snowman
// A tiny everyday gig, deep-winter edition: the snow is perfect, the yard
// is empty, and a snowman is not going to build itself. Drag the snowballs
// into place biggest-first, then dress him up — hat, scarf and carrot nose.
// Land each piece dead-center or he leans like he has had a long day.
registerGame({
  n: 651,
  title: "Build the Snowman",
  desc: "Three snowballs, a hat, a scarf and one carrot. Drag him together biggest-first — land each piece off-center and he leans.",
  hint: "Press and <b>drag each piece</b> onto the <b>dashed outline</b>. Snowballs go <b>biggest first</b> (1, 2, 3), then the hat, scarf and carrot in any order. Drop a piece off-center and he leans — straight is beautiful.",
  grades: [
    ["Snow Sculptor Supreme", "Dead straight, perfectly dressed. The neighbours are taking photos."],
    ["Yard Artist", "A handsome snowman with only the faintest suggestion of a lean."],
    ["Decent Snow Stacker", "He stands, he smiles, he tilts slightly like he is listening."],
    ["Leaning Tower of Snow", "Technically a snowman. Gravity is negotiating terms."],
    ["Snow Pile With Dreams", "Somewhere in that heap is a snowman. He believes in you."],
  ],
  thumb: function (g) {
    g.fillStyle = "#16324f"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#e8f4fc"; g.fillRect(0, 72, 300, 20);
    g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(272, 16, 9, 0, 7); g.fill();
    // spare snowball waiting its turn
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(52, 58, 17, 0, 7); g.fill();
    g.fillStyle = "rgba(125,178,217,.5)";
    g.beginPath(); g.arc(58, 64, 12, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(48, 54, 13, 0, 7); g.fill();
    // finished snowman
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(196, 62, 15, 0, 7); g.fill();
    g.beginPath(); g.arc(196, 42, 11, 0, 7); g.fill();
    g.beginPath(); g.arc(196, 26, 8.5, 0, 7); g.fill();
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(193, 24, 1.4, 0, 7); g.arc(199, 24, 1.4, 0, 7); g.fill();
    g.beginPath(); g.arc(196, 40, 1.6, 0, 7); g.arc(196, 47, 1.6, 0, 7); g.fill();
    g.fillStyle = "#f97316";
    g.beginPath(); g.moveTo(198, 27); g.lineTo(212, 29); g.lineTo(198, 31); g.closePath(); g.fill();
    g.fillStyle = "#dc2626"; rr(g, 186, 32, 20, 5, 2); g.fill();
    g.fillRect(202, 36, 5, 11);
    g.fillStyle = "#1e293b"; rr(g, 188, 6, 16, 12, 2); g.fill();
    rr(g, 183, 17, 26, 4, 2); g.fill();
    g.fillStyle = "#dc2626"; g.fillRect(188, 14, 16, 3.5);
    g.strokeStyle = "#92400e"; g.lineWidth = 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(186, 42); g.lineTo(172, 32); g.stroke();
    g.beginPath(); g.moveTo(206, 42); g.lineTo(220, 34); g.stroke();
    txt(g, "BUILD THE", 112, 30, 15, "#fde68a");
    txt(g, "SNOWMAN", 112, 50, 15, "#fde68a");
  },
  create: function (api) {
    var CAP = 30, CX = 360, GROUND = 360;
    var done = false, t = 0, phase = "play", phaseT = 0;
    var particles = [], floaters = [], flakes = [];
    var seed = Math.random() * 10;
    for (var fi = 0; fi < 60; fi++) {
      flakes.push({ x: Math.random() * W, y: Math.random() * H,
        r: 1 + Math.random() * 2.2, sp: 16 + Math.random() * 34, ph: Math.random() * 6.28 });
    }
    // stage = next snowball index still needed (0 big, 1 mid, 2 head, 3 dress-up)
    var stage = 0, placedCount = 0, mistakes = 0;
    var qualitySum = 0, offsetSum = 0;
    var drag = null, dragDX = 0, dragDY = 0;
    var pieces = [
      { id: "big",    kind: "ball", r: 58, hx: 104, hy: 304, tx: CX, ty: 300, order: 0 },
      { id: "mid",    kind: "ball", r: 44, hx: 616, hy: 314, tx: CX, ty: 210, order: 1 },
      { id: "head",   kind: "ball", r: 32, hx: 104, hy: 176, tx: CX, ty: 144, order: 2 },
      { id: "hat",    kind: "hat",    r: 34, hx: 616, hy: 142, tx: CX, ty: 112, order: 3 },
      { id: "scarf",  kind: "scarf",  r: 36, hx: 104, hy: 78,  tx: CX, ty: 172, order: 3 },
      { id: "carrot", kind: "carrot", r: 32, hx: 616, hy: 230, tx: CX + 16, ty: 148, order: 3 }
    ];
    for (var pi = 0; pi < pieces.length; pi++) {
      pieces[pi].x = pieces[pi].hx; pieces[pi].y = pieces[pi].hy;
      pieces[pi].placed = false; pieces[pi].off = 0; pieces[pi].shake = 0;
      pieces[pi].bobPh = Math.random() * 6.28;
    }
    function piece(id) {
      for (var i = 0; i < pieces.length; i++) if (pieces[i].id === id) return pieces[i];
      return null;
    }
    function headOff() { var h = piece("head"); return h.placed ? h.off : 0; }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 40 + Math.random() * 140;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
          life: 0.5 + Math.random() * 0.5, col: cols[i % cols.length], r: 2 + Math.random() * 3 });
      }
    }
    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.2 }); }
    function straightness() {
      var balls = 0, sum = 0;
      for (var i = 0; i < 3; i++) if (pieces[i].placed) { balls++; sum += Math.abs(pieces[i].off); }
      if (!balls) return 0;
      return clamp(Math.round(100 - (sum / balls) * 2.6), 0, 100);
    }
    function fin() {
      if (done) return; done = true;
      var avgQ = placedCount ? qualitySum / placedCount : 0;
      var timeBonus = placedCount === 6 ? clamp((CAP - t) / CAP, 0, 1) * 10 : 0;
      var score = clamp(Math.round(placedCount / 6 * 55 + avgQ * 0.35 + timeBonus - mistakes * 4), 0, 100);
      var ballsPlaced = 0, dressPlaced = 0;
      for (var i = 0; i < pieces.length; i++) {
        if (!pieces[i].placed) continue;
        if (pieces[i].kind === "ball") ballsPlaced++; else dressPlaced++;
      }
      api.finish({ score: score, rows: [
        { label: "Snowballs stacked", value: clamp(Math.round(ballsPlaced / 3 * 100), 0, 100),
          text: ballsPlaced + " of 3 snowballs in place", good: ballsPlaced === 3 },
        { label: "Dressed up", value: clamp(Math.round(dressPlaced / 3 * 100), 0, 100),
          text: dressPlaced + " of 3 finishing touches on", good: dressPlaced === 3 },
        { label: "Straightness", value: straightness(),
          text: straightness() >= 85 ? "standing proud and plumb" :
            straightness() >= 55 ? "a gentle, charming lean" : "leaning like a long day",
          good: straightness() >= 70 },
        { label: "Order mistakes", value: clamp(100 - mistakes * 20, 0, 100),
          text: mistakes === 0 ? "biggest first, every time" :
            mistakes + (mistakes === 1 ? " piece" : " pieces") + " offered out of order",
          good: mistakes <= 1 }
      ] });
    }
    function tryDrop(p) {
      var snapR = p.kind === "ball" ? 78 : 60;
      var tx = p.tx + (p.order === 3 ? headOff() : 0);
      var d = dist(p.x, p.y, tx, p.ty);
      if (d > snapR) { p.x = p.hx; p.y = p.hy; return; }
      var orderOk = p.order === 3 ? stage >= 3 : p.order === stage;
      if (!orderOk) {
        mistakes++; p.shake = 0.55; sndBad();
        var msg = p.order === 3 ? "he needs a head first!" :
          stage === 0 ? "biggest one first!" : "middle one next!";
        floater(CX, 84, msg, "#fca5a5");
        p.x = p.hx; p.y = p.hy;
        return;
      }
      p.placed = true; placedCount++;
      p.off = clamp(Math.round(p.x - tx), -26, 26);
      p.x = tx + p.off; p.y = p.ty;
      var q = clamp(Math.round(100 - d * 1.05), 0, 100);
      qualitySum += q; offsetSum += Math.abs(p.off);
      if (p.order < 3) stage = p.order + 1;
      burst(p.x, p.y, ["#ffffff", "#bae6fd", "#fde68a"], 16);
      if (Math.abs(p.off) <= 5) { sndGood(); floater(CX, 84, "dead center!", "#5eead4"); }
      else if (Math.abs(p.off) <= 14) { blip(560, 0.1, "triangle", 0.05); floater(CX, 84, "nice and snug", "#a7f3d0"); }
      else { blip(420, 0.1, "triangle", 0.05); floater(CX, 84, "he leans a little…", "#fde68a"); }
      if (placedCount === 6) {
        phase = "celebrate"; phaseT = 0; sndGood();
        burst(CX, 180, ["#ffffff", "#fde68a", "#5eead4", "#f9a8d4"], 34);
        floater(CX, 60, "he's alive! (not really)", "#5eead4");
      }
    }

    function drawBall(g, x, y, r, ghost) {
      if (ghost) {
        g.strokeStyle = "rgba(186,230,253,.65)"; g.lineWidth = 2.5; g.setLineDash([8, 7]);
        g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]);
        return;
      }
      g.fillStyle = "rgba(125,178,217,.55)";
      g.beginPath(); g.arc(x + r * 0.16, y + r * 0.2, r * 0.92, 0, 7); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = "rgba(186,230,253,.8)";
      g.beginPath(); g.ellipse(x - r * 0.34, y - r * 0.42, r * 0.3, r * 0.16, -0.6, 0, 7); g.fill();
      g.fillStyle = "rgba(147,197,253,.55)";
      g.beginPath(); g.arc(x + r * 0.4, y + r * 0.34, r * 0.07, 0, 7); g.fill();
      g.beginPath(); g.arc(x - r * 0.12, y + r * 0.52, r * 0.06, 0, 7); g.fill();
      g.beginPath(); g.arc(x + r * 0.55, y - r * 0.1, r * 0.05, 0, 7); g.fill();
    }
    function drawHat(g, x, y, ghost) {
      g.save(); g.translate(x, y); g.rotate(-0.07);
      if (ghost) g.globalAlpha = 0.4;
      g.fillStyle = "#1e293b"; rr(g, -21, -34, 42, 34, 4); g.fill();
      rr(g, -34, -4, 68, 8, 4); g.fill();
      g.fillStyle = "#dc2626"; g.fillRect(-21, -11, 42, 8);
      g.fillStyle = "#f59e0b"; rr(g, -5, -11, 10, 8, 2); g.fill();
      g.restore(); g.globalAlpha = 1;
    }
    function drawScarf(g, x, y, ghost, now) {
      g.save(); g.translate(x, y);
      if (ghost) g.globalAlpha = 0.4;
      var sway = ghost ? 0 : Math.sin(now * 2.2) * 2;
      g.fillStyle = "#dc2626"; rr(g, -34, -10, 68, 19, 9); g.fill();
      g.fillStyle = "#f8fafc";
      g.fillRect(-26, -10, 6, 19); g.fillRect(20, -10, 6, 19);
      g.fillStyle = "#b91c1c"; rr(g, 12 + sway, 6, 17, 42, 6); g.fill();
      g.fillStyle = "#f8fafc"; g.fillRect(12 + sway, 34, 17, 5);
      g.strokeStyle = "#fca5a5"; g.lineWidth = 2.5; g.lineCap = "round";
      for (var i = 0; i < 4; i++) {
        g.beginPath(); g.moveTo(15 + sway + i * 4.5, 48); g.lineTo(15 + sway + i * 4.5, 56); g.stroke();
      }
      g.restore(); g.globalAlpha = 1;
    }
    function drawCarrot(g, x, y, ghost) {
      g.save(); g.translate(x, y); g.rotate(0.06);
      if (ghost) g.globalAlpha = 0.4;
      g.fillStyle = "#f97316";
      g.beginPath(); g.moveTo(-6, -9); g.lineTo(46, 0); g.lineTo(-6, 9); g.closePath(); g.fill();
      g.strokeStyle = "rgba(154,52,18,.7)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.moveTo(8, -5); g.lineTo(8, 4); g.stroke();
      g.beginPath(); g.moveTo(20, -3.5); g.lineTo(20, 3); g.stroke();
      g.strokeStyle = "#16a34a"; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(-6, 0); g.lineTo(-18, -9); g.stroke();
      g.beginPath(); g.moveTo(-6, 0); g.lineTo(-20, 1); g.stroke();
      g.beginPath(); g.moveTo(-6, 0); g.lineTo(-17, 10); g.stroke();
      g.restore(); g.globalAlpha = 1;
    }
    function drawPiece(g, p, now) {
      var x = p.x, y = p.y;
      if (p.shake > 0) x += Math.sin(now * 55) * 4 * p.shake;
      if (!p.placed && drag !== p) y += Math.sin(now * 2 + p.bobPh) * 1.5;
      // soft shadow
      g.fillStyle = "rgba(30,64,175,.18)";
      g.beginPath(); g.ellipse(x, Math.min(y + p.r * 0.95, GROUND + 16), p.r * 0.8, 7, 0, 0, 7); g.fill();
      if (p.kind === "ball") drawBall(g, x, y, p.r, false);
      else if (p.kind === "hat") drawHat(g, x, y, false);
      else if (p.kind === "scarf") drawScarf(g, x, y, false, now);
      else drawCarrot(g, x, y, false);
      // pulse ring on the next piece needed
      var isNext = !p.placed && ((p.order < 3 && p.order === stage) || (p.order === 3 && stage >= 3));
      if (isNext && phase === "play" && !done) {
        g.strokeStyle = "rgba(45,212,191," + (0.55 + 0.35 * Math.sin(now * 4)) + ")";
        g.lineWidth = 3;
        g.beginPath(); g.arc(x, y, p.r + 9 + Math.sin(now * 4) * 2.5, 0, 7); g.stroke();
      }
    }

    return {
      status: function () {
        if (done) return "Snowman inspection complete — see your score below!";
        if (phase === "celebrate") return "He is built, dressed and judging the neighbours.";
        if (stage === 0) return "Drag the biggest snowball (1) onto the dashed outline.";
        if (stage === 1) return "Base is down. Now the middle snowball (2).";
        if (stage === 2) return "Nearly a person. On with the head (3).";
        return "Dress him up: hat, scarf and carrot, any order. " + placedCount + " of 6 pieces on.";
      },
      down: function (p, now) {
        if (done || phase !== "play" || drag) return;
        for (var i = pieces.length - 1; i >= 0; i--) {
          var pc = pieces[i];
          if (pc.placed) continue;
          if (dist(p.x, p.y, pc.x, pc.y) <= pc.r + 16) {
            drag = pc; dragDX = pc.x - p.x; dragDY = pc.y - p.y;
            blip(480, 0.06, "sine", 0.04);
            return;
          }
        }
      },
      move: function (p, now) {
        if (!drag) return;
        drag.x = clamp(p.x + dragDX, 40, W - 40);
        drag.y = clamp(p.y + dragDY, 36, H - 30);
      },
      up: function (p, now) {
        if (!drag) return;
        var pc = drag; drag = null;
        if (!done && phase === "play") tryDrop(pc);
        else { pc.x = pc.hx; pc.y = pc.hy; }
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        for (var i = particles.length - 1; i >= 0; i--) {
          var pt = particles[i];
          pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 380 * dt;
          if (pt.life <= 0) particles.splice(i, 1);
        }
        for (var j = floaters.length - 1; j >= 0; j--) {
          floaters[j].life -= dt; floaters[j].y -= 24 * dt;
          if (floaters[j].life <= 0) floaters.splice(j, 1);
        }
        for (var k = 0; k < flakes.length; k++) {
          var fl = flakes[k];
          fl.y += fl.sp * dt; fl.x += Math.sin(now * 1.3 + fl.ph) * 13 * dt;
          if (fl.y > H + 4) { fl.y = -4; fl.x = Math.random() * W; }
        }
        for (var s = 0; s < pieces.length; s++) if (pieces[s].shake > 0) pieces[s].shake -= dt;
        if (!done) {
          if (phase === "play") {
            t += dt;
            if (t >= CAP) fin();
          } else {
            phaseT += dt;
            if (phaseT >= 0.95) fin();
          }
        }

        // ---- scene ----
        g.fillStyle = dark ? "#0a1f38" : "#16324f"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#0f2c4e" : "#1d4066"; g.fillRect(0, 130, W, 140);
        g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(658, 50, 19, 0, 7); g.fill();
        g.fillStyle = dark ? "#0a1f38" : "#16324f";
        g.beginPath(); g.arc(649, 43, 16, 0, 7); g.fill();
        g.fillStyle = "rgba(255,255,255,.8)";
        for (var sti = 0; sti < 24; sti++) {
          g.beginPath();
          g.arc((sti * 113 + seed * 29) % W, 16 + (sti * 37) % 105, 1.5, 0, 7);
          g.fill();
        }
        // distant pines
        function pine(x, y, sc) {
          g.fillStyle = "#14532d";
          for (var ti = 0; ti < 3; ti++) {
            var wdt = (44 - ti * 10) * sc, yy = y - ti * 26 * sc;
            g.beginPath(); g.moveTo(x - wdt / 2, yy); g.lineTo(x, yy - 40 * sc); g.lineTo(x + wdt / 2, yy); g.closePath(); g.fill();
          }
          g.fillStyle = "#ffffff";
          g.beginPath(); g.moveTo(x - 8 * sc, y - 82 * sc); g.lineTo(x, y - 92 * sc); g.lineTo(x + 8 * sc, y - 82 * sc); g.closePath(); g.fill();
          g.fillStyle = "#78350f"; g.fillRect(x - 3 * sc, y, 6 * sc, 10 * sc);
        }
        pine(44, 352, 1.1); pine(676, 354, 1.15); pine(232, 358, 0.62); pine(492, 358, 0.58);
        // fence behind the build spot
        g.fillStyle = "#8a5a33";
        for (var fxi = 0; fxi < 9; fxi++) {
          var fx = 196 + fxi * 41;
          rr(g, fx, 288, 13, 74, 3); g.fill();
          g.beginPath(); g.moveTo(fx, 288); g.lineTo(fx + 6.5, 278); g.lineTo(fx + 13, 288); g.closePath(); g.fill();
        }
        g.fillStyle = "#754c2a"; g.fillRect(192, 306, 336, 9); g.fillRect(192, 336, 336, 9);
        g.fillStyle = "#ffffff"; g.fillRect(192, 303, 336, 4);
        // snow ground
        g.fillStyle = "#e8f4fc"; g.fillRect(0, GROUND, W, H - GROUND);
        g.fillStyle = "rgba(125,178,217,.4)";
        g.beginPath(); g.ellipse(120, 406, 150, 15, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(610, 414, 160, 14, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(CX, 372, 120, 12, 0, 0, 7); g.fill();
        // crates the spare pieces rest on
        function crate(x, y) {
          g.fillStyle = "#b45309"; rr(g, x - 46, y, 92, 44, 4); g.fill();
          g.strokeStyle = "#92400e"; g.lineWidth = 3;
          g.beginPath(); g.moveTo(x - 46, y + 15); g.lineTo(x + 46, y + 15); g.stroke();
          g.beginPath(); g.moveTo(x - 46, y + 30); g.lineTo(x + 46, y + 30); g.stroke();
          g.fillStyle = "#ffffff"; rr(g, x - 48, y - 5, 96, 8, 4); g.fill();
        }
        crate(104, 208); crate(616, 174);

        // ghost outline for what is still missing
        for (var gi = 0; gi < pieces.length; gi++) {
          var gp = pieces[gi];
          if (gp.placed) continue;
          var gx = gp.tx + (gp.order === 3 ? headOff() : 0);
          if (gp.kind === "ball") {
            drawBall(g, gx, gp.ty, gp.r, true);
            txt(g, String(gp.order + 1), gx, gp.ty, 26, "rgba(186,230,253,.75)");
          } else if (stage >= 3) {
            if (gp.kind === "hat") drawHat(g, gx, gp.ty, true);
            else if (gp.kind === "scarf") drawScarf(g, gx, gp.ty, true, now);
            else drawCarrot(g, gx, gp.ty, true);
          }
        }

        // stick arms once the middle ball is on
        var mid = piece("mid");
        if (mid.placed) {
          var wave = phase === "celebrate" ? Math.sin(now * 9) * 10 : Math.sin(now * 2) * 2;
          g.strokeStyle = "#92400e"; g.lineWidth = 6; g.lineCap = "round";
          g.beginPath(); g.moveTo(mid.x - 34, mid.y - 6); g.lineTo(mid.x - 88, mid.y - 44 + wave); g.stroke();
          g.lineWidth = 4;
          g.beginPath(); g.moveTo(mid.x - 76, mid.y - 36 + wave * 0.8); g.lineTo(mid.x - 92, mid.y - 58 + wave); g.stroke();
          g.strokeStyle = "#92400e"; g.lineWidth = 6;
          g.beginPath(); g.moveTo(mid.x + 34, mid.y - 6); g.lineTo(mid.x + 88, mid.y - 40 - wave); g.stroke();
          g.lineWidth = 4;
          g.beginPath(); g.moveTo(mid.x + 76, mid.y - 33 - wave * 0.8); g.lineTo(mid.x + 94, mid.y - 52 - wave); g.stroke();
        }

        // placed pieces first (balls under accessories), then loose, then dragged
        var order = ["big", "mid", "head", "scarf", "hat", "carrot"];
        for (var oi = 0; oi < order.length; oi++) {
          var op = piece(order[oi]);
          if (op.placed) drawPiece(g, op, now);
        }
        // face + buttons
        var head = piece("head");
        if (head.placed) {
          g.fillStyle = "#1e293b";
          g.beginPath(); g.arc(head.x - 11, head.y - 8, 3.4, 0, 7); g.fill();
          g.beginPath(); g.arc(head.x + 11, head.y - 8, 3.4, 0, 7); g.fill();
          g.strokeStyle = "#1e293b"; g.lineWidth = 3; g.lineCap = "round";
          g.beginPath(); g.arc(head.x, head.y + 4, 13, 0.35, Math.PI - 0.35); g.stroke();
          g.fillStyle = "rgba(249,168,212,.65)";
          g.beginPath(); g.arc(head.x - 19, head.y + 6, 5.5, 0, 7); g.fill();
          g.beginPath(); g.arc(head.x + 19, head.y + 6, 5.5, 0, 7); g.fill();
        }
        if (mid.placed) {
          g.fillStyle = "#1e293b";
          g.beginPath(); g.arc(mid.x, mid.y - 14, 4.4, 0, 7); g.fill();
          g.beginPath(); g.arc(mid.x, mid.y + 4, 4.4, 0, 7); g.fill();
          g.beginPath(); g.arc(mid.x, mid.y + 22, 4.4, 0, 7); g.fill();
        }
        for (var li = 0; li < pieces.length; li++) {
          if (!pieces[li].placed && pieces[li] !== drag) drawPiece(g, pieces[li], now);
        }
        if (drag) drawPiece(g, drag, now);

        // HUD: piece pips + timer
        for (var hi = 0; hi < 6; hi++) {
          g.fillStyle = hi < placedCount ? "#2dd4bf" : "rgba(255,255,255,.22)";
          g.beginPath(); g.arc(38 + hi * 26, 38, 9, 0, 7); g.fill();
          if (hi < placedCount) txt(g, "✓", 38 + hi * 26, 39, 11, "#042f2e");
        }
        txt(g, "pieces " + placedCount + "/6", 252, 39, 15, "#bae6fd");
        var left = Math.max(0, CAP - t);
        g.fillStyle = "rgba(0,0,0,.4)"; rr(g, 440, 30, 150, 12, 6); g.fill();
        g.fillStyle = left < 6 ? "#ef4444" : "#38bdf8";
        rr(g, 442, 32, 146 * clamp(left / CAP, 0, 1), 8, 4); g.fill();
        txt(g, left.toFixed(0) + "s", 612, 38, 16, left < 6 ? "#f87171" : "#bae6fd");

        // snowfall, particles, floaters
        g.fillStyle = "rgba(255,255,255,.85)";
        for (var fli = 0; fli < flakes.length; fli++) {
          g.beginPath(); g.arc(flakes[fli].x, flakes[fli].y, flakes[fli].r, 0, 7); g.fill();
        }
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

        if (phase === "celebrate") txt(g, "A snowman! Straight, dressed and proud.", W / 2, 420, 17, "#0c4a6e");
        else if (done) txt(g, "Inspection over — see your score below!", W / 2, 420, 16, "#0c4a6e");
        else txt(g, stage < 3 ? "Drag the glowing snowball onto its dashed outline — biggest first!"
          : "Now dress him: drag the hat, scarf and carrot into place.", W / 2, 420, 15, "#0c4a6e");
      }
    };
  }
});
