// GoofGig #642 — Paint the Nails
// A tiny everyday gig: five bare nails, five bright colours, one brush.
// Drag to paint each nail glossy before the timer runs out — polish that
// lands on skin counts against your neatness.
registerGame({
  n: 642,
  title: "Paint the Nails",
  desc: "Five bare nails, five bright colours, one wobbly brush. Drag to paint every nail glossy — and keep the polish off the skin.",
  hint: "Press and <b>drag</b> the brush over each nail to paint it. Fill all <b>5 nails</b> in 25 seconds — polish on skin costs neatness points!",
  grades: [
    ["Salon Legend", "Five glossy nails, zero spills. The hand model is jealous."],
    ["Steady Hand Star", "Bright, even, almost entirely on the nails. Lovely work."],
    ["Pretty Polished", "A cheerful manicure with a few freckles of colour."],
    ["Outside the Lines", "The nails got some. The fingers got the rest."],
    ["Finger Painting, Literally", "Modern art, but the nails are still mostly bare."],
  ],
  thumb: function (g) {
    g.fillStyle = "#fbcfe8"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "rgba(255,255,255,.45)";
    for (var d = 0; d < 8; d++) { g.beginPath(); g.arc(18 + d * 38, d % 2 ? 12 : 80, 5, 0, 7); g.fill(); }
    var cols = ["#ef4444", "#14b8a6", "#f59e0b", "#a78bfa", "#ec4899"];
    var fx = [62, 104, 146, 188, 226], fh = [46, 68, 76, 66, 52];
    for (var i = 0; i < 5; i++) {
      g.fillStyle = "#f2c29b"; rr(g, fx[i] - 17, 92 - fh[i], 34, fh[i] + 8, 16); g.fill();
      g.fillStyle = cols[i]; rr(g, fx[i] - 11, 96 - fh[i], 22, 30, 10); g.fill();
      g.fillStyle = "rgba(255,255,255,.55)"; rr(g, fx[i] - 7, 99 - fh[i], 5, 18, 3); g.fill();
    }
    // brush swooping in from the right
    g.strokeStyle = "#1f2937"; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.moveTo(292, 8); g.lineTo(258, 40); g.stroke();
    g.strokeStyle = "#ec4899"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(258, 40); g.lineTo(248, 52); g.stroke();
    txt(g, "5 NAILS", 30, 24, 11, "#9d174d");
    txt(g, "NO SPILLS!", 26, 68, 9, "#9d174d");
  },
  create: function (api) {
    var TIME = 25;
    var done = false, t = 0;
    var brush = { x: 360, y: 210, down: false, col: 2 };
    var lastPaint = null;
    var sparkles = [];
    var spillSoundAt = -9;

    // thumb, index, middle, ring, pinky
    var fingers = [
      { x: 208, w: 88, top: 212, nw: 58, nh: 66, col: "#ef4444", name: "Thumb" },
      { x: 306, w: 74, top: 122, nw: 50, nh: 76, col: "#14b8a6", name: "Index" },
      { x: 396, w: 78, top: 94,  nw: 54, nh: 84, col: "#f59e0b", name: "Middle" },
      { x: 486, w: 74, top: 114, nw: 50, nh: 76, col: "#a78bfa", name: "Ring" },
      { x: 566, w: 62, top: 162, nw: 42, nh: 62, col: "#ec4899", name: "Pinky" }
    ];
    var i, j;
    for (i = 0; i < fingers.length; i++) {
      var f = fingers[i];
      f.cy = f.top + 14 + f.nh / 2; // nail centre y
      f.pts = []; f.painted = 0; f.cheered = false; f.half = false;
      for (var dy = -f.nh / 2; dy <= f.nh / 2; dy += 6) {
        for (var dx = -f.nw / 2; dx <= f.nw / 2; dx += 6) {
          var e = (dx * dx) / ((f.nw / 2) * (f.nw / 2)) + (dy * dy) / ((f.nh / 2) * (f.nh / 2));
          if (e <= 0.94) f.pts.push({ dx: dx, dy: dy, on: false });
        }
      }
      // skin points around the nail, for spill detection
      f.skin = [];
      for (var sy = f.top + 6; sy <= f.top + 158; sy += 9) {
        for (var sx = -f.w / 2 + 7; sx <= f.w / 2 - 7; sx += 9) {
          var ex = sx / (f.nw / 2 + 8), ey = (sy - f.cy) / (f.nh / 2 + 8);
          if (ex * ex + ey * ey > 1) f.skin.push({ dx: sx, y: sy, on: false, col: i });
        }
      }
    }
    var totalPts = 0, totalSkin = 0;
    for (i = 0; i < fingers.length; i++) { totalPts += fingers[i].pts.length; totalSkin += fingers[i].skin.length; }

    function sway(now) {
      return { x: Math.sin(now * 0.9) * 3, y: Math.cos(now * 0.7) * 2 };
    }
    function coverage() {
      var p = 0;
      for (var k = 0; k < fingers.length; k++) p += fingers[k].painted;
      return totalPts ? p / totalPts * 100 : 0;
    }
    function spillCount() {
      var s = 0;
      for (var k = 0; k < fingers.length; k++)
        for (var m = 0; m < fingers[k].skin.length; m++) if (fingers[k].skin[m].on) s++;
      return s;
    }
    function neatness() {
      return clamp(100 - (totalSkin ? spillCount() / totalSkin * 100 : 0) * 1.7, 0, 100);
    }
    function finishedNails() {
      var c = 0;
      for (var k = 0; k < fingers.length; k++)
        if (fingers[k].painted / fingers[k].pts.length >= 0.9) c++;
      return c;
    }
    function fin() {
      if (done) return; done = true;
      var cov = coverage(), neat = neatness(), fin5 = finishedNails();
      var score = clamp(Math.round(cov * 0.82 + neat * 0.18), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Nail coverage", value: clamp(cov, 0, 100), text: Math.round(cov) + "% painted", good: cov >= 85 },
        { label: "Nails finished", value: fin5 / 5 * 100, text: fin5 + " of 5 nails glossy", good: fin5 >= 4 },
        { label: "Neatness", value: clamp(neat, 0, 100), text: spillCount() === 0 ? "not a drop on skin" : spillCount() + " splodges on skin", good: neat >= 80 },
        { label: "Time", value: clamp(t / TIME * 100, 0, 100), text: t >= TIME - 0.05 ? "used the full 25 seconds" : "done with " + Math.ceil(TIME - t) + "s to spare", good: t < TIME - 0.05 }
      ] });
    }
    function paintAt(px, py, now) {
      var sw = sway(now);
      // brush takes the colour of the nearest nail
      var best = 1e9;
      for (var k = 0; k < fingers.length; k++) {
        var d0 = dist(px, py, fingers[k].x + sw.x, fingers[k].cy + sw.y);
        if (d0 < best) { best = d0; if (d0 < 110) brush.col = k; }
      }
      var newSpill = 0;
      for (k = 0; k < fingers.length; k++) {
        var fg = fingers[k];
        for (j = 0; j < fg.pts.length; j++) {
          var pt = fg.pts[j];
          if (!pt.on && dist(px, py, fg.x + pt.dx + sw.x, fg.cy + pt.dy + sw.y) <= 17) {
            pt.on = true; fg.painted++;
          }
        }
        for (j = 0; j < fg.skin.length; j++) {
          var sp = fg.skin[j];
          if (!sp.on && dist(px, py, fg.x + sp.dx + sw.x, sp.y + sw.y) <= 10) {
            sp.on = true; sp.col = brush.col; newSpill++;
          }
        }
        var frac = fg.painted / fg.pts.length;
        if (!fg.half && frac >= 0.5) { fg.half = true; blip(620, 0.07, "sine", 0.05); }
        if (!fg.cheered && frac >= 0.9) {
          fg.cheered = true; sndGood();
          for (var s2 = 0; s2 < 10; s2++)
            sparkles.push({ x: fg.x + sw.x + (Math.random() - 0.5) * 60, y: fg.cy + sw.y + (Math.random() - 0.5) * 70,
              vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, life: 0.8, col: fg.col });
        }
      }
      if (newSpill >= 3 && now - spillSoundAt > 0.6) { spillSoundAt = now; blip(210, 0.09, "triangle", 0.05); }
      if (coverage() >= 98.5) fin();
    }
    function paintStroke(px, py, now) {
      if (lastPaint) {
        var steps = Math.max(1, Math.floor(dist(lastPaint.x, lastPaint.y, px, py) / 6));
        for (var s3 = 1; s3 <= steps; s3++)
          paintAt(lastPaint.x + (px - lastPaint.x) * s3 / steps, lastPaint.y + (py - lastPaint.y) * s3 / steps, now);
      } else paintAt(px, py, now);
      lastPaint = { x: px, y: py };
    }

    return {
      status: function () {
        if (done) return "Manicure done — see your score below!";
        return "Paint all 5 nails! " + Math.round(coverage()) + "% covered, " +
          Math.max(0, Math.ceil(TIME - t)) + "s left.";
      },
      down: function (p, now) {
        if (done) return;
        brush.x = p.x; brush.y = p.y; brush.down = true; lastPaint = null;
        paintStroke(p.x, p.y, now);
      },
      move: function (p, now) {
        brush.x = p.x; brush.y = p.y;
        if (!done && brush.down) paintStroke(p.x, p.y, now);
      },
      up: function (p, now) { brush.down = false; lastPaint = null; },
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt;
          if (t >= TIME) fin();
        }
        var sw = sway(now);
        var cov = coverage(), neat = neatness();

        // salon table
        g.fillStyle = dark ? "#2a1220" : "#fbcfe8"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.4)";
        for (var bx = 24; bx < W; bx += 56)
          for (var by = 20; by < H; by += 56) {
            g.beginPath(); g.arc(bx + ((by / 56) % 2) * 24, by, 5, 0, 7); g.fill();
          }
        // towel under the hand
        g.fillStyle = dark ? "#3b1d2e" : "#fff1f2";
        rr(g, 138 + sw.x, 84 + sw.y, 500, 340, 36); g.fill();
        g.strokeStyle = dark ? "#5b2a44" : "#f9a8d4"; g.lineWidth = 3;
        rr(g, 150 + sw.x, 96 + sw.y, 476, 316, 30); g.stroke();

        // polish bottles down the left side
        for (i = 0; i < fingers.length; i++) {
          var byy = 104 + i * 64, bc = fingers[i].col;
          var fracB = fingers[i].painted / fingers[i].pts.length;
          g.fillStyle = "rgba(0,0,0,.15)"; rr(g, 34, byy + 34, 52, 8, 4); g.fill();
          g.fillStyle = bc; rr(g, 36, byy + 12, 48, 30, 9); g.fill();
          g.fillStyle = "rgba(255,255,255,.5)"; rr(g, 42, byy + 16, 9, 20, 4); g.fill();
          g.fillStyle = "#1f2937"; rr(g, 50, byy - 8, 20, 22, 4); g.fill();
          if (fracB >= 0.9) {
            g.strokeStyle = "#16a34a"; g.lineWidth = 5; g.lineCap = "round";
            g.beginPath(); g.moveTo(88, byy + 22); g.lineTo(96, byy + 31); g.lineTo(110, byy + 12); g.stroke();
          } else {
            txt(g, Math.round(fracB * 100) + "%", 100, byy + 22, 13, dark ? "#f9a8d4" : "#9d174d", "left");
          }
        }

        // palm
        g.fillStyle = "#f2c29b";
        rr(g, 176 + sw.x, 292 + sw.y, 428, 170, 70); g.fill();
        g.fillStyle = "rgba(190,120,70,.35)";
        g.beginPath(); g.ellipse(392 + sw.x, 372 + sw.y, 130, 44, 0, 0, 7); g.fill();

        // fingers, skin spills, nails
        for (i = 0; i < fingers.length; i++) {
          var fg2 = fingers[i];
          var fx2 = fg2.x + sw.x, ftop = fg2.top + sw.y;
          g.fillStyle = "#f2c29b";
          rr(g, fx2 - fg2.w / 2, ftop, fg2.w, 348 - fg2.top, fg2.w / 2); g.fill();
          g.fillStyle = "rgba(255,235,215,.5)";
          rr(g, fx2 - fg2.w / 2 + 7, ftop + 12, 12, 300 - fg2.top, 6); g.fill();
          // knuckle creases
          g.strokeStyle = "rgba(190,120,70,.45)"; g.lineWidth = 3; g.lineCap = "round";
          for (var kn = 0; kn < 2; kn++) {
            var ky = ftop + 118 + kn * 58;
            if (ky < 400) { g.beginPath(); g.moveTo(fx2 - fg2.w / 4, ky); g.quadraticCurveTo(fx2, ky + 7, fx2 + fg2.w / 4, ky); g.stroke(); }
          }
          // spills on skin
          for (j = 0; j < fg2.skin.length; j++) {
            var sp2 = fg2.skin[j];
            if (sp2.on) {
              g.fillStyle = fingers[sp2.col].col;
              g.beginPath(); g.arc(fx2 + sp2.dx, sp2.y + sw.y, 5, 0, 7); g.fill();
            }
          }
          // nail bed
          var ncy = fg2.cy + sw.y;
          g.fillStyle = "#fde8e0";
          g.beginPath(); g.ellipse(fx2, ncy, fg2.nw / 2, fg2.nh / 2, 0, 0, 7); g.fill();
          // painted polish
          g.fillStyle = fg2.col;
          for (j = 0; j < fg2.pts.length; j++) {
            var pt2 = fg2.pts[j];
            if (pt2.on) { g.beginPath(); g.arc(fx2 + pt2.dx, ncy + pt2.dy, 5.6, 0, 7); g.fill(); }
          }
          // gloss + cuticle
          var frac2 = fg2.painted / fg2.pts.length;
          if (frac2 > 0.25) {
            g.fillStyle = "rgba(255,255,255," + (0.18 + frac2 * 0.3).toFixed(2) + ")";
            g.beginPath(); g.ellipse(fx2 - fg2.nw / 5, ncy - fg2.nh / 6, 5, fg2.nh / 4, 0.25, 0, 7); g.fill();
          }
          g.strokeStyle = "rgba(190,120,70,.6)"; g.lineWidth = 3;
          g.beginPath(); g.ellipse(fx2, ncy, fg2.nw / 2, fg2.nh / 2, 0, 0, 7); g.stroke();
          // per-nail percent pill
          var pillY = ncy + fg2.nh / 2 + 24;
          g.fillStyle = frac2 >= 0.9 ? "#16a34a" : "rgba(31,41,55,.72)";
          rr(g, fx2 - 27, pillY - 12, 54, 24, 12); g.fill();
          txt(g, Math.round(frac2 * 100) + "%", fx2, pillY, 14, "#ffffff");
        }

        // sparkles
        for (i = sparkles.length - 1; i >= 0; i--) {
          var sk = sparkles[i];
          sk.life -= dt; sk.x += sk.vx * dt; sk.y += sk.vy * dt; sk.vy += 60 * dt;
          if (sk.life <= 0) { sparkles.splice(i, 1); continue; }
          g.fillStyle = sk.col;
          g.beginPath(); g.arc(sk.x, sk.y, 3.5, 0, 7); g.fill();
        }

        // brush at the pointer
        if (!done) {
          var bcol = fingers[brush.col].col;
          g.strokeStyle = "#1f2937"; g.lineWidth = 13; g.lineCap = "round";
          g.beginPath(); g.moveTo(brush.x + 44, brush.y - 74); g.lineTo(brush.x + 10, brush.y - 18); g.stroke();
          g.strokeStyle = "#9ca3af"; g.lineWidth = 9;
          g.beginPath(); g.moveTo(brush.x + 12, brush.y - 21); g.lineTo(brush.x + 4, brush.y - 8); g.stroke();
          g.strokeStyle = bcol; g.lineWidth = brush.down ? 11 : 8;
          g.beginPath(); g.moveTo(brush.x + 5, brush.y - 9); g.lineTo(brush.x, brush.y + (brush.down ? 3 : 0)); g.stroke();
          if (brush.down) {
            g.fillStyle = bcol;
            g.beginPath(); g.ellipse(brush.x, brush.y + 2, 15, 7, 0, 0, 7); g.fill();
          }
        }

        // header: title, timer bar, coverage
        txt(g, "PAINT THE NAILS", 24, 28, 20, dark ? "#f9a8d4" : "#9d174d", "left");
        var left = clamp(1 - t / TIME, 0, 1);
        g.fillStyle = dark ? "rgba(255,255,255,.15)" : "rgba(157,23,77,.18)";
        rr(g, 252, 16, 216, 20, 10); g.fill();
        g.fillStyle = left < 0.22 ? "#ef4444" : "#ec4899";
        if (left > 0.01) { rr(g, 252, 16, Math.max(20, 216 * left), 20, 10); g.fill(); }
        txt(g, Math.max(0, Math.ceil(TIME - t)) + "s", 360, 26, 14, "#ffffff");
        txt(g, "Covered " + Math.round(cov) + "%", 696, 28, 18, dark ? "#f9a8d4" : "#9d174d", "right");

        // neatness meter, right side
        txt(g, "NEAT", 676, 96, 13, dark ? "#f9a8d4" : "#9d174d");
        g.fillStyle = dark ? "rgba(255,255,255,.15)" : "rgba(157,23,77,.18)";
        rr(g, 664, 110, 24, 190, 12); g.fill();
        g.fillStyle = neat >= 80 ? "#22c55e" : (neat >= 55 ? "#f59e0b" : "#ef4444");
        var nh2 = 190 * neat / 100;
        if (nh2 > 4) { rr(g, 664, 110 + 190 - nh2, 24, nh2, 12); g.fill(); }
        txt(g, Math.round(neat) + "", 676, 322, 15, dark ? "#f9a8d4" : "#9d174d");

        if (done) txt(g, "Manicure done — see your score below!", W / 2, 424, 17, dark ? "#f9a8d4" : "#9d174d");
        else txt(g, "Drag the brush over each nail — keep the polish off the skin!", W / 2, 424, 16, dark ? "#fbcfe8" : "#831843");
      }
    };
  }
});
