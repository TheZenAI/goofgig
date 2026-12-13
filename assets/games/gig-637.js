// GoofGig #637 — Wind the Yarn Ball
// A tiny everyday gig: The yarn escaped its basket again. Drag in circles around the ball to wind it back up — and lift your hand when the cat paw comes swatting.
registerGame({
  n: 637,
  title: "Wind the Yarn Ball",
  desc: "The yarn escaped its basket again. Drag in circles to wind it back into a ball — and lift your hand when the cat paw comes swatting.",
  hint: "Press and <b>drag in circles</b> around the ball to wind the yarn. Steady circles wind evenly. When the <b>cat paw</b> warns, lift your hand — winding through a swat tangles everything.",
  grades: [
    ["Master Knitter", "A perfect, even ball. The cat is furious. The sweater is saved."],
    ["Basket Whisperer", "Nearly all wound, barely a tangle. Grandma would nod approvingly."],
    ["Cosy Amateur", "A usable ball, if a little lopsided. The cat got one good swat in."],
    ["Yarn Wrangler", "More tangle than ball, honestly. But you tried, and the cat had fun."],
    ["Cat's Best Friend", "You basically gift-wrapped the yarn for the cat. It sends its thanks."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fdf2f8"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#fbcfe8"; g.fillRect(0, 68, 300, 24);
    // basket
    g.fillStyle = "#b45309"; rr(g, 28, 56, 52, 26, 4); g.fill();
    g.fillStyle = "#92400e"; g.fillRect(28, 56, 52, 6);
    g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(44, 54, 10, 0, 7); g.fill();
    g.fillStyle = "#f472b6"; g.beginPath(); g.arc(64, 54, 10, 0, 7); g.fill();
    // strand to the ball
    g.strokeStyle = "#db2777"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(80, 62); g.quadraticCurveTo(120, 30, 150, 44); g.stroke();
    // the ball with wound arcs
    g.fillStyle = "#ec4899"; g.beginPath(); g.arc(182, 48, 30, 0, 7); g.fill();
    g.strokeStyle = "#be185d"; g.lineWidth = 2;
    for (var i = 0; i < 5; i++) {
      g.beginPath(); g.arc(182, 48, 8 + i * 5, i * 0.9, i * 0.9 + 4.2); g.stroke();
    }
    g.strokeStyle = "#f9a8d4";
    g.beginPath(); g.arc(182, 48, 20, 2.4, 5.6); g.stroke();
    // cat paw reaching in
    g.fillStyle = "#f59e0b";
    rr(g, 252, 30, 48, 20, 10); g.fill();
    g.beginPath(); g.arc(254, 40, 13, 0, 7); g.fill();
    g.fillStyle = "#fde68a";
    g.beginPath(); g.arc(246, 34, 4, 0, 7); g.fill();
    g.beginPath(); g.arc(246, 44, 4, 0, 7); g.fill();
    txt(g, "WIND IT ROUND", 150, 12, 10, "#9d174d");
  },
  create: function (api) {
    var LIMIT = 24, TARGET = 12; // seconds, loops to wind
    var CX = 392, CY = 232;      // ball centre
    var t0 = -1, done = false;
    var net = 0;                 // net radians wound
    var down = false, lastAng = 0, haveAng = false;
    var mx = -1, my = -1;
    var tangles = 0, snaps = 0, loopsDone = 0;
    var snapLock = false, swatHit = -1;
    var sumR = 0, sumR2 = 0, samples = 0;
    var recentSpin = 0;          // radians wound in the last moment
    var flash = 0, flashTxt = "", flashCol = "#db2777";
    var SWATS = [5.5, 11.5, 17.5]; // warning start times; swat follows 0.9s later
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function loops() { return net / (Math.PI * 2); }
    function pawState(t) {
      for (var i = 0; i < SWATS.length; i++) {
        var s = SWATS[i];
        if (t >= s && t < s + 0.9) return { phase: "warn", idx: i, k: (t - s) / 0.9 };
        if (t >= s + 0.9 && t < s + 1.7) return { phase: "swat", idx: i, k: (t - s - 0.9) / 0.8 };
      }
      return null;
    }
    function fin() {
      if (done) return; done = true;
      var lp = Math.min(loops(), TARGET);
      var even = 0;
      if (samples > 20) {
        var mean = sumR / samples;
        var sd = Math.sqrt(Math.max(0, sumR2 / samples - mean * mean));
        even = clamp(100 - sd * 2.4, 0, 100);
      }
      var tidy = clamp(100 - tangles * 34 - snaps * 22, 0, 100);
      var score = clamp(Math.round(lp / TARGET * 70 + even * 0.2 + tidy * 0.1), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Loops wound", value: lp / TARGET * 100, text: Math.floor(lp) + " / " + TARGET + " loops", good: lp >= TARGET },
        { label: "Even winding", value: even, text: Math.round(even) + "% even", good: even >= 70 },
        { label: "Cat swats dodged", value: clamp((SWATS.length - tangles) / SWATS.length * 100, 0, 100), text: tangles + " tangles", good: tangles === 0 },
        { label: "Strand snaps", value: clamp(100 - snaps * 34, 0, 100), text: snaps + " snaps", good: snaps === 0 }
      ] });
    }
    function say(s, col) { flashTxt = s; flashCol = col; flash = 0.9; }
    function grab(p, now) {
      if (done) return;
      audio();
      down = true; snapLock = false;
      mx = p.x; my = p.y;
      var d = dist(p.x, p.y, CX, CY);
      haveAng = d > 24;
      if (haveAng) lastAng = Math.atan2(p.y - CY, p.x - CX);
    }
    function dragTo(p, now) {
      mx = p.x; my = p.y;
      if (!down || done) return;
      var t = el(now);
      var d = dist(p.x, p.y, CX, CY);
      // yanked too far: the strand snaps
      if (d > 228 && !snapLock && net > 0.5) {
        snapLock = true; snaps++;
        net = Math.max(0, net - Math.PI);
        say("SNAP! Too far!", "#dc2626"); sndBad();
        haveAng = false;
        return;
      }
      if (d < 24 || d > 215) { haveAng = false; return; }
      var ang = Math.atan2(p.y - CY, p.x - CX);
      if (!haveAng) { lastAng = ang; haveAng = true; return; }
      var delta = ang - lastAng;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      delta = clamp(delta, -0.65, 0.65);
      lastAng = ang;
      if (Math.abs(delta) < 0.004) return;
      // winding through a swat tangles the yarn
      var paw = pawState(t);
      if (paw && paw.phase === "swat" && swatHit !== paw.idx && Math.abs(delta) > 0.02) {
        swatHit = paw.idx; tangles++;
        net = Math.max(0, net - Math.PI * 2);
        say("TANGLED! The cat wins that round.", "#dc2626"); sndBad();
        return;
      }
      net = Math.max(0, net + delta);
      recentSpin += Math.abs(delta);
      sumR += d; sumR2 += d * d; samples++;
      var whole = Math.floor(loops());
      if (whole > loopsDone) {
        loopsDone = whole;
        if (loopsDone >= TARGET) { say("ALL WOUND UP!", "#16a34a"); sndGood(); fin(); }
        else { say("Loop " + loopsDone + " of " + TARGET + "!", "#db2777"); sndGood(); }
      } else if (whole < loopsDone) {
        loopsDone = whole;
      }
    }
    return {
      status: function () {
        if (done) return "Ball wound — see your score below!";
        return "Loops " + Math.floor(Math.min(loops(), TARGET)) + " / " + TARGET + " · " + tangles + " tangles · " + snaps + " snaps";
      },
      down: function (p, now) { el(now); grab(p, now); },
      move: function (p, now) { dragTo(p, now); },
      up: function (p, now) { mx = p.x; my = p.y; down = false; haveAng = false; },
      draw: function (g, dt, now) {
        var t = el(now);
        var dark = isDark();
        if (flash > 0) flash -= dt;
        recentSpin = Math.max(0, recentSpin - dt * 3);
        var lp = Math.min(loops(), TARGET);
        var ballR = 42 + lp * 4.2;
        var paw = pawState(t);
        // cosy room
        g.fillStyle = dark ? "#2a1622" : "#fdf2f8"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#3b1d2e" : "#fbcfe8"; g.fillRect(0, 348, W, 92);
        // flat rug on the floor
        g.fillStyle = dark ? "#4a2438" : "#f9a8d4";
        rr(g, 196, 362, 428, 54, 27); g.fill();
        g.fillStyle = dark ? "#3b1d2e" : "#fbcfe8";
        rr(g, 232, 374, 356, 32, 16); g.fill();
        // armchair on the left
        g.fillStyle = dark ? "#1e293b" : "#38bdf8";
        rr(g, 46, 138, 92, 142, 18); g.fill();
        g.fillStyle = dark ? "#334155" : "#7dd3fc";
        rr(g, 60, 154, 64, 92, 12); g.fill();
        g.fillStyle = dark ? "#1e293b" : "#38bdf8";
        rr(g, 30, 214, 28, 72, 13); g.fill();
        rr(g, 126, 214, 28, 72, 13); g.fill();
        g.fillStyle = dark ? "#0f172a" : "#0284c7";
        rr(g, 40, 252, 104, 36, 13); g.fill();
        g.fillRect(50, 288, 10, 22); g.fillRect(124, 288, 10, 22);
        // basket with spare yarn
        g.fillStyle = "#b45309"; rr(g, 150, 330, 104, 52, 6); g.fill();
        g.fillStyle = "#92400e"; g.fillRect(150, 330, 104, 10);
        g.strokeStyle = "#92400e"; g.lineWidth = 2;
        for (var b = 0; b < 4; b++) {
          g.beginPath(); g.moveTo(162 + b * 26, 342); g.lineTo(162 + b * 26, 380); g.stroke();
        }
        g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(178, 328, 20, 0, 7); g.fill();
        g.fillStyle = "#a78bfa"; g.beginPath(); g.arc(222, 328, 20, 0, 7); g.fill();
        g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 2;
        g.beginPath(); g.arc(178, 328, 12, 0.4, 4.4); g.stroke();
        g.beginPath(); g.arc(222, 328, 12, 2.2, 6.0); g.stroke();
        // guide ring: where to drag
        g.strokeStyle = dark ? "rgba(249,168,212,.35)" : "rgba(219,39,119,.30)";
        g.lineWidth = 2;
        for (var s2 = 0; s2 < 24; s2++) {
          var a0 = s2 / 24 * Math.PI * 2 + t * 0.25;
          g.beginPath(); g.arc(CX, CY, 128, a0, a0 + 0.14); g.stroke();
        }
        // loose strand: basket -> pointer (or ball edge)
        var tx = down && mx >= 0 ? mx : CX - ballR * 0.8;
        var ty = down && my >= 0 ? my : CY + ballR * 0.55;
        g.strokeStyle = "#db2777"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(214, 318);
        g.quadraticCurveTo(300, 392 - Math.sin(t * 2) * 6, tx, ty);
        g.stroke();
        // the ball
        g.fillStyle = "rgba(0,0,0,.10)";
        rr(g, CX - ballR * 0.62, CY + ballR + 14, ballR * 1.24, 13, 7); g.fill();
        g.fillStyle = "#ec4899";
        g.beginPath(); g.arc(CX, CY, ballR, 0, 7); g.fill();
        // wound layers rotate with progress
        var shades = ["#be185d", "#f472b6", "#db2777", "#f9a8d4"];
        g.lineWidth = 3;
        for (var i = 0; i < 9; i++) {
          var rr2 = ballR * (0.24 + i * 0.09);
          if (rr2 > ballR - 3) break;
          g.strokeStyle = shades[i % 4];
          var start = net * 0.7 + i * 1.35;
          g.beginPath(); g.arc(CX, CY, rr2, start, start + 4.4); g.stroke();
        }
        g.strokeStyle = "#be185d"; g.lineWidth = 3;
        g.beginPath(); g.arc(CX - ballR * 0.55, CY, ballR * 0.95, -0.9, 0.9); g.stroke();
        g.beginPath(); g.arc(CX + ballR * 0.55, CY, ballR * 0.95, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
        g.strokeStyle = "#f9a8d4";
        g.beginPath(); g.arc(CX, CY - ballR * 0.55, ballR * 0.95, 0.7, 2.4); g.stroke();
        g.fillStyle = "rgba(255,255,255,.35)";
        g.beginPath(); g.arc(CX - ballR * 0.34, CY - ballR * 0.36, ballR * 0.2, 0, 7); g.fill();
        // progress ring around the ball
        g.strokeStyle = dark ? "rgba(226,232,240,.25)" : "rgba(157,23,77,.20)";
        g.lineWidth = 6;
        g.beginPath(); g.arc(CX, CY, ballR + 16, 0, 7); g.stroke();
        g.strokeStyle = "#16a34a";
        g.beginPath(); g.arc(CX, CY, ballR + 16, -Math.PI / 2, -Math.PI / 2 + lp / TARGET * Math.PI * 2); g.stroke();
        // loop pips
        for (var q = 0; q < TARGET; q++) {
          g.fillStyle = q < Math.floor(lp) ? "#16a34a" : (dark ? "#475569" : "#fbcfe8");
          g.beginPath(); g.arc(560 + (q % 5) * 30, 84 + Math.floor(q / 5) * 30, 10, 0, 7); g.fill();
        }
        txt(g, "Loops", 620, 58, 15, dark ? "#e2e8f0" : "#9d174d");
        // cat paw
        if (paw) {
          var reach = paw.phase === "warn" ? paw.k * 0.45 : 0.45 + Math.sin(Math.min(1, paw.k) * Math.PI) * 0.55;
          var pawX = 760 - reach * 250;
          var pawY = CY - 60 + reach * 40;
          g.fillStyle = "#f59e0b";
          rr(g, pawX, pawY - 26, 220, 52, 26); g.fill();
          g.beginPath(); g.arc(pawX + 4, pawY, 34, 0, 7); g.fill();
          g.fillStyle = "#fde68a";
          g.beginPath(); g.arc(pawX - 14, pawY - 16, 10, 0, 7); g.fill();
          g.beginPath(); g.arc(pawX - 20, pawY + 2, 10, 0, 7); g.fill();
          g.beginPath(); g.arc(pawX - 12, pawY + 19, 10, 0, 7); g.fill();
          g.fillStyle = "#fbbf24";
          g.beginPath(); g.arc(pawX + 8, pawY + 2, 15, 0, 7); g.fill();
          if (paw.phase === "warn") {
            if (Math.floor(t * 6) % 2 === 0)
              txt(g, "PAW INCOMING — LIFT YOUR HAND!", W / 2, 118, 24, "#d97706");
          } else {
            txt(g, "SWAT!", CX + 130, CY - 96, 30, "#d97706");
          }
        }
        // pointer hand marker
        if (down && mx >= 0) {
          g.strokeStyle = "rgba(219,39,119,.8)"; g.lineWidth = 2;
          g.beginPath(); g.arc(mx, my, 15, 0, 7); g.stroke();
          g.fillStyle = "#db2777";
          g.beginPath(); g.arc(mx, my, 4, 0, 7); g.fill();
        }
        // HUD
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 80, 28, 18, dark ? "#e2e8f0" : "#9d174d");
        txt(g, "Loops " + Math.floor(lp) + " / " + TARGET, 360, 28, 18, dark ? "#e2e8f0" : "#9d174d");
        txt(g, "Tangles " + tangles, 620, 28, 18, tangles > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#9d174d"));
        if (flash > 0) txt(g, flashTxt, W / 2, 66, 25, flashCol);
        if (!done && t < 3.2 && net < 0.6)
          txt(g, "Press and drag in circles around the ball!", W / 2, 420, 20, dark ? "#f9a8d4" : "#9d174d");
        if (done) txt(g, "Ball wound — see your score below!", W / 2, 420, 20, dark ? "#e2e8f0" : "#9d174d");
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
