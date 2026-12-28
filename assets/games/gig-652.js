// GoofGig #652 — Shield the Candle Flame
// A tiny everyday gig: the power is out, one candle is doing all the work,
// and the old window keeps letting in draughts. Cup your hand on the side
// the gust comes from to shield the flame — but hold on too long and your
// fingers get toasty, so let go between gusts to cool down.
registerGame({
  n: 652,
  title: "Shield the Candle Flame",
  desc: "The power is out and the window will not shut. Hold on the side each gust blows from to cup the flame — and let go before your fingers get toasty.",
  hint: "Watch the <b>curtains and the arrow</b>: a gust is coming from that side. <b>Press and hold on that half</b> of the screen to cup your hand around the flame. <b>Let go between gusts</b> — hold too long and your hand overheats. Keep the flame alive for <b>24 seconds</b>.",
  grades: [
    ["Guardian of the Flame", "Not one gust got through. The candle trusts you with its life."],
    ["Steady Cupped Hand", "A flicker or two, nothing more. Cosy darkness, fully under control."],
    ["Draught Dodger", "The flame bent, complained, and mostly survived your shift."],
    ["Slightly Singed", "Warm fingers, wobbly flame, and a window that is winning."],
    ["Human Wind Tunnel", "The candle has filed a formal complaint against the weather. And you."]
  ],
  thumb: function (g) {
    g.fillStyle = "#1e1b3a"; g.fillRect(0, 0, 300, 92);
    // window glow behind
    g.fillStyle = "#2b2760"; rr(g, 168, 6, 112, 80, 8); g.fill();
    g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(258, 22, 8, 0, 7); g.fill();
    g.fillStyle = "#2b2760"; g.beginPath(); g.arc(253, 19, 7, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.85)";
    g.beginPath(); g.arc(190, 18, 1.6, 0, 7); g.arc(214, 30, 1.3, 0, 7); g.arc(238, 44, 1.4, 0, 7); g.fill();
    // wind streaks from the left
    g.strokeStyle = "rgba(165,243,252,.8)"; g.lineWidth = 3; g.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(128, 24 + i * 16);
      g.quadraticCurveTo(152, 20 + i * 16, 172, 26 + i * 16); g.stroke();
    }
    // table + candle
    g.fillStyle = "#4a2c17"; g.fillRect(0, 78, 300, 14);
    g.fillStyle = "#b45309"; g.beginPath(); g.ellipse(224, 79, 26, 5, 0, 0, 7); g.fill();
    g.fillStyle = "#fef3c7"; rr(g, 212, 46, 24, 33, 4); g.fill();
    g.fillStyle = "#fde68a"; rr(g, 212, 46, 24, 7, 4); g.fill();
    // glow + flame
    g.fillStyle = "rgba(251,191,36,.28)"; g.beginPath(); g.arc(224, 34, 24, 0, 7); g.fill();
    g.fillStyle = "#f97316";
    g.beginPath(); g.moveTo(217, 45);
    g.quadraticCurveTo(216, 30, 226, 16);
    g.quadraticCurveTo(233, 31, 231, 45); g.closePath(); g.fill();
    g.fillStyle = "#fde047";
    g.beginPath(); g.moveTo(220, 45);
    g.quadraticCurveTo(220, 35, 225, 26);
    g.quadraticCurveTo(229, 35, 228, 45); g.closePath(); g.fill();
    // cupped hand on the windward side
    g.fillStyle = "#f2c49b";
    g.beginPath(); g.ellipse(192, 42, 11, 21, 0.18, 0, 7); g.fill();
    for (var f = 0; f < 4; f++) {
      rr(g, 186 + f * 5, 14 + Math.abs(f - 1.5) * 3, 4.6, 18, 2.3); g.fill();
    }
    g.fillStyle = "#0f766e"; rr(g, 178, 58, 26, 20, 5); g.fill();
    txt(g, "SHIELD THE", 62, 30, 16, "#fde68a");
    txt(g, "CANDLE", 62, 52, 16, "#fde68a");
    txt(g, "hold the windy side!", 62, 72, 10, "#a5f3fc");
  },
  create: function (api) {
    var CAP = 24, CX = 360, FLAME_Y = 212;
    var done = false, t = 0, phase = "play", phaseT = 0;
    var health = 100, heat = 0, overheats = 0, lockout = 0;
    var holding = false, holdSide = 0; // -1 left, +1 right
    var bend = 0;
    // gust state machine: calm -> warn -> gust -> calm ...
    var gustState = "calm", stateT = 0, nextIn = 1.5;
    var gustSide = -1, gustDur = 1.3, gustStr = 1, gustDamage = 0;
    var gustsDone = 0, gustsTotal = 0, perfectGusts = 0;
    var gustTime = 0, shieldTime = 0;
    var particles = [], floaters = [], streaks = [];
    var seed = Math.random() * 10;
    var lastSide = 0, sameSideRun = 0;

    function floater(x, y, s, col) { floaters.push({ x: x, y: y, s: s, col: col, life: 1.25 }); }
    function burst(x, y, cols, n) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.28, sp = 30 + Math.random() * 110;
        particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
          life: 0.45 + Math.random() * 0.55, col: cols[i % cols.length], r: 2 + Math.random() * 3 });
      }
    }
    function shielded() { return holding && holdSide === gustSide; }

    function startWarn() {
      var side = Math.random() < 0.5 ? -1 : 1;
      if (side === lastSide) { sameSideRun++; if (sameSideRun >= 2) { side = -side; sameSideRun = 0; } }
      else sameSideRun = 0;
      lastSide = side;
      gustSide = side;
      gustDur = 1.15 + Math.random() * 0.45;
      gustStr = clamp(0.78 + t / CAP * 0.5 + Math.random() * 0.18, 0.7, 1.35);
      gustState = "warn"; stateT = 0;
      blip(gustSide < 0 ? 340 : 440, 0.12, "sine", 0.045);
    }
    function startGust() {
      gustState = "gust"; stateT = 0; gustDamage = 0; gustsTotal++;
    }
    function endGust() {
      gustsDone++;
      if (gustDamage < 2 && health > 0) {
        perfectGusts++;
        floater(CX, 108, "not a flicker!", "#5eead4");
        burst(CX, FLAME_Y - 30, ["#fde68a", "#5eead4", "#ffffff"], 12);
        blip(720, 0.1, "triangle", 0.05);
      } else if (gustDamage > 9) {
        floater(CX, 108, "the flame is struggling!", "#fca5a5");
      }
      gustState = "calm"; stateT = 0;
      nextIn = 0.85 + Math.random() * 0.75;
    }

    function fin() {
      if (done) return; done = true;
      var shieldPct = gustTime > 0.1 ? clamp(shieldTime / gustTime * 100, 0, 100) : 100;
      var doneCount = Math.min(gustsTotal, gustsDone + (health > 0 && gustState === "gust" ? 1 : 0));
      var weathered = gustsTotal > 0 ? clamp(doneCount / gustsTotal * 100, 0, 100) : 100;
      if (health <= 0) weathered = Math.round(weathered * clamp(t / CAP, 0, 1));
      var cool = clamp(100 - overheats * 38, 0, 100);
      var score = clamp(Math.round(
        health * 0.45 + shieldPct * 0.35 + weathered * 0.1 + cool * 0.1), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Flame still burning", value: clamp(Math.round(health), 0, 100),
          text: health > 75 ? "tall, bright and unbothered" :
            health > 40 ? "shorter, but still proudly lit" :
            health > 0 ? "hanging on by a wick" : "blown clean out",
          good: health >= 55 },
        { label: "Gusts shielded", value: clamp(Math.round(shieldPct), 0, 100),
          text: Math.round(shieldPct) + "% of gust time your hand was in the way",
          good: shieldPct >= 70 },
        { label: "Gusts weathered", value: clamp(Math.round(weathered), 0, 100),
          text: doneCount + " of " + gustsTotal + " gusts ridden out, " +
            perfectGusts + " without a flicker",
          good: weathered >= 80 },
        { label: "Cool fingers", value: cool,
          text: overheats === 0 ? "never held on too long" :
            overheats + (overheats === 1 ? " toasty-finger moment" : " toasty-finger moments"),
          good: overheats === 0 }
      ] });
    }

    function update(dt, now) {
      // floaters / particles / streaks always drift
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var j = floaters.length - 1; j >= 0; j--) {
        floaters[j].life -= dt; floaters[j].y -= 22 * dt;
        if (floaters[j].life <= 0) floaters.splice(j, 1);
      }
      for (var k = streaks.length - 1; k >= 0; k--) {
        var st = streaks[k];
        st.x += st.vx * dt; st.life -= dt;
        if (st.life <= 0 || st.x < -60 || st.x > W + 60) streaks.splice(k, 1);
      }
      if (done) return;
      if (phase !== "play") {
        phaseT += dt;
        if (phaseT >= 0.95) fin();
        return;
      }
      t += dt;
      if (lockout > 0) lockout -= dt;

      // hand heat: holding warms, resting cools
      if (holding) {
        heat += dt * 30;
        if (heat >= 100) {
          heat = 52; holding = false; holdSide = 0; lockout = 0.9; overheats++;
          sndBad();
          floater(CX, 140, "ouch — too toasty! let go to cool", "#fca5a5");
          burst(CX, FLAME_Y - 10, ["#fca5a5", "#fde68a"], 10);
        }
      } else {
        heat = Math.max(0, heat - dt * 72);
      }

      // gust state machine
      stateT += dt;
      if (gustState === "calm") {
        if (stateT >= nextIn && t < CAP - 1.6) startWarn();
      } else if (gustState === "warn") {
        if (Math.random() < dt * 7) spawnStreak(0.35);
        if (stateT >= 0.8) startGust();
      } else if (gustState === "gust") {
        gustTime += dt;
        if (Math.random() < dt * 26) spawnStreak(1);
        if (shielded()) {
          shieldTime += dt;
          health = Math.min(100, health + dt * 1.6); // a sheltered flame recovers a touch
        } else {
          var rate = (holding ? 17 : 13.5) * gustStr; // wrong side funnels the draught
          var dmg = rate * dt;
          health -= dmg; gustDamage += dmg;
          if (Math.random() < dt * 9) {
            particles.push({ x: CX + bend * 34, y: FLAME_Y - 34,
              vx: gustSide * (60 + Math.random() * 70), vy: -26 - Math.random() * 30,
              life: 0.5, col: "rgba(203,213,225,.8)", r: 2.6 });
          }
        }
        if (health <= 0) {
          health = 0; phase = "out"; phaseT = 0; holding = false;
          sndBad();
          floater(CX, 128, "the flame is out…", "#fca5a5");
          return;
        }
        if (stateT >= gustDur) endGust();
      }

      // flame bend follows the wind (or a gentle idle sway)
      var target = 0;
      if (gustState === "gust") target = gustSide * gustStr * (shielded() ? 0.14 : 1);
      else if (gustState === "warn") target = gustSide * 0.22;
      else target = Math.sin(now * 1.7) * 0.06;
      bend += (target - bend) * Math.min(1, dt * 7);

      if (t >= CAP) {
        phase = "celebrate"; phaseT = 0;
        sndGood();
        burst(CX, FLAME_Y - 40, ["#fde68a", "#5eead4", "#f9a8d4", "#ffffff"], 30);
        floater(CX, 108, "still burning bright!", "#5eead4");
      }
    }
    function spawnStreak(power) {
      var fromLeft = gustSide < 0;
      streaks.push({
        x: fromLeft ? -40 : W + 40,
        y: 90 + Math.random() * 230,
        vx: (fromLeft ? 1 : -1) * (300 + Math.random() * 220) * power * gustStr,
        len: 34 + Math.random() * 46, life: 2.2,
        a: 0.14 + Math.random() * 0.3 * power
      });
    }

    function drawHand(g, side, now) {
      // cupped hand hovering beside the flame on `side`
      var hx = CX + side * 86, hy = FLAME_Y + 6 + Math.sin(now * 2.4) * 2;
      var hot = heat > 72, warm = heat > 45;
      var skin = hot ? "#f0a184" : warm ? "#f4bd93" : "#f2c49b";
      g.save();
      g.translate(hx, hy);
      g.scale(side, 1); // draw as a left-side hand, mirror for the right
      // sleeve + cuff coming in from below-outside
      g.fillStyle = "#0f766e";
      g.beginPath();
      g.moveTo(-52, 128); g.lineTo(-30, 52); g.lineTo(2, 62); g.lineTo(-6, 128);
      g.closePath(); g.fill();
      g.fillStyle = "#115e59"; rr(g, -34, 46, 38, 17, 6); g.fill();
      // palm, cupped toward the flame (to the right in local space)
      g.fillStyle = skin;
      g.beginPath(); g.ellipse(-8, 8, 21, 42, 0.16, 0, 7); g.fill();
      g.beginPath(); g.ellipse(4, 22, 17, 30, 0.3, 0, 7); g.fill();
      // four fingers curving up and over
      for (var f = 0; f < 4; f++) {
        var fx = -20 + f * 11, fh = 46 - Math.abs(f - 1.4) * 7;
        g.save(); g.translate(fx, -24); g.rotate(0.22 - f * 0.05);
        rr(g, -5, -fh, 10.5, fh + 14, 5); g.fill();
        g.restore();
      }
      // thumb on the flame side, low
      g.save(); g.translate(14, 26); g.rotate(-0.7);
      rr(g, -5.5, -34, 11, 38, 5.5); g.fill();
      g.restore();
      // finger separations
      g.strokeStyle = "rgba(180,83,9,.45)"; g.lineWidth = 2; g.lineCap = "round";
      for (var fl2 = 0; fl2 < 3; fl2++) {
        g.beginPath();
        g.moveTo(-14.5 + fl2 * 11, -58 + Math.abs(fl2 - 0.9) * 6);
        g.lineTo(-15.5 + fl2 * 11, -30);
        g.stroke();
      }
      // palm shading + heat blush
      g.fillStyle = "rgba(180,83,9,.20)";
      g.beginPath(); g.ellipse(-14, 16, 11, 30, 0.16, 0, 7); g.fill();
      if (warm) {
        g.fillStyle = hot ? "rgba(239,68,68,.34)" : "rgba(249,115,22,.22)";
        g.beginPath(); g.ellipse(2, -2, 17, 38, 0.18, 0, 7); g.fill();
      }
      g.restore();
    }

    function drawFlame(g, now) {
      if (phase === "out" || health <= 0) {
        // a sad curl of smoke off the wick
        g.strokeStyle = "rgba(203,213,225,.75)"; g.lineWidth = 3.5; g.lineCap = "round";
        g.beginPath(); g.moveTo(CX, FLAME_Y + 22);
        g.quadraticCurveTo(CX + 12 + Math.sin(now * 3) * 5, FLAME_Y - 8, CX - 4, FLAME_Y - 42);
        g.stroke();
        return;
      }
      var size = 0.45 + (health / 100) * 0.55;         // flame shrinks as it suffers
      var flick = 1 + Math.sin(now * 11) * 0.05 + Math.sin(now * 23 + 1) * 0.035;
      var fh = 74 * size * flick, fw = 25 * size;
      var tipX = CX + bend * 52, tipY = FLAME_Y + 26 - fh;
      var baseY = FLAME_Y + 28;
      // glow
      var glowR = 118 * size * (phase === "celebrate" ? 1.18 : 1);
      g.fillStyle = "rgba(251,191,36,.13)";
      g.beginPath(); g.arc(CX + bend * 18, FLAME_Y - 6, glowR, 0, 7); g.fill();
      g.fillStyle = "rgba(251,191,36,.16)";
      g.beginPath(); g.arc(CX + bend * 14, FLAME_Y - 4, glowR * 0.62, 0, 7); g.fill();
      // outer flame
      g.fillStyle = "#f97316";
      g.beginPath();
      g.moveTo(CX - fw, baseY);
      g.quadraticCurveTo(CX - fw * 0.92 + bend * 20, baseY - fh * 0.55, tipX, tipY);
      g.quadraticCurveTo(CX + fw * 0.92 + bend * 20, baseY - fh * 0.55, CX + fw, baseY);
      g.quadraticCurveTo(CX, baseY + 9, CX - fw, baseY);
      g.closePath(); g.fill();
      // inner flame
      var ih = fh * 0.62, iw = fw * 0.58;
      g.fillStyle = "#fde047";
      g.beginPath();
      g.moveTo(CX - iw, baseY);
      g.quadraticCurveTo(CX - iw * 0.9 + bend * 14, baseY - ih * 0.55, CX + bend * 36, baseY - ih);
      g.quadraticCurveTo(CX + iw * 0.9 + bend * 14, baseY - ih * 0.55, CX + iw, baseY);
      g.quadraticCurveTo(CX, baseY + 6, CX - iw, baseY);
      g.closePath(); g.fill();
      // bright core
      g.fillStyle = "#fffbeb";
      g.beginPath(); g.ellipse(CX + bend * 10, baseY - ih * 0.3, iw * 0.42, ih * 0.3, bend * 0.4, 0, 7); g.fill();
    }

    return {
      status: function () {
        if (done) return "The draught has moved on — see your score below!";
        if (phase === "out") return "The flame blew out. The window wins this round.";
        if (phase === "celebrate") return "Twenty-four seconds and still burning. Cosy!";
        if (lockout > 0) return "Toasty fingers! Let them cool before you cup the flame again.";
        if (gustState === "warn") return gustSide < 0 ?
          "The left curtain is fluttering — gust coming from the LEFT!" :
          "The right curtain is fluttering — gust coming from the RIGHT!";
        if (gustState === "gust") {
          if (shielded()) return "Shielded! Keep holding until the gust passes.";
          if (holding) return "Wrong side — you are funnelling the draught in!";
          return gustSide < 0 ? "Gust from the LEFT — hold the left half!" :
            "Gust from the RIGHT — hold the right half!";
        }
        return holding ? "Calm for now — let go and cool your fingers." :
          "All calm. Watch the curtains for the next gust.";
      },
      down: function (p, now) {
        if (done || phase !== "play" || lockout > 0) return;
        holding = true;
        holdSide = p.x < CX ? -1 : 1;
        blip(holdSide < 0 ? 392 : 494, 0.07, "sine", 0.04);
      },
      move: function (p, now) {
        if (!holding) return;
        holdSide = p.x < CX ? -1 : 1; // slide the hand across if you picked wrong
      },
      up: function (p, now) {
        holding = false; holdSide = 0;
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        dt = Math.min(dt, 0.05);
        update(dt, now);

        // ---- room ----
        g.fillStyle = dark ? "#14122e" : "#1e1b3a"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#1b1840" : "#262158"; g.fillRect(0, 0, W, 330);
        // wallpaper dots
        g.fillStyle = "rgba(255,255,255,.05)";
        for (var wi = 0; wi < 9; wi++) for (var wj = 0; wj < 4; wj++) {
          g.beginPath(); g.arc(38 + wi * 82, 34 + wj * 82, 3, 0, 7); g.fill();
        }
        // window with night sky
        g.fillStyle = "#0b1026"; rr(g, 216, 44, 288, 262, 10); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)";
        for (var si = 0; si < 26; si++) {
          g.beginPath();
          g.arc(232 + (si * 67 + seed * 31) % 256, 60 + (si * 43) % 210, si % 5 === 0 ? 2 : 1.3, 0, 7);
          g.fill();
        }
        g.fillStyle = "#fef9c3"; g.beginPath(); g.arc(452, 92, 21, 0, 7); g.fill();
        g.fillStyle = "#0b1026"; g.beginPath(); g.arc(442, 84, 18, 0, 7); g.fill();
        // distant rooftops
        g.fillStyle = "#131a3d";
        g.beginPath();
        g.moveTo(216, 306); g.lineTo(216, 262); g.lineTo(262, 262); g.lineTo(286, 240);
        g.lineTo(318, 262); g.lineTo(392, 262); g.lineTo(392, 306);
        g.closePath(); g.fill();
        g.fillStyle = "rgba(253,224,71,.8)";
        g.fillRect(238, 276, 8, 10); g.fillRect(356, 278, 8, 10); g.fillRect(300, 274, 7, 9);
        // window frame + cross bars
        g.strokeStyle = "#4a2c17"; g.lineWidth = 10;
        rr(g, 216, 44, 288, 262, 10); g.stroke();
        g.lineWidth = 7;
        g.beginPath(); g.moveTo(CX, 44); g.lineTo(CX, 306); g.stroke();
        g.beginPath(); g.moveTo(216, 176); g.lineTo(504, 176); g.stroke();
        // curtains — the windward one billows when a gust is coming
        function curtain(side) {
          var billow = 0;
          if ((gustState === "warn" || gustState === "gust") && gustSide === side)
            billow = (gustState === "gust" ? 34 : 16) * gustStr *
              (0.75 + 0.25 * Math.sin(now * 9));
          var x0 = side < 0 ? 196 : 524;
          g.fillStyle = "#7f1d3d";
          g.beginPath();
          g.moveTo(x0, 36);
          g.quadraticCurveTo(x0 - side * (26 + billow), 150, x0 - side * (6 + billow * 0.7), 268);
          g.quadraticCurveTo(x0 + side * 34, 300, x0 + side * 44, 268);
          g.quadraticCurveTo(x0 + side * 30, 150, x0 + side * 46, 36);
          g.closePath(); g.fill();
          g.fillStyle = "rgba(0,0,0,.22)";
          g.beginPath();
          g.moveTo(x0 + side * 14, 40);
          g.quadraticCurveTo(x0 + side * (2 - billow * 0.4), 160, x0 + side * 20, 282);
          g.lineTo(x0 + side * 30, 282);
          g.quadraticCurveTo(x0 + side * 16, 160, x0 + side * 26, 40);
          g.closePath(); g.fill();
          g.fillStyle = "#f59e0b";
          g.beginPath(); g.arc(x0 + side * 22, 238, 5, 0, 7); g.fill();
        }
        curtain(-1); curtain(1);
        g.fillStyle = "#92400e"; rr(g, 182, 28, 356, 9, 4); g.fill();
        g.beginPath(); g.arc(182, 32, 8, 0, 7); g.arc(538, 32, 8, 0, 7); g.fill();

        // hold-zone pads at the bottom corners
        function pad(side) {
          var x = side < 0 ? 26 : W - 176;
          var wanted = (gustState === "warn" || gustState === "gust") && gustSide === side && phase === "play";
          var active = holding && holdSide === side;
          g.fillStyle = active ? "rgba(45,212,191,.4)" :
            wanted ? "rgba(253,224,71," + (0.22 + 0.13 * Math.sin(now * 7)) + ")" :
            "rgba(255,255,255,.07)";
          rr(g, x, 356, 150, 52, 12); g.fill();
          g.strokeStyle = wanted ? "rgba(253,224,71,.9)" : "rgba(255,255,255,.25)";
          g.lineWidth = wanted ? 3 : 2;
          rr(g, x, 356, 150, 52, 12); g.stroke();
          txt(g, side < 0 ? "◀ HOLD LEFT" : "HOLD RIGHT ▶", x + 75, 382, 15,
            wanted ? "#fde68a" : "rgba(226,232,240,.75)");
        }
        // table
        g.fillStyle = "#4a2c17"; g.fillRect(0, 344, W, H - 344);
        g.fillStyle = "#5d3a1f"; g.fillRect(0, 344, W, 10);
        g.fillStyle = "rgba(0,0,0,.25)";
        g.beginPath(); g.ellipse(CX, 356, 96, 10, 0, 0, 7); g.fill();
        pad(-1); pad(1);
        // a mug and a book keeping the candle company
        g.fillStyle = "#0f766e"; rr(g, 512, 306, 44, 38, 6); g.fill();
        g.strokeStyle = "#0f766e"; g.lineWidth = 6;
        g.beginPath(); g.arc(562, 325, 12, -1.2, 1.2); g.stroke();
        g.fillStyle = "#78350f"; g.beginPath(); g.ellipse(534, 309, 20, 4.5, 0, 0, 7); g.fill();
        g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.lineCap = "round";
        g.beginPath(); g.moveTo(526, 296);
        g.quadraticCurveTo(520 + Math.sin(now * 2.6) * 3, 284, 528, 272); g.stroke();
        g.fillStyle = "#7f1d3d"; rr(g, 128, 324, 78, 20, 4); g.fill();
        g.fillStyle = "#fef3c7"; rr(g, 134, 327, 66, 13, 3); g.fill();
        g.fillStyle = "#991b4d"; rr(g, 138, 312, 68, 16, 4); g.fill();

        // candle: brass dish, pillar, drips, wick
        g.fillStyle = "#b45309";
        g.beginPath(); g.ellipse(CX, 348, 62, 11, 0, 0, 7); g.fill();
        g.fillStyle = "#d97706";
        g.beginPath(); g.ellipse(CX, 344, 50, 8, 0, 0, 7); g.fill();
        g.fillStyle = "#fef3c7"; rr(g, CX - 30, 240, 60, 106, 7); g.fill();
        g.fillStyle = "rgba(217,119,6,.28)"; rr(g, CX + 12, 240, 18, 106, 7); g.fill();
        g.fillStyle = "#fde68a";
        g.beginPath(); g.ellipse(CX, 242, 30, 8, 0, 0, 7); g.fill();
        // wax drips
        g.fillStyle = "#fef3c7";
        rr(g, CX - 30, 244, 11, 34, 5); g.fill();
        rr(g, CX + 19, 244, 10, 24, 5); g.fill();
        rr(g, CX - 8, 246, 9, 18, 4); g.fill();
        g.fillStyle = "rgba(217,119,6,.35)";
        g.beginPath(); g.ellipse(CX, 241, 13, 4.5, 0, 0, 7); g.fill();
        g.strokeStyle = "#292524"; g.lineWidth = 3.5; g.lineCap = "round";
        g.beginPath(); g.moveTo(CX, 242); g.lineTo(CX + bend * 4, 230); g.stroke();

        drawFlame(g, now);
        if (holding && phase === "play") drawHand(g, holdSide, now);

        // wind streaks over everything
        g.lineCap = "round";
        for (var sti2 = 0; sti2 < streaks.length; sti2++) {
          var s2 = streaks[sti2];
          var blocked = gustState === "gust" && shielded() &&
            ((gustSide < 0 && s2.x > CX - 120) || (gustSide > 0 && s2.x < CX + 120));
          g.strokeStyle = "rgba(165,243,252," + (blocked ? s2.a * 0.35 : s2.a) + ")";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(s2.x, s2.y);
          g.quadraticCurveTo(s2.x + (gustSide < 0 ? -s2.len / 2 : s2.len / 2),
            s2.y - 7, s2.x + (gustSide < 0 ? -s2.len : s2.len), s2.y);
          g.stroke();
        }

        // ---- HUD ----
        txt(g, "flame", 58, 26, 14, "#fde68a");
        g.fillStyle = "rgba(0,0,0,.72)"; rr(g, 96, 18, 170, 15, 7); g.fill();
        g.fillStyle = health > 55 ? "#f59e0b" : health > 28 ? "#f97316" : "#ef4444";
        if (health > 1) { rr(g, 98, 20, 166 * clamp(health / 100, 0, 1), 11, 5); g.fill(); }
        txt(g, "fingers", 58, 52, 14, heat > 72 ? "#fca5a5" : "#cbd5e1");
        g.fillStyle = "rgba(0,0,0,.72)"; rr(g, 96, 44, 170, 15, 7); g.fill();
        g.fillStyle = heat > 72 ? "#ef4444" : heat > 45 ? "#f97316" : "#2dd4bf";
        if (heat > 1) { rr(g, 98, 46, 166 * clamp(heat / 100, 0, 1), 11, 5); g.fill(); }
        if (lockout > 0) txt(g, "cooling…", 196, 78, 13, "#fca5a5");
        var left = Math.max(0, CAP - t);
        g.fillStyle = "rgba(0,0,0,.72)"; rr(g, 470, 18, 150, 15, 7); g.fill();
        g.fillStyle = left < 5 ? "#ef4444" : "#38bdf8";
        rr(g, 472, 20, 146 * clamp(left / CAP, 0, 1), 11, 5); g.fill();
        txt(g, left.toFixed(0) + "s", 652, 26, 16, left < 5 ? "#f87171" : "#bae6fd");
        txt(g, "gusts " + gustsDone, 596, 52, 14, "#cbd5e1");

        // gust warning banner
        if (phase === "play" && gustState === "warn") {
          var bx = gustSide < 0 ? 118 : W - 118;
          g.fillStyle = "rgba(127,29,29,.85)"; rr(g, bx - 104, 84, 208, 40, 12); g.fill();
          txt(g, gustSide < 0 ? "◀ gust from the LEFT!" : "gust from the RIGHT! ▶",
            bx, 104, 16, "#fecaca");
        } else if (phase === "play" && gustState === "gust" && !shielded()) {
          txt(g, holding ? "wrong side!" : "shield it!", CX, 84, 17, "#fca5a5");
        }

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

        if (phase === "celebrate") txt(g, "Still burning! The draught gives up.", CX, 424, 16, "#fde68a");
        else if (phase === "out") txt(g, "Out. Somewhere, a window is very pleased with itself.", CX, 424, 15, "#cbd5e1");
        else if (done) txt(g, "See your score below!", CX, 424, 16, "#fde68a");
        else txt(g, "Hold the side the gust blows from — let go between gusts to cool your fingers.",
          CX, 424, 14.5, "rgba(226,232,240,.9)");
      }
    };
  }
});
