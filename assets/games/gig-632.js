// GoofGig #632 — Pick the Ripe Strawberries
// A tiny everyday gig: Strawberries ripen on the garden plants. Pick the red ones fast, leave the green ones alone.
registerGame({
  n: 632,
  title: "Pick the Ripe Strawberries",
  desc: "Strawberries ripen on the garden plants. Tap the red ones to pick them — a green one is not ready yet, and your basket knows the difference.",
  hint: "Tap a <b>red strawberry</b> the moment it ripens. <b>Green</b> ones stay on the plant — picking one costs you points.",
  grades: [
    ["Berry Master", "Every ripe berry picked at its peak. The garden applauds."],
    ["Jam Maker", "A nearly full basket — just one or two berries got away."],
    ["Weekend Picker", "Most berries made it home. A few green ones snuck in."],
    ["Garden Tourist", "You picked a lot of leaves and a little fruit."],
    ["Berry Blind", "The strawberries ripened, waited, and withered untouched."]
  ],
  thumb: function (g) {
    g.fillStyle = "#dcfce7"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#86efac"; g.fillRect(0, 0, 300, 30);
    g.fillStyle = "#92400e"; g.fillRect(0, 62, 300, 30);
    // plants
    g.fillStyle = "#16a34a";
    for (var i = 0; i < 4; i++) {
      var px = 40 + i * 66;
      g.beginPath(); g.arc(px - 10, 58, 12, 0, 7); g.fill();
      g.beginPath(); g.arc(px + 10, 58, 12, 0, 7); g.fill();
      g.beginPath(); g.arc(px, 48, 12, 0, 7); g.fill();
    }
    // ripe berries
    var cols = ["#dc2626", "#ef4444", "#b91c1c"];
    for (var j = 0; j < 4; j++) {
      var bx = 40 + j * 66;
      g.fillStyle = cols[j];
      g.beginPath(); g.arc(bx, 66, 9, 0, 7); g.fill();
      g.fillStyle = "#fca5a5";
      g.fillRect(bx - 3, 62, 2, 2); g.fillRect(bx + 2, 68, 2, 2);
    }
    // one green berry
    g.fillStyle = "#84cc16"; g.beginPath(); g.arc(252, 66, 8, 0, 7); g.fill();
    // basket
    g.fillStyle = "#b45309"; rr(g, 128, 74, 44, 16, 3); g.fill();
    g.fillStyle = "#dc2626"; g.beginPath(); g.arc(140, 72, 6, 0, 7); g.fill();
    g.beginPath(); g.arc(158, 72, 6, 0, 7); g.fill();
    txt(g, "PICK THE RED ONES", 150, 12, 10, "#166534");
  },
  create: function (api) {
    var LIMIT = 22, RIPE_TOTAL = 14, GREEN_TOTAL = 5;
    var t0 = -1, done = false;
    var berries = [], spawnedRipe = 0, spawnedGreen = 0, nextSpawn = 0.6;
    var picked = 0, perfect = 0, greenOops = 0, wild = 0, points = 0;
    var flash = 0, flashTxt = "", flashCol = "#16a34a";
    var mx = -1, my = -1, basket = 0;
    // six plant spots, two rows of three
    var SPOTS = [
      { x: 120, y: 150 }, { x: 360, y: 140 }, { x: 600, y: 150 },
      { x: 180, y: 300 }, { x: 420, y: 310 }, { x: 620, y: 300 }
    ];
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function fin() {
      if (done) return; done = true;
      var maxPts = RIPE_TOTAL * 100;
      var score = clamp(Math.round(points / maxPts * 100), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Ripe berries picked", value: picked / RIPE_TOTAL * 100, text: picked + " / " + RIPE_TOTAL, good: picked >= 11 },
        { label: "Perfect fast picks", value: perfect / RIPE_TOTAL * 100, text: perfect + " perfect", good: perfect >= 6 },
        { label: "Green ones left alone", value: clamp((GREEN_TOTAL - greenOops) / GREEN_TOTAL * 100, 0, 100), text: greenOops + " picked too early", good: greenOops === 0 },
        { label: "Wild taps", value: clamp((6 - wild) / 6 * 100, 0, 100), text: wild + " missed the plants", good: wild === 0 }
      ] });
    }
    function freeSpot() {
      var free = [];
      for (var i = 0; i < SPOTS.length; i++) {
        var busy = false;
        for (var j = 0; j < berries.length; j++) {
          if (berries[j].spot === i && berries[j].state === "live") { busy = true; break; }
        }
        if (!busy) free.push(i);
      }
      if (free.length === 0) return -1;
      return free[Math.floor(Math.random() * free.length)];
    }
    function spawn(ripe) {
      var s = freeSpot();
      if (s < 0) return;
      berries.push({
        spot: s, x: SPOTS[s].x, y: SPOTS[s].y,
        ripe: ripe, life: ripe ? 1.5 : 1.7, age: 0, state: "live",
        wob: Math.random() * 6.28
      });
      if (ripe) spawnedRipe++; else spawnedGreen++;
    }
    function tap(p) {
      if (done) return;
      audio();
      var best = null, bestD = 1e9;
      for (var i = 0; i < berries.length; i++) {
        var b = berries[i];
        if (b.state !== "live") continue;
        var d = dist(p.x, p.y, b.x, b.y);
        if (d < bestD) { bestD = d; best = b; }
      }
      if (!best || bestD > 40) {
        wild++; flash = 0.5; flashTxt = "Just leaves!"; flashCol = "#64748b";
        return;
      }
      if (best.ripe) {
        best.state = "picked";
        var frac = clamp(1 - best.age / best.life, 0, 1);
        var pts = Math.round(60 + 40 * frac);
        points += pts; picked++; basket++;
        if (pts >= 95) { perfect++; flashTxt = "PERFECT PICK!"; }
        else if (pts >= 80) flashTxt = "Sweet one!";
        else flashTxt = "Got it!";
        flash = 0.5; flashCol = "#16a34a"; sndGood();
      } else {
        best.state = "picked";
        points -= 15; greenOops++;
        flash = 0.6; flashTxt = "Too green! -15"; flashCol = "#dc2626"; sndBad();
      }
    }
    return {
      status: function () {
        if (done) return "Basket full — see your score below!";
        return "Picked " + picked + " / " + RIPE_TOTAL + " · " + greenOops + " green oops";
      },
      down: function (p, now) { el(now); mx = p.x; my = p.y; tap(p); },
      move: function (p, now) { mx = p.x; my = p.y; },
      up: function (p, now) { mx = p.x; my = p.y; },
      draw: function (g, dt, now) {
        var t = el(now);
        var dark = isDark();
        if (flash > 0) flash -= dt;
        // spawn schedule: a berry every ~1.1s, greens mixed in
        while ((spawnedRipe < RIPE_TOTAL || spawnedGreen < GREEN_TOTAL) && t >= nextSpawn) {
          var wantGreen = spawnedGreen < GREEN_TOTAL && spawnedRipe > 2 &&
            (spawnedRipe % 3 === 0 || spawnedRipe >= RIPE_TOTAL);
          if (wantGreen) spawn(false); else if (spawnedRipe < RIPE_TOTAL) spawn(true);
          else spawn(false);
          nextSpawn += 1.05 + Math.random() * 0.35;
        }
        // age berries
        for (var i = 0; i < berries.length; i++) {
          var b = berries[i];
          if (b.state === "live") {
            b.age += dt;
            if (b.age >= b.life) b.state = "gone";
          }
        }
        var resolved = 0;
        for (var k = 0; k < berries.length; k++) if (berries[k].state !== "live") resolved++;
        // sky + soil
        g.fillStyle = dark ? "#0f2a1d" : "#dcfce7"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#fbbf24" : "#fde68a";
        g.beginPath(); g.arc(640, 56, 30, 0, 7); g.fill();
        g.fillStyle = dark ? "#14532d" : "#bbf7d0";
        g.beginPath(); g.arc(90, 70, 34, 0, 7); g.fill();
        g.beginPath(); g.arc(120, 78, 26, 0, 7); g.fill();
        g.beginPath(); g.arc(60, 78, 24, 0, 7); g.fill();
        g.fillStyle = dark ? "#3f2d20" : "#92400e"; g.fillRect(0, 380, W, 60);
        g.fillStyle = dark ? "#57402c" : "#b45309";
        for (var r = 0; r < 10; r++) { g.beginPath(); g.arc(36 + r * 72, 408, 5, 0, 7); g.fill(); }
        // plants
        for (var s = 0; s < SPOTS.length; s++) {
          var sp = SPOTS[s];
          g.fillStyle = dark ? "#15803d" : "#16a34a";
          g.beginPath(); g.arc(sp.x - 26, sp.y + 16, 20, 0, 7); g.fill();
          g.beginPath(); g.arc(sp.x + 26, sp.y + 16, 20, 0, 7); g.fill();
          g.beginPath(); g.arc(sp.x, sp.y + 4, 22, 0, 7); g.fill();
          g.fillStyle = dark ? "#166534" : "#15803d";
          g.beginPath(); g.arc(sp.x - 12, sp.y + 22, 12, 0, 7); g.fill();
          g.beginPath(); g.arc(sp.x + 12, sp.y + 22, 12, 0, 7); g.fill();
        }
        // berries
        for (var j = 0; j < berries.length; j++) {
          var q = berries[j];
          if (q.state === "gone") continue;
          var grow = q.state === "picked" ? 1 : clamp(q.age / 0.25, 0.25, 1);
          var wig = Math.sin(t * 3 + q.wob) * 2;
          var bx = q.x + wig, by = q.y - 6;
          var rad = 17 * grow;
          if (q.state === "picked") {
            g.strokeStyle = q.ripe ? "#16a34a" : "#dc2626"; g.lineWidth = 3;
            g.beginPath(); g.arc(bx, by, rad + 5, 0, 7); g.stroke();
            continue;
          }
          g.fillStyle = q.ripe ? "#dc2626" : "#84cc16";
          g.beginPath(); g.arc(bx, by, rad, 0, 7); g.fill();
          g.fillStyle = q.ripe ? "#ef4444" : "#a3e635";
          g.beginPath(); g.arc(bx - 5, by - 5, rad * 0.45, 0, 7); g.fill();
          g.fillStyle = "#fde68a";
          g.fillRect(bx - 4, by - 1, 2, 2); g.fillRect(bx + 2, by + 3, 2, 2);
          g.fillStyle = "#166534";
          g.fillRect(bx - 2, by - rad - 4, 4, 6);
          // ripeness ring: red berries pulse, green ones show a leaf cap
          if (q.ripe) {
            g.strokeStyle = "rgba(220,38,38," + (0.35 + 0.3 * Math.sin(t * 5 + q.wob)) + ")";
            g.lineWidth = 2;
            g.beginPath(); g.arc(bx, by, rad + 4, 0, 7); g.stroke();
          } else {
            g.fillStyle = "#166534";
            g.beginPath(); g.arc(bx - 5, by - rad - 2, 4, 0, 7); g.fill();
            g.beginPath(); g.arc(bx + 5, by - rad - 2, 4, 0, 7); g.fill();
          }
        }
        // basket with picked berries
        g.fillStyle = "#b45309"; rr(g, 300, 396, 120, 30, 6); g.fill();
        g.fillStyle = "#92400e"; g.fillRect(300, 396, 120, 8);
        for (var n = 0; n < Math.min(basket, 10); n++) {
          g.fillStyle = "#dc2626";
          g.beginPath(); g.arc(312 + n * 11, 394 - (n % 2) * 4, 6, 0, 7); g.fill();
        }
        // HUD
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 80, 28, 18, dark ? "#e2e8f0" : "#14532d");
        txt(g, "Picked " + picked + "/" + RIPE_TOTAL, 360, 28, 18, dark ? "#e2e8f0" : "#14532d");
        txt(g, "Green oops " + greenOops, 620, 28, 18, greenOops > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#14532d"));
        if (flash > 0) txt(g, flashTxt, W / 2, 70, 26, flashCol);
        // pointer basket hint
        if (mx >= 0) {
          g.strokeStyle = "rgba(22,163,74,.7)"; g.lineWidth = 2;
          g.beginPath(); g.arc(mx, my, 26, 0, 7); g.stroke();
          g.beginPath(); g.moveTo(mx - 32, my); g.lineTo(mx - 20, my); g.moveTo(mx + 20, my); g.lineTo(mx + 32, my);
          g.moveTo(mx, my - 32); g.lineTo(mx, my - 20); g.moveTo(mx, my + 20); g.lineTo(mx, my + 32); g.stroke();
        }
        if (!done && spawnedRipe === 0 && t < 1.2) txt(g, "Tap the RED strawberries — leave the green ones!", W / 2, 420, 20, dark ? "#fca5a5" : "#991b1b");
        if (done) txt(g, "Basket full — see your score below!", W / 2, 420, 20, dark ? "#e2e8f0" : "#14532d");
        // end conditions
        if (!done && spawnedRipe >= RIPE_TOTAL && spawnedGreen >= GREEN_TOTAL && resolved >= berries.length && berries.length > 0) fin();
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
