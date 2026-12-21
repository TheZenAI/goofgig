// GoofGig #645 — Curl It to the Button
// A tiny everyday gig: five granite stones, one icy house, and a broom with
// opinions. Drag back and let go — but the stone curls as it slides, so aim
// off to the side and let the ice bring it home.
registerGame({
  n: 645,
  title: "Curl It to the Button",
  desc: "Five granite stones, one icy house, and a broom with opinions. Drag back, let go, and park each stone on the button — mind the curl.",
  hint: "<b>Drag back</b> anywhere and <b>let go</b> to slide the stone. It <b>curls</b> toward the curved arrow as it slows, so aim off to the other side. Five stones, closest to the <b>button</b> wins.",
  grades: [
    ["Button Royalty", "Five stones parked on the button. The ice itself is applauding."],
    ["House Captain", "A tidy house, a happy broom, and barely a stone out of place."],
    ["Respectable Slider", "Mostly in the house. The button knows your name now."],
    ["Guard Stone Enthusiast", "Your stones form a lovely fence — sadly, around the target."],
    ["Broom's Day Off", "The stones went sightseeing. The house remains unvisited."]
  ],
  thumb: function (g) {
    g.fillStyle = "#dbeafe"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#eff6ff"; g.fillRect(0, 14, 300, 64);
    g.strokeStyle = "rgba(59,130,246,.35)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 46); g.lineTo(300, 46); g.stroke();
    // house rings
    var rings = [[34, "#2563eb"], [24, "#f8fafc"], [15, "#dc2626"], [6, "#f8fafc"]];
    for (var i = 0; i < rings.length; i++) {
      g.fillStyle = rings[i][1];
      g.beginPath(); g.arc(232, 46, rings[i][0], 0, 7); g.fill();
    }
    // curling trail
    g.strokeStyle = "rgba(37,99,235,.55)"; g.lineWidth = 3; g.lineCap = "round";
    g.beginPath(); g.moveTo(44, 66);
    g.quadraticCurveTo(140, 74, 226, 48); g.stroke(); g.lineCap = "butt";
    // stone
    g.fillStyle = "#475569"; g.beginPath(); g.ellipse(44, 66, 17, 12, 0, 0, 7); g.fill();
    g.fillStyle = "#94a3b8"; g.beginPath(); g.ellipse(44, 62, 14, 8, 0, 0, 7); g.fill();
    g.strokeStyle = "#dc2626"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(36, 58); g.lineTo(52, 58); g.stroke(); g.lineCap = "butt";
    g.fillStyle = "#dc2626"; g.fillRect(41, 58, 6, 5);
    // broom
    g.strokeStyle = "#92400e"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(96, 14); g.lineTo(116, 44); g.stroke(); g.lineCap = "butt";
    g.fillStyle = "#f59e0b"; g.fillRect(106, 42, 22, 9);
    txt(g, "CURL IT TO THE BUTTON", 150, 10, 11, "#1e3a8a");
  },
  create: function (api) {
    var STONES = 5, TIMEOUT = 29, R = 17;
    var HX = 552, HY = 224; // house centre (the button)
    var SX = 104, SY = 224; // delivery spot
    var done = false, t = 0;
    var stones = [];        // every stone thrown so far
    var thrown = 0;
    var phase = "aim";      // aim | slide
    var dragging = false, dragX = 0, dragY = 0, curX = 0, curY = 0;
    var settleT = 0, flash = "", flashT = 0, flashGood = true;
    var snow = [];
    for (var si = 0; si < 46; si++) snow.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, v: 12 + Math.random() * 22, ph: Math.random() * 7 });

    function spinFor(i) { return i % 2 === 0 ? 1 : -1; } // curl direction alternates
    function handleCol(i) { return i % 2 === 0 ? "#dc2626" : "#eab308"; }

    function stoneScore(d) { return clamp(100 - Math.max(0, d - 12) * 0.75, 0, 100); }

    function fin() {
      if (done) return; done = true;
      var total = 0, inHouse = 0, buttons = 0, closest = 999;
      for (var i = 0; i < stones.length; i++) {
        var d = dist(stones[i].x, stones[i].y, HX, HY);
        total += stoneScore(d);
        if (d <= 98) inHouse++;
        if (d <= 18) buttons++;
        if (d < closest) closest = d;
      }
      var score = clamp(Math.round(total / STONES), 0, 100);
      var avg = stones.length ? total / stones.length : 0;
      api.finish({ score: score, rows: [
        { label: "Stones in the house", value: clamp(inHouse / STONES * 100, 0, 100), text: inHouse + " of " + STONES + " stones in the rings", good: inHouse >= 3 },
        { label: "Closest to the button", value: stones.length ? clamp(stoneScore(closest), 0, 100) : 0, text: stones.length ? Math.round(closest) + " px from the button" : "No stone ever left your hand", good: closest <= 38 },
        { label: "Average stone accuracy", value: clamp(avg, 0, 100), text: Math.round(avg) + " / 100 across " + stones.length + " stones", good: avg >= 60 },
        { label: "Button kisses", value: clamp(buttons / STONES * 100, 0, 100), text: buttons === 0 ? "The button stayed unkissed" : buttons + (buttons === 1 ? " stone" : " stones") + " right on the button", good: buttons >= 1 }
      ] });
    }

    function launch() {
      var dx = dragX - curX, dy = dragY - curY;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len < 18) return;
      len = clamp(len, 18, 190);
      var speed = 85 + len * 1.55;
      var ux = dx / Math.sqrt(dx * dx + dy * dy), uy = dy / Math.sqrt(dx * dx + dy * dy);
      stones.push({
        x: SX, y: SY, vx: ux * speed, vy: uy * speed,
        spin: spinFor(thrown), col: handleCol(thrown), live: true, hitCd: 0
      });
      thrown++;
      phase = "slide";
      settleT = 0;
      blip(320, 0.12, "triangle", 0.06);
    }

    function physics(dt) {
      var steps = 3, h = dt / steps;
      for (var s = 0; s < steps; s++) {
        for (var i = 0; i < stones.length; i++) {
          var st = stones[i];
          var sp = Math.sqrt(st.vx * st.vx + st.vy * st.vy);
          if (sp <= 0) continue;
          // curl: sideways push, strongest while the stone is quick
          if (st.live && sp > 6) {
            var ca = st.spin * 18 * clamp(sp / 260, 0, 1);
            st.vx += (-st.vy / sp) * ca * h;
            st.vy += (st.vx / sp) * ca * h;
          }
          // friction
          var ns = Math.max(0, sp - 80 * h);
          if (ns <= 2.5) { st.vx = 0; st.vy = 0; }
          else { st.vx *= ns / sp; st.vy *= ns / sp; }
          st.x += st.vx * h; st.y += st.vy * h;
          // sheet bounds
          if (st.y < 84 + R) { st.y = 84 + R; st.vy = Math.abs(st.vy) * 0.45; }
          if (st.y > 364 - R) { st.y = 364 - R; st.vy = -Math.abs(st.vy) * 0.45; }
          if (st.x < 36 + R) { st.x = 36 + R; st.vx = Math.abs(st.vx) * 0.45; }
          if (st.x > 684 - R) { st.x = 684 - R; st.vx = 0; st.vy *= 0.3; }
          if (st.hitCd > 0) st.hitCd -= h;
        }
        // stone-on-stone collisions
        for (var a = 0; a < stones.length; a++) {
          for (var b = a + 1; b < stones.length; b++) {
            var A = stones[a], B = stones[b];
            var ddx = B.x - A.x, ddy = B.y - A.y;
            var d = Math.sqrt(ddx * ddx + ddy * ddy);
            if (d > 0 && d < R * 2) {
              var nx = ddx / d, ny = ddy / d, push = (R * 2 - d) / 2;
              A.x -= nx * push; A.y -= ny * push;
              B.x += nx * push; B.y += ny * push;
              var va = A.vx * nx + A.vy * ny, vb = B.vx * nx + B.vy * ny;
              if (va - vb > 0) {
                var impulse = (va - vb) * 0.88;
                A.vx -= impulse * nx; A.vy -= impulse * ny;
                B.vx += impulse * nx; B.vy += impulse * ny;
                A.live = false; B.live = false;
                if (A.hitCd <= 0 && B.hitCd <= 0) {
                  blip(880, 0.07, "sine", 0.07);
                  A.hitCd = 0.25; B.hitCd = 0.25;
                }
              }
            }
          }
        }
      }
    }

    function allStopped() {
      for (var i = 0; i < stones.length; i++) {
        if (Math.abs(stones[i].vx) > 0.1 || Math.abs(stones[i].vy) > 0.1) return false;
      }
      return true;
    }

    function drawStone(g, x, y, col, angle) {
      g.fillStyle = "rgba(30,58,138,.18)";
      g.beginPath(); g.ellipse(x + 3, y + 6, R, R * 0.72, 0, 0, 7); g.fill();
      g.fillStyle = "#475569";
      g.beginPath(); g.ellipse(x, y, R, R * 0.82, 0, 0, 7); g.fill();
      g.fillStyle = "#94a3b8";
      g.beginPath(); g.ellipse(x, y - 3, R - 3, (R - 3) * 0.78, 0, 0, 7); g.fill();
      g.fillStyle = "#cbd5e1";
      g.beginPath(); g.ellipse(x, y - 4, R - 8, (R - 8) * 0.72, 0, 0, 7); g.fill();
      g.save();
      g.translate(x, y - 5); g.rotate(angle);
      g.strokeStyle = col; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke(); g.lineCap = "butt";
      g.fillStyle = col; g.fillRect(-3, 0, 6, 6);
      g.restore();
    }

    return {
      status: function () {
        if (done) return "All stones settled — see your score below!";
        if (phase === "slide") return "Stone " + thrown + " is sliding... sweep, sweep!";
        return "Stone " + (thrown + 1) + " of " + STONES + " — drag back, let go, mind the curl.";
      },
      down: function (p, now) {
        if (done || phase !== "aim" || thrown >= STONES) return;
        dragging = true; dragX = p.x; dragY = p.y; curX = p.x; curY = p.y;
      },
      move: function (p, now) {
        if (!dragging) return;
        curX = p.x; curY = p.y;
      },
      up: function (p, now) {
        if (!dragging) return;
        dragging = false; curX = p.x; curY = p.y;
        if (done || phase !== "aim" || thrown >= STONES) return;
        launch();
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          if (flashT > 0) flashT -= dt;
          if (phase === "slide") {
            physics(dt);
            if (allStopped()) {
              settleT += dt;
              if (settleT > 0.55) {
                var last = stones[stones.length - 1];
                var d = dist(last.x, last.y, HX, HY);
                if (d <= 18) { flash = "Right on the button!"; flashGood = true; sndGood(); }
                else if (d <= 68) { flash = "In the house — nicely curled!"; flashGood = true; sndGood(); }
                else if (d <= 98) { flash = "Just inside the rings."; flashGood = true; blip(520, 0.12, "sine", 0.06); }
                else if (last.x > HX + 98) { flash = "Too much muscle — through the house!"; flashGood = false; sndBad(); }
                else { flash = "Short of the house. More oomph!"; flashGood = false; sndBad(); }
                flashT = 1.4;
                if (thrown >= STONES) fin();
                else phase = "aim";
              }
            } else settleT = 0;
          }
          if (t >= TIMEOUT) fin();
        }

        // winter backdrop
        g.fillStyle = dark ? "#0f172a" : "#bfdbfe"; g.fillRect(0, 0, W, H);
        // pine trees along the top
        for (var tr = 0; tr < 9; tr++) {
          var tx = 34 + tr * 82, th = 34 + (tr % 3) * 9;
          g.fillStyle = dark ? "#14532d" : "#166534";
          g.beginPath();
          g.moveTo(tx, 66 - th); g.lineTo(tx - 17, 66); g.lineTo(tx + 17, 66);
          g.closePath(); g.fill();
          g.fillStyle = "rgba(248,250,252,.85)";
          g.beginPath();
          g.moveTo(tx, 66 - th); g.lineTo(tx - 7, 66 - th + 13); g.lineTo(tx + 7, 66 - th + 13);
          g.closePath(); g.fill();
          g.fillStyle = "#78350f"; g.fillRect(tx - 3, 66, 6, 9);
        }
        // ice sheet
        g.fillStyle = dark ? "#cbd5e1" : "#eff6ff";
        rr(g, 28, 76, 664, 296, 14); g.fill();
        g.strokeStyle = "rgba(59,130,246,.5)"; g.lineWidth = 3;
        rr(g, 28, 76, 664, 296, 14); g.stroke();
        // centre line + hog lines
        g.strokeStyle = "rgba(59,130,246,.35)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(36, HY); g.lineTo(684, HY); g.stroke();
        g.strokeStyle = "rgba(220,38,38,.55)"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(196, 84); g.lineTo(196, 364); g.stroke();
        g.beginPath(); g.moveTo(HX, 84); g.lineTo(HX, 364); g.stroke();
        // house rings
        var rings = [[98, "#2563eb"], [68, "#f8fafc"], [38, "#dc2626"], [14, "#f8fafc"]];
        for (var ri = 0; ri < rings.length; ri++) {
          g.fillStyle = rings[ri][1];
          g.beginPath(); g.arc(HX, HY, rings[ri][0], 0, 7); g.fill();
        }
        g.fillStyle = "#1e3a8a";
        g.beginPath(); g.arc(HX, HY, 3.5, 0, 7); g.fill();
        txt(g, "THE HOUSE", HX, HY + 118, 12, "#1e40af");
        // delivery hack
        g.fillStyle = "#64748b"; g.fillRect(SX - 3, SY - 26, 6, 10);
        g.fillRect(SX - 3, SY + 16, 6, 10);

        // settled + sliding stones
        for (var i = 0; i < stones.length; i++) {
          var st = stones[i];
          drawStone(g, st.x, st.y, st.col, st.spin * (st.x + st.y) * 0.01);
        }

        // curler + broom (sweeps while a stone slides)
        var sweep = phase === "slide" ? Math.sin(now * 14) * 12 : Math.sin(now * 2) * 3;
        var cx = 62, cy = 300;
        g.strokeStyle = "#1e40af"; g.lineWidth = 9; g.lineCap = "round";
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 14, cy + 34); g.stroke();
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 18, cy + 30); g.stroke();
        g.strokeStyle = "#dc2626"; g.lineWidth = 13;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 8, cy - 34); g.stroke();
        g.strokeStyle = "#f59e0b"; g.lineWidth = 7;
        g.beginPath(); g.moveTo(cx + 8, cy - 30); g.lineTo(cx + 34 + sweep * 0.4, cy - 8); g.stroke();
        g.lineCap = "butt";
        g.fillStyle = "#fcd9b8";
        g.beginPath(); g.arc(cx + 10, cy - 46, 12, 0, 7); g.fill();
        g.fillStyle = "#166534";
        g.beginPath(); g.arc(cx + 10, cy - 50, 12, Math.PI, 0); g.fill();
        g.fillRect(cx - 3, cy - 52, 26, 5);
        g.fillStyle = "#f8fafc";
        g.beginPath(); g.arc(cx + 10, cy - 62, 5, 0, 7); g.fill();
        // broom
        g.strokeStyle = "#92400e"; g.lineWidth = 5; g.lineCap = "round";
        g.beginPath(); g.moveTo(cx + 34 + sweep * 0.4, cy - 8);
        g.lineTo(cx + 62 + sweep, cy + 44); g.stroke(); g.lineCap = "butt";
        g.fillStyle = "#f59e0b";
        rr(g, cx + 44 + sweep, cy + 42, 38, 11, 4); g.fill();

        // waiting stone + curl arrow
        if (!done && phase === "aim" && thrown < STONES) {
          var spin = spinFor(thrown);
          drawStone(g, SX, SY, handleCol(thrown), Math.sin(now * 2.4) * 0.25);
          // curved arrow showing curl direction
          g.strokeStyle = spin > 0 ? "#2563eb" : "#d97706";
          g.lineWidth = 4; g.lineCap = "round";
          g.beginPath();
          g.moveTo(SX + 34, SY - spin * 30);
          g.quadraticCurveTo(SX + 92, SY - spin * 34, SX + 118, SY + spin * 6);
          g.stroke(); g.lineCap = "butt";
          g.fillStyle = spin > 0 ? "#2563eb" : "#d97706";
          g.beginPath();
          g.moveTo(SX + 118, SY + spin * 18);
          g.lineTo(SX + 106, SY + spin * 2);
          g.lineTo(SX + 130, SY + spin * 2);
          g.closePath(); g.fill();
          txt(g, spin > 0 ? "curls down" : "curls up", SX + 76, SY - spin * 48, 13, spin > 0 ? "#1d4ed8" : "#b45309");
        }

        // aim preview: first stretch of the slide, curl included
        var power = 0;
        if (dragging && phase === "aim" && !done) {
          var dx = dragX - curX, dy = dragY - curY;
          var len = Math.sqrt(dx * dx + dy * dy);
          power = clamp((len - 18) / 172, 0, 1);
          if (len >= 18) {
            var ll = clamp(len, 18, 190);
            var spd = 85 + ll * 1.55;
            var px = SX, py = SY;
            var vx = dx / len * spd, vy = dy / len * spd;
            var spin2 = spinFor(thrown);
            g.fillStyle = "rgba(30,64,175,.75)";
            for (var step = 0; step < 42; step++) {
              var h = 1 / 30;
              var sp2 = Math.sqrt(vx * vx + vy * vy);
              if (sp2 < 8) break;
              var ca2 = spin2 * 18 * clamp(sp2 / 260, 0, 1);
              vx += (-vy / sp2) * ca2 * h;
              vy += (vx / sp2) * ca2 * h;
              var ns2 = Math.max(0, sp2 - 80 * h);
              vx *= ns2 / sp2; vy *= ns2 / sp2;
              px += vx * h; py += vy * h;
              if (step % 3 === 0) {
                g.beginPath(); g.arc(px, py, 4 - step * 0.05, 0, 7); g.fill();
              }
            }
            // pull-back line
            g.strokeStyle = "rgba(220,38,38,.7)"; g.lineWidth = 3; g.lineCap = "round";
            g.beginPath(); g.moveTo(SX, SY);
            g.lineTo(SX - dx / len * ll * 0.55, SY - dy / len * ll * 0.55);
            g.stroke(); g.lineCap = "butt";
          }
        }

        // falling snow
        g.fillStyle = "rgba(248,250,252,.9)";
        for (var sn = 0; sn < snow.length; sn++) {
          var fl = snow[sn];
          var fy = (fl.y + now * fl.v) % H;
          var fx = fl.x + Math.sin(now * 1.4 + fl.ph) * 9;
          g.beginPath(); g.arc(fx, fy, fl.r, 0, 7); g.fill();
        }

        // header
        txt(g, "Stone " + Math.min(thrown + (phase === "aim" ? 1 : 0), STONES) + " / " + STONES, 24, 30, 18, dark ? "#dbeafe" : "#1e3a8a", "left");
        var inHouseNow = 0;
        for (var hi = 0; hi < stones.length; hi++) {
          if (dist(stones[hi].x, stones[hi].y, HX, HY) <= 98) inHouseNow++;
        }
        txt(g, "In the house: " + inHouseNow, W - 24, 30, 18, dark ? "#dbeafe" : "#1e3a8a", "right");
        // stone pips
        for (var pip = 0; pip < STONES; pip++) {
          var px2 = 30 + pip * 28;
          g.fillStyle = pip < stones.length ? handleCol(pip) : "rgba(100,116,139,.35)";
          g.beginPath(); g.arc(px2, 56, 8, 0, 7); g.fill();
          g.fillStyle = "rgba(248,250,252,.85)";
          g.beginPath(); g.arc(px2, 56, 3, 0, 7); g.fill();
          if (pip === thrown && phase === "aim" && !done) {
            g.strokeStyle = "#1e3a8a"; g.lineWidth = 2;
            g.beginPath(); g.arc(px2, 56, 11.5, 0, 7); g.stroke();
          }
        }
        if (flashT > 0 && flash) txt(g, flash, W / 2, 56, 21, flashGood ? "#15803d" : "#dc2626");

        // power meter + prompt
        var gx = 210, gw = 300, gy = 408;
        g.fillStyle = dark ? "rgba(15,23,42,.8)" : "rgba(219,234,254,.9)";
        rr(g, gx - 12, gy - 30, gw + 24, 46, 12); g.fill();
        g.fillStyle = "#cbd5e1"; rr(g, gx, gy - 8, gw, 14, 7); g.fill();
        // sweet-spot hint band (roughly house weight)
        g.fillStyle = "rgba(74,222,128,.65)";
        g.fillRect(gx + gw * 0.5, gy - 8, gw * 0.16, 14);
        if (power > 0) {
          g.fillStyle = power > 0.86 ? "#ef4444" : "#2563eb";
          rr(g, gx, gy - 8, Math.max(12, gw * power), 14, 7); g.fill();
        }
        txt(g, "GENTLE", gx + 32, gy + 13, 11, "#64748b");
        txt(g, "HOUSE WEIGHT", gx + gw / 2, gy + 13, 11, "#15803d");
        txt(g, "THROUGH!", gx + gw - 36, gy + 13, 11, "#dc2626");
        txt(g, done ? "All stones settled!" :
          phase === "slide" ? "SWEEP! SWEEP! SWEEP!" :
          dragging ? "LET GO TO SLIDE!" : "DRAG BACK AND LET GO",
          W / 2, gy - 42, 15, dark ? "#dbeafe" : "#1e3a8a");
      }
    };
  }
});
