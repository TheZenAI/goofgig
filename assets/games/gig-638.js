// GoofGig #638 — Scoop the Goldfish
// A tiny everyday gig: The fairground tank, a paper net, and five very
// unimpressed goldfish. Scoop slowly — rush and the paper tears.
registerGame({
  n: 638,
  title: "Scoop the Goldfish",
  desc: "A paper net, a fairground tank, and goldfish with zero respect. Scoop five — slowly, or the paper tears.",
  hint: "Press and <b>drag the paper net</b> through the tank to scoop <b>5 goldfish</b>. Move <b>slowly</b>: fast swipes scare the fish and tear the paper. Three tears and your net is confetti.",
  grades: [
    ["Goldfish Whisperer", "Five fish, one intact net, not a splash out of place. The stall keeper is taking notes."],
    ["Steady Scooper", "A bucket of gold and barely a wrinkle in the paper. Fairground royalty."],
    ["Pond Amateur", "Some fish, some splashing, a net that mostly survived. A respectable haul."],
    ["Splash Merchant", "The fish have seen you coming from three stalls away. The paper never stood a chance."],
    ["Confetti Collector", "No fish, no net, just wet paper and goldfish applauding with their fins."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fef3c7"; g.fillRect(0, 0, 300, 92);
    // striped awning
    for (var i = 0; i < 10; i++) {
      g.fillStyle = i % 2 ? "#f8fafc" : "#ef4444";
      g.fillRect(i * 30, 0, 30, 14);
    }
    // tank
    g.fillStyle = "#7dd3fc"; rr(g, 34, 26, 190, 56, 10); g.fill();
    g.fillStyle = "#38bdf8"; rr(g, 34, 58, 190, 24, 10); g.fill();
    g.strokeStyle = "#0369a1"; g.lineWidth = 3; rr(g, 34, 26, 190, 56, 10); g.stroke();
    // goldfish
    function fish(x, y, s, col, flip) {
      g.save(); g.translate(x, y); g.scale(flip * s, s);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(-14, 0); g.lineTo(-26, -9); g.lineTo(-26, 9); g.closePath(); g.fill();
      g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(6, -4, 4, 0, 7); g.fill();
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(7, -4, 2, 0, 7); g.fill();
      g.restore();
    }
    fish(84, 52, 1, "#f97316", 1);
    fish(150, 68, 0.8, "#fbbf24", -1);
    fish(196, 44, 0.7, "#ef4444", 1);
    // paper net
    g.strokeStyle = "#92400e"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(128, 40); g.lineTo(172, 8); g.stroke();
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath(); g.arc(118, 48, 24, 0, 7); g.fill();
    g.strokeStyle = "#0f766e"; g.lineWidth = 3;
    g.beginPath(); g.arc(118, 48, 24, 0, 7); g.stroke();
    // bucket
    g.fillStyle = "#0ea5e9";
    g.beginPath(); g.moveTo(238, 48); g.lineTo(282, 48); g.lineTo(276, 82); g.lineTo(244, 82); g.closePath(); g.fill();
    g.fillStyle = "#bae6fd"; g.fillRect(238, 48, 44, 7);
    fish(260, 44, 0.65, "#f97316", 1);
    txt(g, "SCOOP SLOWLY!", 150, 86, 10, "#92400e");
  },
  create: function (api) {
    var LIMIT = 25, TARGET = 5, TOTAL = 7;
    var TX = 52, TY = 96, TW = 500, TH = 298; // tank
    var t0 = -1, done = false;
    var down = false, mx = 300, my = 240, havePointer = false;
    var lastX = 0, lastY = 0, lastNow = 0, speed = 0;
    var caught = 0, tears = 0, strain = 0;
    var totalDist = 0, fastDist = 0, splashes = 0;
    var flash = 0, flashTxt = "", flashCol = "#0369a1";
    var drops = [];
    var cols = ["#f97316", "#fbbf24", "#ef4444", "#fb923c", "#f59e0b", "#f97316", "#fde68a"];
    var fish = [];
    for (var i = 0; i < TOTAL; i++) {
      fish.push({
        x: TX + 70 + (i % 4) * 110 + (i * 37) % 40,
        y: TY + 60 + Math.floor(i / 4) * 130 + (i * 53) % 60,
        ang: i * 1.13, spd: 36 + (i % 3) * 11,
        turn: 1 + (i % 5) * 0.7, col: cols[i], size: 0.85 + (i % 3) * 0.16,
        gone: false, wig: i * 1.7
      });
    }
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function netR() { return 46 - tears * 8; }
    function say(s, col) { flashTxt = s; flashCol = col; flash = 1.0; }
    function splash(x, y, n, col) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
        drops.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, life: 0.55, col: col });
      }
    }
    function fin() {
      if (done) return; done = true;
      var t = el(lastNow);
      var paper = clamp(100 - tears * 34 - strain * 18, 0, 100);
      var gentle = totalDist > 60 ? clamp(100 - fastDist / totalDist * 160, 0, 100) : 60;
      var timeBonus = caught >= TARGET ? clamp((LIMIT - t) / LIMIT * 100, 0, 100) : 0;
      var score = clamp(Math.round(caught / TARGET * 60 + paper * 0.2 + gentle * 0.12 + timeBonus * 0.08), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Goldfish scooped", value: caught / TARGET * 100, text: caught + " / " + TARGET + " fish", good: caught >= TARGET },
        { label: "Paper net intact", value: paper, text: tears + (tears === 1 ? " tear" : " tears"), good: tears === 0 },
        { label: "Gentle hands", value: gentle, text: Math.round(gentle) + "% gentle", good: gentle >= 70 },
        { label: "Time to spare", value: timeBonus, text: caught >= TARGET ? Math.max(0, Math.ceil(LIMIT - t)) + "s left" : "tank wins", good: caught >= TARGET }
      ] });
    }
    function tryCatch() {
      if (!down || done || speed > 270) return;
      for (var i = 0; i < fish.length; i++) {
        var f = fish[i];
        if (f.gone) continue;
        if (dist(mx, my, f.x, f.y) < netR() - 16) {
          f.gone = true; caught++;
          splash(f.x, f.y, 14, "#bae6fd");
          blip(720 + caught * 90, 0.14, "triangle", 0.13);
          if (caught >= TARGET) { say("FIVE FISH! BUCKET FULL!", "#16a34a"); sndGood(); fin(); }
          else say("Got one! " + caught + " / " + TARGET, "#0369a1");
          return;
        }
      }
    }
    function pointer(p, now, isDown) {
      el(now);
      if (isDown) { audio(); down = true; havePointer = true; mx = p.x; my = p.y; lastX = p.x; lastY = p.y; lastNow = now; speed = 0; return; }
      var dtm = Math.max(0.008, now - lastNow);
      var d = dist(p.x, p.y, lastX, lastY);
      if (down) {
        speed = d / dtm;
        totalDist += d;
        if (speed > 330) fastDist += d;
        // rushing tears the paper
        if (speed > 580 && mx > TX && mx < TX + TW && my > TY && my < TY + TH) {
          strain += (d - 580 * dtm) / 620;
          if (strain >= 1) {
            strain = 0; tears++; splashes++;
            splash(mx, my, 18, "#fda4af");
            sndBad();
            if (tears >= 3) { say("THE PAPER GAVE UP!", "#dc2626"); fin(); }
            else say("RIP! Tear " + tears + " of 3 — slower!", "#dc2626");
          }
        }
      }
      mx = p.x; my = p.y; lastX = p.x; lastY = p.y; lastNow = now;
      havePointer = true;
      tryCatch();
    }
    function drawFish(g, f, t) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.ang); g.scale(f.size, f.size);
      var wag = Math.sin(t * 9 + f.wig) * 5;
      g.fillStyle = f.col;
      // tail
      g.beginPath(); g.moveTo(-16, 0); g.lineTo(-32, -12 + wag); g.lineTo(-29, wag * 0.4); g.lineTo(-32, 12 + wag); g.closePath(); g.fill();
      // body
      g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,.45)";
      g.beginPath(); g.arc(4, 5, 10, 0, 7); g.fill();
      // fin
      g.fillStyle = f.col;
      g.beginPath(); g.moveTo(-4, -13); g.lineTo(4, -22); g.lineTo(10, -12); g.closePath(); g.fill();
      // eye + mouth
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(9, -5, 5, 0, 7); g.fill();
      g.fillStyle = "#1e293b"; g.beginPath(); g.arc(10.5, -5, 2.6, 0, 7); g.fill();
      g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2;
      g.beginPath(); g.arc(15, 3, 3.4, 0.4, 2.4); g.stroke();
      g.restore();
    }
    return {
      status: function () {
        if (done) return caught >= TARGET ? "Bucket full — see your score below!" : "The tank wins this round — see your score below!";
        return "Fish " + caught + " / " + TARGET + " · paper tears " + tears + " / 3";
      },
      down: function (p, now) { if (!done) pointer(p, now, true); },
      move: function (p, now) { if (!done) pointer(p, now, false); },
      up: function (p, now) { el(now); mx = p.x; my = p.y; down = false; speed = 0; },
      draw: function (g, dt, now) {
        var t = el(now);
        var step = clamp(isFinite(dt) ? dt : 0.016, 0, 0.05);
        var dark = isDark();
        if (flash > 0) flash -= step;
        if (!down) speed = Math.max(0, speed - step * 900);
        else speed = Math.max(0, speed - step * 260);
        strain = Math.max(0, strain - step * 0.12);
        // ---- fish brains ----
        for (var i = 0; i < fish.length; i++) {
          var f = fish[i];
          if (f.gone || done) continue;
          f.turn -= step;
          if (f.turn <= 0) { f.turn = 1.2 + Math.random() * 2.2; f.ang += (Math.random() - 0.5) * 1.7; }
          var sp = f.spd;
          if (down && havePointer) {
            var dn = dist(mx, my, f.x, f.y);
            if (dn < 152) {
              var away = Math.atan2(f.y - my, f.x - mx);
              // slide along the glass instead of pinning in a corner
              if (f.x < TX + 74 && Math.cos(away) < -0.25) away = (Math.sin(away) >= 0 ? 1 : -1) * Math.PI / 2.7;
              if (f.x > TX + TW - 74 && Math.cos(away) > 0.25) away = Math.PI - (Math.sin(away) >= 0 ? 1 : -1) * Math.PI / 2.7;
              if (f.y < TY + 70 && Math.sin(away) < -0.25) away = Math.cos(away) >= 0 ? Math.PI / 5 : Math.PI - Math.PI / 5;
              if (f.y > TY + TH - 66 && Math.sin(away) > 0.25) away = Math.cos(away) >= 0 ? -Math.PI / 5 : Math.PI + Math.PI / 5;
              var panic = speed > 270 ? 1 : 0.45;
              f.ang = away + Math.sin(t * 7 + f.wig) * 0.35 * panic;
              sp = f.spd + (152 - dn) * (speed > 270 ? 2.1 : 1.5);
            }
          }
          f.x += Math.cos(f.ang) * sp * step;
          f.y += Math.sin(f.ang) * sp * step;
          if (f.x < TX + 34) { f.x = TX + 34; f.ang = Math.PI - f.ang; }
          if (f.x > TX + TW - 34) { f.x = TX + TW - 34; f.ang = Math.PI - f.ang; }
          if (f.y < TY + 34) { f.y = TY + 34; f.ang = -f.ang; }
          if (f.y > TY + TH - 30) { f.y = TY + TH - 30; f.ang = -f.ang; }
        }
        tryCatch();
        // ---- backdrop: fairground stall ----
        g.fillStyle = dark ? "#1c1917" : "#fef3c7"; g.fillRect(0, 0, W, H);
        for (var s = 0; s < 12; s++) {
          g.fillStyle = s % 2 ? (dark ? "#44403c" : "#f8fafc") : "#ef4444";
          g.fillRect(s * 60, 40, 60, 30);
          g.beginPath(); g.arc(s * 60 + 30, 70, 30, 0, Math.PI); g.fill();
        }
        g.fillStyle = dark ? "#292524" : "#fde68a"; g.fillRect(0, 398, W, 42);
        // ---- tank ----
        g.fillStyle = dark ? "#082f49" : "#7dd3fc"; rr(g, TX, TY, TW, TH, 16); g.fill();
        g.fillStyle = dark ? "#0c4a6e" : "#38bdf8"; rr(g, TX, TY + TH - 92, TW, 92, 16); g.fill();
        // light rays
        g.fillStyle = "rgba(255,255,255,.13)";
        for (var r2 = 0; r2 < 4; r2++) {
          var rx = TX + 60 + r2 * 118 + Math.sin(t * 0.7 + r2) * 8;
          g.beginPath(); g.moveTo(rx, TY + 6); g.lineTo(rx + 34, TY + 6); g.lineTo(rx + 74, TY + TH - 8); g.lineTo(rx + 22, TY + TH - 8); g.closePath(); g.fill();
        }
        // pebbles + plants
        var peb = ["#fda4af", "#fcd34d", "#a7f3d0", "#c4b5fd", "#fca5a5"];
        for (var pb = 0; pb < 22; pb++) {
          g.fillStyle = peb[pb % 5];
          g.beginPath(); g.arc(TX + 26 + pb * 22, TY + TH - 14 - (pb % 3) * 7, 9, 0, 7); g.fill();
        }
        g.strokeStyle = "#16a34a"; g.lineWidth = 5;
        for (var pl = 0; pl < 5; pl++) {
          var px = TX + 56 + pl * 104;
          g.beginPath(); g.moveTo(px, TY + TH - 12);
          g.quadraticCurveTo(px + Math.sin(t * 1.6 + pl * 2) * 14, TY + TH - 62, px + Math.sin(t * 1.6 + pl * 2 + 1) * 20, TY + TH - 104);
          g.stroke();
        }
        // bubbles
        g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 2;
        for (var bb = 0; bb < 14; bb++) {
          var bx = TX + 34 + (bb * 67) % (TW - 68);
          var by = TY + TH - 24 - ((t * (16 + bb % 4 * 6) + bb * 47) % (TH - 60));
          g.beginPath(); g.arc(bx, by, 3 + bb % 3 * 2, 0, 7); g.stroke();
        }
        // fish
        for (var fi = 0; fi < fish.length; fi++) if (!fish[fi].gone) drawFish(g, fish[fi], t);
        // tank glass rim
        g.strokeStyle = dark ? "#38bdf8" : "#0369a1"; g.lineWidth = 5; rr(g, TX, TY, TW, TH, 16); g.stroke();
        g.fillStyle = "rgba(255,255,255,.20)"; rr(g, TX + 14, TY + 12, 120, 26, 13); g.fill();
        // ---- bucket ----
        var BX = 588, BY = 252;
        g.fillStyle = "#0ea5e9";
        g.beginPath(); g.moveTo(BX, BY); g.lineTo(BX + 104, BY); g.lineTo(BX + 94, BY + 122); g.lineTo(BX + 10, BY + 122); g.closePath(); g.fill();
        g.fillStyle = "#bae6fd"; rr(g, BX - 4, BY - 8, 112, 18, 8); g.fill();
        for (var cf = 0; cf < caught; cf++) {
          drawFish(g, { x: BX + 26 + (cf % 3) * 28, y: BY - 16 - Math.floor(cf / 3) * 22, ang: cf % 2 ? Math.PI : 0, col: cols[cf], size: 0.62, wig: cf * 2 }, t);
        }
        txt(g, "BUCKET", BX + 52, BY + 142, 15, dark ? "#e2e8f0" : "#92400e");
        // paper meter
        txt(g, "PAPER", BX + 52, 128, 15, dark ? "#e2e8f0" : "#92400e");
        g.fillStyle = dark ? "#44403c" : "#e7e5e4"; rr(g, BX + 2, 142, 100, 16, 8); g.fill();
        var paperLeft = clamp(1 - tears / 3 - strain / 3, 0, 1);
        g.fillStyle = paperLeft > 0.5 ? "#22c55e" : paperLeft > 0.25 ? "#f59e0b" : "#ef4444";
        if (paperLeft > 0.02) { rr(g, BX + 2, 142, Math.max(14, 100 * paperLeft), 16, 8); g.fill(); }
        for (var tp = 0; tp < 3; tp++) {
          g.fillStyle = tp < tears ? "#ef4444" : (dark ? "#57534e" : "#d6d3d1");
          g.beginPath(); g.arc(BX + 26 + tp * 26, 182, 9, 0, 7); g.fill();
        }
        txt(g, "tears", BX + 52, 204, 13, dark ? "#a8a29e" : "#78716c");
        // ---- paper net ----
        if (havePointer && tears < 3) {
          var nr = netR();
          var hx = clamp(mx + 104, 0, W - 6), hy = clamp(my - 104, 44, H);
          g.globalAlpha = down ? 1 : 0.45;
          g.strokeStyle = "#92400e"; g.lineWidth = 7;
          g.beginPath(); g.moveTo(mx + nr * 0.62, my - nr * 0.62); g.lineTo(hx, hy); g.stroke();
          g.fillStyle = "rgba(255,255,255," + (0.42 - tears * 0.1) + ")";
          g.beginPath(); g.arc(mx, my, nr, 0, 7); g.fill();
          g.strokeStyle = "rgba(15,118,110,.4)"; g.lineWidth = 1.5;
          for (var mLine = -2; mLine <= 2; mLine++) {
            var off = mLine * nr / 3, chord = Math.sqrt(Math.max(0, nr * nr - off * off));
            g.beginPath(); g.moveTo(mx - chord, my + off); g.lineTo(mx + chord, my + off); g.stroke();
            g.beginPath(); g.moveTo(mx + off, my - chord); g.lineTo(mx + off, my + chord); g.stroke();
          }
          // tears in the paper
          g.strokeStyle = "#dc2626"; g.lineWidth = 2.5;
          for (var tr = 0; tr < tears; tr++) {
            var ta = tr * 2.2 + 0.6;
            g.beginPath();
            g.moveTo(mx + Math.cos(ta) * 6, my + Math.sin(ta) * 6);
            g.lineTo(mx + Math.cos(ta + 0.4) * nr * 0.55, my + Math.sin(ta + 0.4) * nr * 0.55);
            g.lineTo(mx + Math.cos(ta - 0.2) * nr * 0.92, my + Math.sin(ta - 0.2) * nr * 0.92);
            g.stroke();
          }
          g.strokeStyle = down && speed > 580 ? "#dc2626" : "#0f766e"; g.lineWidth = 5;
          g.beginPath(); g.arc(mx, my, nr, 0, 7); g.stroke();
          g.globalAlpha = 1;
          if (down && speed > 580) txt(g, "TOO FAST!", mx, my - nr - 20, 20, "#dc2626");
          else if (down && speed > 270) txt(g, "easy…", mx, my - nr - 20, 17, "#d97706");
        }
        // splashes
        for (var di = drops.length - 1; di >= 0; di--) {
          var dr = drops[di];
          dr.life -= step; dr.x += dr.vx * step; dr.y += dr.vy * step; dr.vy += 420 * step;
          if (dr.life <= 0) { drops.splice(di, 1); continue; }
          g.fillStyle = dr.col;
          g.beginPath(); g.arc(dr.x, dr.y, 3.4, 0, 7); g.fill();
        }
        // ---- HUD ----
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 76, 22, 18, dark ? "#e2e8f0" : "#92400e");
        txt(g, "Fish " + caught + " / " + TARGET, 360, 22, 18, dark ? "#e2e8f0" : "#92400e");
        txt(g, "Tears " + tears + " / 3", 636, 22, 18, tears > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#92400e"));
        if (flash > 0) txt(g, flashTxt, 302, TY + 26, 24, flashCol);
        if (!done && t < 3.4 && caught === 0 && totalDist < 40)
          txt(g, "Press and drag the net — slowly does it!", 302, 420, 20, dark ? "#fde68a" : "#92400e");
        if (done) txt(g, caught >= TARGET ? "Bucket full — see your score below!" : "The tank wins — see your score below!", 360, 420, 20, dark ? "#e2e8f0" : "#92400e");
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
