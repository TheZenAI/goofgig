// GoofGig #656 — First Sunrise Photo
// New Year's morning on a snowy hilltop. The sun is climbing, your
// camera has a mind of its own (springy, laggy, easily bullied by the
// wind), and the shutter fires by itself five times. Move to keep the
// rising sun inside the golden circle when each photo snaps.
registerGame({
  n: 656,
  title: "First Sunrise Photo",
  desc: "New Year's morning, one snowy hilltop, and a sun that will not sit still. Move to keep the rising sun centred in your viewfinder — the shutter fires five times, wind permitting.",
  hint: "<b>Move</b> (or drag) to pan the viewfinder and keep the <b>sun inside the golden circle</b>. The camera lags and sways, <b>wind gusts</b> shove it sideways, and the shutter fires on its own <b>five times</b> — be centred when it clicks!",
  grades: [
    ["Dawn Whisperer", "Five postcards. The sun practically posed for you."],
    ["Golden Hour Pro", "Crisp, centred, and only slightly frostbitten."],
    ["Hilltop Snapper", "A fine first sunrise — a couple of frames wandered off."],
    ["Wobbly Tripod", "The sun is in most of them. Somewhere near the edge."],
    ["Lens Cap Legend", "Beautiful photos of a hill. The sun declined to appear."],
  ],
  thumb: function (g) {
    // dawn sky
    g.fillStyle = "#232a5e"; g.fillRect(0, 0, 300, 34);
    g.fillStyle = "#7c4a7a"; g.fillRect(0, 34, 300, 24);
    g.fillStyle = "#e8836b"; g.fillRect(0, 58, 300, 18);
    g.fillStyle = "#f7c873"; g.fillRect(0, 76, 300, 16);
    // sun + glow
    g.fillStyle = "rgba(255,214,140,.35)";
    g.beginPath(); g.arc(196, 62, 30, 0, 7); g.fill();
    g.fillStyle = "#ffe9a8";
    g.beginPath(); g.arc(196, 62, 17, 0, 7); g.fill();
    g.fillStyle = "#fff7dd";
    g.beginPath(); g.arc(196, 62, 11, 0, 7); g.fill();
    // snowy hills
    g.fillStyle = "#dbe7f5";
    g.beginPath(); g.moveTo(0, 92); g.lineTo(0, 74);
    g.quadraticCurveTo(80, 58, 160, 74);
    g.quadraticCurveTo(240, 86, 300, 72);
    g.lineTo(300, 92); g.closePath(); g.fill();
    // pines
    g.fillStyle = "#1d2b4a";
    var px = [26, 48, 252, 274];
    for (var i = 0; i < px.length; i++) {
      var x = px[i], y = 80 - (i % 2) * 4;
      g.beginPath();
      g.moveTo(x, y - 26); g.lineTo(x - 8, y - 6); g.lineTo(x + 8, y - 6);
      g.closePath(); g.fill();
      g.fillRect(x - 2, y - 6, 4, 7);
    }
    // viewfinder brackets around the sun
    g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.lineCap = "round";
    var bx = 196, by = 58, bw = 52, bh = 36, L = 14;
    var corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (var c = 0; c < 4; c++) {
      var sx = corners[c][0], sy = corners[c][1];
      g.beginPath();
      g.moveTo(bx + sx * bw, by + sy * bh - sy * L);
      g.lineTo(bx + sx * bw, by + sy * bh);
      g.lineTo(bx + sx * bw - sx * L, by + sy * bh);
      g.stroke();
    }
    g.strokeStyle = "#f2b93c"; g.lineWidth = 2;
    g.beginPath(); g.arc(bx, by, 24, 0, 7); g.stroke();
    txt(g, "FIRST", 62, 24, 16, "#fde68a");
    txt(g, "SUNRISE", 62, 44, 16, "#fde68a");
  },
  create: function (api) {
    var SHOTS = [4, 8, 12, 16, 20];   // shutter times (seconds)
    var LIMIT = 26;
    var FW = 320, FH = 224;           // viewfinder size
    var startAt = null, lastNow = 0, done = false, finished = false;
    var target = { x: 300, y: 300 };
    var cam = { x: 300, y: 300, vx: 0, vy: 0 };
    var photos = [];                  // {pts, rx, ry}
    var flash = 0, celebrate = 0;
    var trackT = 0, inT = 0, travel = 0;
    var floaters = [], snow = [];
    var gustWarned = -1;
    // wind gusts: [start, end, sideways shove]
    var GUSTS = [[5.6, 7.1, 300], [10.4, 12.0, -360], [14.8, 16.4, 420], [18.2, 19.6, -300]];
    for (var i = 0; i < 70; i++) {
      snow.push({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 1.8, ph: Math.random() * 6.28 });
    }
    var stars = [];
    for (var s = 0; s < 60; s++) {
      stars.push({ x: Math.random() * W, y: Math.random() * 150, r: 0.7 + Math.random() * 1.3, tw: Math.random() * 6.28 });
    }

    function sunAt(t) {
      var k = clamp(t / 20, 0, 1);
      return {
        x: 170 + k * 380 + Math.sin(t * 0.85) * 30,
        y: 322 - k * 196 + Math.sin(t * 1.3 + 1.2) * 12,
      };
    }
    function gustAt(t) {
      for (var i = 0; i < GUSTS.length; i++) {
        if (t >= GUSTS[i][0] && t <= GUSTS[i][1]) return { idx: i, ax: GUSTS[i][2] };
      }
      return null;
    }
    function floater(x, y, str, col) { floaters.push({ x: x, y: y, s: str, col: col, life: 1.25 }); }

    function snap(t) {
      var sun = sunAt(t);
      var d = dist(cam.x, cam.y, sun.x, sun.y);
      var pts = Math.round(clamp(100 - d * 1.12, 0, 100));
      photos.push({ pts: pts, rx: (sun.x - cam.x) / FW, ry: (sun.y - cam.y) / FH });
      flash = 1;
      blip(1400, 0.05, "square", 0.05);
      blip(700, 0.07, "square", 0.04, 0.06);
      if (pts >= 88) { sndGood(); floater(cam.x, cam.y - FH / 2 - 18, "CLICK! Postcard shot — " + pts, "#5eead4"); }
      else if (pts >= 65) { blip(880, 0.18, "sine", 0.05); floater(cam.x, cam.y - FH / 2 - 18, "CLICK! Nicely framed — " + pts, "#a7f3d0"); }
      else if (pts >= 40) { floater(cam.x, cam.y - FH / 2 - 18, "CLICK! Sun's drifting off — " + pts, "#fde68a"); }
      else { sndBad(); floater(cam.x, cam.y - FH / 2 - 18, "CLICK! Where did the sun go? — " + pts, "#fca5a5"); }
      if (photos.length >= SHOTS.length) celebrate = 1.5;
    }

    function finish() {
      if (finished) return;
      finished = true; done = true;
      while (photos.length < SHOTS.length) photos.push({ pts: 0, rx: 0.6, ry: -0.6 });
      var sum = 0, best = 0;
      for (var i = 0; i < photos.length; i++) { sum += photos[i].pts; if (photos[i].pts > best) best = photos[i].pts; }
      var avg = sum / SHOTS.length;
      var track = trackT > 0 ? Math.round(inT / trackT * 100) : 0;
      var steady = clamp(Math.round(100 - travel / 260), 0, 100);
      var score = clamp(Math.round(avg * 0.8 + track * 0.2), 0, 100);
      api.finish({
        score: score,
        rows: [
          { label: "Photo framing", value: clamp(Math.round(avg), 0, 100), text: Math.round(avg) + " / 100 over five shots", good: avg >= 70 },
          { label: "Sun kept in the circle", value: track, text: track + "% of the climb", good: track >= 65 },
          { label: "Best shot", value: best, text: best >= 88 ? "a genuine postcard" : best + " / 100", good: best >= 80 },
          { label: "Steady hands", value: steady, text: steady >= 70 ? "smooth panning, minimal wobble" : "the tripod has seen things", good: steady >= 60 },
        ],
      });
    }

    function setTarget(p) {
      target.x = clamp(p.x, FW / 2 - 40, W - FW / 2 + 40);
      target.y = clamp(p.y, FH / 2 - 30, H - FH / 2 + 30);
    }

    function drawPine(g, x, y, hgt, sway) {
      g.fillStyle = "#16233f";
      g.fillRect(x - 3, y - hgt * 0.18, 6, hgt * 0.18);
      for (var tier = 0; tier < 3; tier++) {
        var wdt = hgt * (0.42 - tier * 0.1);
        var ty = y - hgt * (0.12 + tier * 0.27);
        var tipX = x + sway * (tier + 1) * 0.4;
        g.beginPath();
        g.moveTo(tipX, ty - hgt * 0.34);
        g.lineTo(x - wdt / 2, ty);
        g.lineTo(x + wdt / 2, ty);
        g.closePath(); g.fill();
      }
      g.fillStyle = "rgba(255,255,255,.55)";
      g.beginPath(); g.arc(x + sway * 1.2, y - hgt * 0.98, 3.5, 0, 7); g.fill();
    }

    return {
      status: function () {
        if (finished) return "Five photos taken — happy New Year!";
        return "Photo " + Math.min(photos.length + 1, SHOTS.length) + " of " + SHOTS.length + " · keep the sun in the golden circle";
      },
      down: function (p, now) {
        if (startAt === null) startAt = now;
        lastNow = now;
        setTarget(p);
      },
      move: function (p, now) {
        if (startAt === null) startAt = now;
        lastNow = now;
        setTarget(p);
      },
      up: function (p, now) { lastNow = now; },
      draw: function (g, dt, now) {
        if (startAt === null) startAt = now;
        lastNow = now;
        dt = clamp(dt, 0, 0.05);
        var t = now - startAt;
        var sun = sunAt(Math.min(t, 20));
        var gust = done ? null : gustAt(t);

        if (!done) {
          // springy, laggy camera + wind shove
          var ax = (target.x - cam.x) * 34 - cam.vx * 6.4 + (gust ? gust.ax : 0);
          var ay = (target.y - cam.y) * 34 - cam.vy * 6.4;
          cam.vx += ax * dt; cam.vy += ay * dt;
          cam.x += cam.vx * dt; cam.y += cam.vy * dt;
          cam.x = clamp(cam.x, 60, W - 60);
          cam.y = clamp(cam.y, 56, H - 56);
          travel += Math.sqrt(cam.vx * cam.vx + cam.vy * cam.vy) * dt;
          if (t <= 20) {
            trackT += dt;
            if (dist(cam.x, cam.y, sun.x, sun.y) <= 52) inT += dt;
          }
          if (gust && gustWarned !== gust.idx) {
            gustWarned = gust.idx;
            floater(W / 2, 80, gust.ax > 0 ? "Wind gust — pushing right!" : "Wind gust — pushing left!", "#bae6fd");
            blip(320, 0.35, "triangle", 0.04);
          }
          if (photos.length < SHOTS.length && t >= SHOTS[photos.length]) snap(t);
          if (celebrate > 0) {
            celebrate -= dt;
            if (celebrate <= 0) finish();
          } else if (t >= LIMIT) {
            finish();
          }
        }
        if (flash > 0) flash = Math.max(0, flash - dt * 3.2);

        // ---- dawn sky (brightens as the sun climbs) ----
        var dawn = clamp(t / 20, 0, 1);
        g.fillStyle = dawn < 0.5 ? "#1d2456" : "#2b3568"; g.fillRect(0, 0, W, 120);
        g.fillStyle = "#5b3a6e"; g.fillRect(0, 120, W, 80);
        g.fillStyle = "#b85c68"; g.fillRect(0, 200, W, 70);
        g.fillStyle = "#e8836b"; g.fillRect(0, 270, W, 60);
        g.fillStyle = "#f7c873"; g.fillRect(0, 330, W, 50);
        // fading stars
        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          g.globalAlpha = (1 - dawn) * (0.4 + 0.6 * Math.abs(Math.sin(now * 1.7 + st.tw)));
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(st.x, st.y, st.r, 0, 7); g.fill();
        }
        g.globalAlpha = 1;
        // sun + glow
        g.fillStyle = "rgba(255,205,120,.22)";
        g.beginPath(); g.arc(sun.x, sun.y, 78, 0, 7); g.fill();
        g.fillStyle = "rgba(255,220,150,.35)";
        g.beginPath(); g.arc(sun.x, sun.y, 52, 0, 7); g.fill();
        g.fillStyle = "#ffe9a8";
        g.beginPath(); g.arc(sun.x, sun.y, 34, 0, 7); g.fill();
        g.fillStyle = "#fff7dd";
        g.beginPath(); g.arc(sun.x, sun.y, 24, 0, 7); g.fill();
        // drifting dawn clouds
        g.fillStyle = "rgba(255,196,178,.38)";
        for (var ci = 0; ci < 4; ci++) {
          var cx = ((ci * 230 + t * (9 + ci * 4)) % 860) - 70;
          var cy = 84 + ci * 46;
          g.beginPath(); g.ellipse(cx, cy, 58, 12, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(cx - 26, cy - 7, 30, 13, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(cx + 8, cy - 12, 34, 16, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(cx + 38, cy - 6, 26, 11, 0, 0, 7); g.fill();
        }
        // distant mountains
        g.fillStyle = "#3a4470";
        g.beginPath();
        g.moveTo(0, 330); g.lineTo(120, 246); g.lineTo(230, 316);
        g.lineTo(360, 232); g.lineTo(490, 320); g.lineTo(610, 252);
        g.lineTo(720, 326); g.lineTo(720, 380); g.lineTo(0, 380);
        g.closePath(); g.fill();
        g.fillStyle = "rgba(255,255,255,.75)";
        var peaks = [[120, 246], [360, 232], [610, 252]];
        for (var pi = 0; pi < peaks.length; pi++) {
          g.beginPath();
          g.moveTo(peaks[pi][0] - 17, peaks[pi][1] + 22);
          g.lineTo(peaks[pi][0], peaks[pi][1]);
          g.lineTo(peaks[pi][0] + 17, peaks[pi][1] + 22);
          g.lineTo(peaks[pi][0] + 6, peaks[pi][1] + 15);
          g.lineTo(peaks[pi][0], peaks[pi][1] + 21);
          g.lineTo(peaks[pi][0] - 7, peaks[pi][1] + 14);
          g.closePath(); g.fill();
        }
        // snowy foreground hill
        g.fillStyle = "#e6eef8";
        g.beginPath();
        g.moveTo(0, H); g.lineTo(0, 372);
        g.quadraticCurveTo(200, 336, 420, 364);
        g.quadraticCurveTo(600, 386, 720, 362);
        g.lineTo(720, H); g.closePath(); g.fill();
        g.fillStyle = "rgba(247,200,115,.35)";
        g.beginPath(); g.ellipse(sun.x, 398, 90, 12, 0, 0, 7); g.fill();
        // pines swaying in the wind
        var sway = gust ? (gust.ax > 0 ? 7 : -7) : Math.sin(now * 1.3) * 1.6;
        drawPine(g, 44, 404, 96, sway);
        drawPine(g, 92, 416, 70, sway);
        drawPine(g, 664, 408, 104, sway);
        drawPine(g, 616, 420, 66, sway);
        // birds crossing the dawn
        g.strokeStyle = "#232a4a"; g.lineWidth = 2.6; g.lineCap = "round";
        for (var bi = 0; bi < 3; bi++) {
          var bx = -50 + ((t * 46 + bi * 120) % 840);
          var by = 120 + bi * 26 + Math.sin(t * 2 + bi * 2) * 7;
          var flap = Math.sin(now * 9 + bi * 1.8) * 6;
          g.beginPath();
          g.moveTo(bx - 11, by - flap);
          g.quadraticCurveTo(bx - 4, by + 3, bx, by);
          g.quadraticCurveTo(bx + 4, by + 3, bx + 11, by - flap);
          g.stroke();
        }
        // falling snow (slants in a gust)
        g.fillStyle = "rgba(255,255,255,.85)";
        for (var si = 0; si < snow.length; si++) {
          var fl = snow[si];
          fl.y += dt * 26;
          fl.x += dt * (Math.sin(now * 1.8 + fl.ph) * 12 + (gust ? gust.ax * 0.55 : 0));
          if (fl.y > H + 4) { fl.y = -4; fl.x = Math.random() * W; }
          if (fl.x > W + 4) fl.x = -4;
          if (fl.x < -4) fl.x = W + 4;
          g.beginPath(); g.arc(fl.x, fl.y, fl.r, 0, 7); g.fill();
        }

        // ---- viewfinder ----
        var fx = cam.x - FW / 2, fy = cam.y - FH / 2;
        // darken everything outside the frame
        g.fillStyle = "rgba(6,9,24,.42)";
        g.fillRect(0, 0, W, Math.max(0, fy));
        g.fillRect(0, fy + FH, W, Math.max(0, H - fy - FH));
        g.fillRect(0, fy, Math.max(0, fx), FH);
        g.fillRect(fx + FW, fy, Math.max(0, W - fx - FW), FH);
        // rule-of-thirds grid
        g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1;
        for (var gi = 1; gi < 3; gi++) {
          g.beginPath(); g.moveTo(fx + FW * gi / 3, fy); g.lineTo(fx + FW * gi / 3, fy + FH); g.stroke();
          g.beginPath(); g.moveTo(fx, fy + FH * gi / 3); g.lineTo(fx + FW, fy + FH * gi / 3); g.stroke();
        }
        // golden centre circle (greens when the sun is inside)
        var dSun = dist(cam.x, cam.y, sun.x, sun.y);
        var centred = dSun <= 52;
        g.strokeStyle = centred ? "#5eead4" : "#f2b93c";
        g.lineWidth = 3;
        g.setLineDash([8, 6]);
        g.beginPath(); g.arc(cam.x, cam.y, 52, 0, 7); g.stroke();
        g.setLineDash([]);
        g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cam.x - 12, cam.y); g.lineTo(cam.x + 12, cam.y); g.stroke();
        g.beginPath(); g.moveTo(cam.x, cam.y - 12); g.lineTo(cam.x, cam.y + 12); g.stroke();
        // corner brackets
        g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.lineCap = "round";
        var L = 34;
        var cs = [[fx, fy, 1, 1], [fx + FW, fy, -1, 1], [fx, fy + FH, 1, -1], [fx + FW, fy + FH, -1, -1]];
        for (var c = 0; c < 4; c++) {
          g.beginPath();
          g.moveTo(cs[c][0] + cs[c][2] * L, cs[c][1]);
          g.lineTo(cs[c][0], cs[c][1]);
          g.lineTo(cs[c][0], cs[c][1] + cs[c][3] * L);
          g.stroke();
        }
        // shutter countdown ring on the next shot
        if (!done && photos.length < SHOTS.length) {
          var remain = SHOTS[photos.length] - t;
          if (remain <= 1.05) {
            txt(g, "● REC  shutter in " + Math.max(remain, 0).toFixed(1) + "s", cam.x, fy + 20, 15, remain <= 0.35 ? "#fca5a5" : "#fde68a");
            if (remain <= 0.35 && Math.floor(now * 6) % 2 === 0) {
              g.strokeStyle = "rgba(252,165,165,.9)"; g.lineWidth = 3;
              rr(g, fx + 3, fy + 3, FW - 6, FH - 6, 10); g.stroke();
            }
          }
        }

        // ---- HUD ----
        for (var p = 0; p < SHOTS.length; p++) {
          g.beginPath(); g.arc(38 + p * 32, 30, 12, 0, 7);
          g.fillStyle = p < photos.length ? (photos[p].pts >= 65 ? "#f2b93c" : "#64748b") : "rgba(226,232,240,.25)";
          g.fill();
          txt(g, p < photos.length ? String(photos[p].pts) : "·", 38 + p * 32, 31, 11, p < photos.length ? "#1e293b" : "#e2e8f0");
        }
        var mins = 4 + Math.floor(clamp(t, 0, 20));
        txt(g, "JAN 1 · 07:" + (mins < 10 ? "0" : "") + mins, 636, 30, 17, "#fde68a");
        var left = clamp(20 - t, 0, 20);
        g.fillStyle = "rgba(226,232,240,.2)"; rr(g, 230, 22, 260, 10, 5); g.fill();
        g.fillStyle = "#f2b93c";
        if (left > 0) { rr(g, 230, 22, 260 * (1 - left / 20), 10, 5); g.fill(); }
        txt(g, "sunrise climb", 360, 48, 13, "#e0e7ff");

        // captured thumbnails, bottom-right
        for (var ti = 0; ti < SHOTS.length; ti++) {
          var tx = W - 18 - (SHOTS.length - ti) * 62, ty = H - 52;
          g.fillStyle = ti < photos.length ? "#2b3568" : "rgba(10,14,36,.55)";
          rr(g, tx, ty, 54, 40, 5); g.fill();
          g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 1.6;
          rr(g, tx, ty, 54, 40, 5); g.stroke();
          if (ti < photos.length) {
            var ph = photos[ti];
            g.fillStyle = "#e8836b"; g.fillRect(tx + 3, ty + 20, 48, 8);
            g.fillStyle = "#e6eef8"; g.fillRect(tx + 3, ty + 28, 48, 9);
            g.fillStyle = "#ffe9a8";
            g.beginPath();
            g.arc(clamp(tx + 27 + ph.rx * 54, tx + 6, tx + 48), clamp(ty + 20 + ph.ry * 40, ty + 6, ty + 34), 6, 0, 7);
            g.fill();
          } else {
            txt(g, String(ti + 1), tx + 27, ty + 21, 14, "rgba(226,232,240,.6)");
          }
        }

        if (flash > 0) {
          g.fillStyle = "rgba(255,255,255," + (flash * 0.75) + ")";
          g.fillRect(0, 0, W, H);
        }
        for (var fi = floaters.length - 1; fi >= 0; fi--) {
          var fo = floaters[fi];
          fo.life -= dt; fo.y -= dt * 24;
          if (fo.life <= 0) { floaters.splice(fi, 1); continue; }
          g.globalAlpha = clamp(fo.life, 0, 1);
          txt(g, fo.s, clamp(fo.x, 150, W - 150), clamp(fo.y, 78, H - 70), 19, fo.col);
          g.globalAlpha = 1;
        }
        if (celebrate > 0) txt(g, "HAPPY NEW YEAR!", W / 2, 92, 32, "#fde68a");
        else if (done) txt(g, "First sunrise captured — see your score below!", W / 2, 92, 18, "#fde68a");
        else if (photos.length === 0 && t < 3.4) {
          txt(g, "Move to keep the sun in the golden circle!", W / 2, H - 24, 16, "#ffffff");
        }
      },
    };
  },
});
