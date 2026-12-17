// GoofGig #641 — Pull the Gingerbread
// A tiny everyday gig: five trays of gingerbread men are baking. Judge the
// colour through the oven window and pull each tray the moment it turns golden.
registerGame({
  n: 641,
  title: "Pull the Gingerbread",
  desc: "Five trays of gingerbread are baking. Watch the colour through the oven window and pull each tray the moment it turns golden.",
  hint: "Tap <b>PULL THE TRAY</b> when the gingerbread matches the <b>golden</b> swatch. Too soon is doughy, too late is charcoal. 5 trays.",
  grades: [
    ["Gingerbread Royalty", "Every tray golden, every little man smiling. The oven bows."],
    ["Head Baker Energy", "Nearly perfect colour on nearly every tray. Warm applause."],
    ["Decent Home Baker", "Some golden, some adventurous. Still very edible."],
    ["Smoke Alarm Soloist", "The kitchen fan worked harder than you did."],
    ["Charcoal Merchant", "Five trays of festive briquettes. The birds declined."],
  ],
  thumb: function (g) {
    g.fillStyle = "#3b2314"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#f59e0b"; rr(g, 62, 10, 176, 72, 10); g.fill();
    g.fillStyle = "#451a03"; rr(g, 74, 20, 152, 46, 8); g.fill();
    g.fillStyle = "rgba(251,191,36,.35)"; rr(g, 74, 20, 152, 46, 8); g.fill();
    for (var i = 0; i < 3; i++) {
      var cx = 112 + i * 38, cy = 43;
      g.strokeStyle = "#b06a2c"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(cx - 10, cy + 2); g.lineTo(cx + 10, cy + 2); g.stroke();
      g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx - 7, cy + 17); g.moveTo(cx, cy + 6); g.lineTo(cx + 7, cy + 17); g.stroke();
      g.fillStyle = "#b06a2c";
      g.beginPath(); g.arc(cx, cy - 8, 8, 0, 7); g.fill();
      rr(g, cx - 6, cy - 2, 12, 13, 5); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(cx - 3, cy - 9, 1.4, 0, 7); g.arc(cx + 3, cy - 9, 1.4, 0, 7); g.fill();
      g.beginPath(); g.arc(cx, cy + 3, 1.6, 0, 7); g.arc(cx, cy + 8, 1.6, 0, 7); g.fill();
    }
    g.fillStyle = "#dc2626"; rr(g, 104, 70, 92, 14, 7); g.fill();
    txt(g, "PULL IT!", 150, 77, 10, "#ffffff");
    txt(g, "GOLDEN?", 34, 46, 10, "#fcd34d");
    txt(g, "5 TRAYS", 266, 46, 10, "#fcd34d");
  },
  create: function (api) {
    var TRAYS = 5, CAP = 30;
    var done = false, t = 0;
    var tray = 0, earned = 0, golden = 0, doughy = 0, burnt = 0;
    var phase = "slide", phaseT = 0, ideal = 2.6, bakeT = 0;
    var verdict = "", verdictCol = "#fcd34d", lastErr = 0, pulledAt = 0;
    var steamSeed = Math.random() * 10;

    function mix(a, b, f) {
      f = clamp(f, 0, 1);
      return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * f) + "," +
        Math.round(a[1] + (b[1] - a[1]) * f) + "," +
        Math.round(a[2] + (b[2] - a[2]) * f) + ")";
    }
    // dough -> golden (at f=1) -> dark -> near-black
    function bakeColour(f) {
      if (f < 1) return mix([238, 205, 150], [176, 106, 44], f);
      if (f < 1.35) return mix([176, 106, 44], [96, 48, 18], (f - 1) / 0.35);
      return mix([96, 48, 18], [32, 20, 14], (f - 1.35) / 0.3);
    }
    function startTray() {
      tray++;
      ideal = Math.max(1.75, 2.85 - tray * 0.18) * (0.88 + Math.random() * 0.28);
      bakeT = 0; phase = "slide"; phaseT = 0; verdict = "";
      steamSeed = Math.random() * 10;
    }
    function pull(auto) {
      if (phase !== "bake") return;
      pulledAt = bakeT;
      lastErr = (bakeT - ideal) / ideal; // negative early, positive late
      var closeness = clamp(1 - Math.abs(lastErr) / 0.42, 0, 1);
      earned += closeness * 20;
      if (Math.abs(lastErr) <= 0.09) {
        golden++; verdict = "GOLDEN! Straight off the tray, please.";
        verdictCol = "#4ade80"; sndGood();
      } else if (lastErr < 0) {
        doughy++;
        verdict = lastErr < -0.3 ? "Still dough. He is basically porridge."
          : "A touch pale — soft in the middle.";
        verdictCol = "#fcd34d"; blip(330, 0.12, "sine", 0.08);
      } else {
        burnt++;
        verdict = auto ? "Smoke alarm says hi. That tray is charcoal."
          : (lastErr > 0.28 ? "Very dark. Crunchy in the wrong way."
            : "A shade too dark, but still dunkable.");
        verdictCol = "#f87171"; sndBad();
      }
      phase = "react"; phaseT = 0;
    }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(earned), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Golden trays", value: clamp(golden / TRAYS * 100, 0, 100), text: golden + " of " + TRAYS + " trays", good: golden >= 3 },
        { label: "Pulled too soon", value: clamp(100 - doughy * 28, 0, 100), text: doughy + " doughy tray" + (doughy === 1 ? "" : "s"), good: doughy === 0 },
        { label: "Left too long", value: clamp(100 - burnt * 28, 0, 100), text: burnt + " dark tray" + (burnt === 1 ? "" : "s"), good: burnt === 0 },
        { label: "Last tray timing", value: clamp(100 - Math.abs(lastErr) * 220, 0, 100), text: Math.abs(lastErr) <= 0.09 ? "spot on golden" : (lastErr < 0 ? Math.round(-lastErr * 100) + "% too early" : Math.round(lastErr * 100) + "% too late"), good: Math.abs(lastErr) <= 0.12 }
      ] });
    }
    function drawMan(g, cx, cy, s, col, worried) {
      g.strokeStyle = col; g.lineWidth = 13 * s; g.lineCap = "round";
      g.beginPath(); g.moveTo(cx - 24 * s, cy - 2 * s); g.lineTo(cx + 24 * s, cy - 2 * s); g.stroke();
      g.beginPath();
      g.moveTo(cx, cy + 16 * s); g.lineTo(cx - 15 * s, cy + 40 * s);
      g.moveTo(cx, cy + 16 * s); g.lineTo(cx + 15 * s, cy + 40 * s);
      g.stroke();
      g.fillStyle = col;
      g.beginPath(); g.arc(cx, cy - 26 * s, 17 * s, 0, 7); g.fill();
      rr(g, cx - 13 * s, cy - 12 * s, 26 * s, 32 * s, 10 * s); g.fill();
      // icing face + buttons
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(cx - 6 * s, cy - 29 * s, 2.4 * s, 0, 7); g.arc(cx + 6 * s, cy - 29 * s, 2.4 * s, 0, 7); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.2 * s;
      g.beginPath();
      if (worried) g.arc(cx, cy - 14 * s, 6 * s, Math.PI * 1.15, Math.PI * 1.85);
      else g.arc(cx, cy - 22 * s, 7 * s, 0.3, Math.PI - 0.3);
      g.stroke();
      var btn = ["#ef4444", "#22c55e", "#ef4444"];
      for (var i = 0; i < 3; i++) {
        g.fillStyle = btn[i];
        g.beginPath(); g.arc(cx, cy + (0 + i * 9) * s, 3 * s, 0, 7); g.fill();
      }
      // icing cuffs
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(cx - 24 * s, cy - 2 * s, 3.4 * s, 0, 7); g.arc(cx + 24 * s, cy - 2 * s, 3.4 * s, 0, 7); g.fill();
    }

    startTray();
    return {
      status: function () {
        if (done) return "Baking done — see your score below!";
        return "Tray " + tray + " of " + TRAYS + " — pull it the moment it turns golden!";
      },
      down: function (p, now) { if (!done) pull(false); },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt; phaseT += dt;
          if (phase === "slide" && phaseT >= 0.45) { phase = "bake"; phaseT = 0; bakeT = 0; blip(660, 0.07, "sine", 0.06); }
          else if (phase === "bake") {
            bakeT += dt;
            if (bakeT >= ideal * 1.62) pull(true);
          } else if (phase === "react" && phaseT >= 0.95) {
            if (tray >= TRAYS) fin(); else startTray();
          }
          if (!done && t >= CAP) {
            if (phase === "bake") pull(true);
            if (!done) fin();
          }
        }
        var f = phase === "slide" ? 0 : (phase === "bake" ? bakeT / ideal : pulledAt / ideal);
        var col = bakeColour(f);
        var worried = f > 1.18;

        // kitchen wall + floor
        g.fillStyle = dark ? "#241407" : "#7c4a21"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#170d03" : "#5d3717"; g.fillRect(0, 372, W, 68);
        g.fillStyle = "rgba(255,235,200,.07)";
        for (var tx = 0; tx < W; tx += 60) g.fillRect(tx, 0, 2, 372);
        for (var ty = 0; ty < 372; ty += 46) g.fillRect(0, ty, W, 2);

        // tray pips + golden count
        for (var i = 0; i < TRAYS; i++) {
          g.fillStyle = i < tray - 1 ? "#f59e0b" : (i === tray - 1 ? "#fde68a" : "rgba(255,255,255,.28)");
          g.beginPath(); g.arc(40 + i * 26, 30, 8, 0, 7); g.fill();
          g.fillStyle = "#451a03"; g.beginPath(); g.arc(40 + i * 26, 28, 3, 0, 7); g.fill();
        }
        txt(g, "Golden trays: " + golden, 684, 30, 16, "#fde68a", "right");

        // target swatch card
        g.fillStyle = "#fff7ed"; rr(g, 566, 52, 118, 92, 10); g.fill();
        txt(g, "PULL AT", 625, 68, 13, "#7c4a21");
        drawMan(g, 625, 104, 0.62, bakeColour(1), false);
        txt(g, "GOLDEN", 625, 136, 13, "#b45309");

        // oven body
        var ox = 92, oy = 52, ow = 452, oh = 292;
        g.fillStyle = "#334155"; rr(g, ox, oy, ow, oh, 18); g.fill();
        g.fillStyle = "#475569"; rr(g, ox, oy, ow, 54, 18); g.fill();
        g.fillRect(ox, oy + 40, ow, 14);
        // knobs + dial (needle wobbles with heat, tells you nothing exact)
        for (var k = 0; k < 3; k++) {
          var kx = ox + 58 + k * 62;
          g.fillStyle = "#1e293b"; g.beginPath(); g.arc(kx, oy + 27, 17, 0, 7); g.fill();
          g.strokeStyle = "#e2e8f0"; g.lineWidth = 3;
          var ka = -2.2 + k * 0.7 + (k === 1 ? f * 0.9 : 0);
          g.beginPath(); g.moveTo(kx, oy + 27); g.lineTo(kx + Math.cos(ka) * 12, oy + 27 + Math.sin(ka) * 12); g.stroke();
        }
        g.fillStyle = "#fef3c7"; g.beginPath(); g.arc(ox + ow - 52, oy + 27, 19, 0, 7); g.fill();
        g.strokeStyle = "#b45309"; g.lineWidth = 2.5;
        var na = -2.4 + clamp(f, 0, 1.6) / 1.6 * 3.4 + Math.sin(now * 9) * 0.05;
        g.beginPath(); g.moveTo(ox + ow - 52, oy + 27);
        g.lineTo(ox + ow - 52 + Math.cos(na) * 14, oy + 27 + Math.sin(na) * 14); g.stroke();
        txt(g, "HOT", ox + ow - 52, oy + 27 + 13, 8, "#92400e");

        // oven window
        var wx = ox + 28, wy = oy + 70, ww = ow - 56, wh = 178;
        var glow = 0.25 + clamp(f, 0, 1.4) * 0.3;
        g.fillStyle = "#1c0a02"; rr(g, wx, wy, ww, wh, 14); g.fill();
        g.fillStyle = "rgba(249,115,22," + glow.toFixed(2) + ")"; rr(g, wx, wy, ww, wh, 14); g.fill();

        // tray + gingerbread men (slide in, bake, pulled toward viewer)
        var slide = phase === "slide" ? clamp(phaseT / 0.45, 0, 1) : 1;
        var out = phase === "react" ? clamp(phaseT / 0.35, 0, 1) : 0;
        var trayY = wy + wh - 34 + out * 26;
        var manY = trayY - 52 + (1 - slide) * 30;
        var manS = 0.92 + out * 0.22;
        g.save();
        rr(g, wx, wy, ww, wh + out * 40, 14); g.clip();
        // heat shimmer lines
        g.strokeStyle = "rgba(254,215,170,.35)"; g.lineWidth = 3; g.lineCap = "round";
        for (var s2 = 0; s2 < 5; s2++) {
          var hx = wx + 56 + s2 * 74;
          var ph = (now * 0.9 + s2 * 0.37 + steamSeed) % 1;
          g.beginPath();
          g.moveTo(hx + Math.sin(now * 6 + s2) * 4, wy + wh - 18 - ph * 120);
          g.quadraticCurveTo(hx + 8, wy + wh - 44 - ph * 120, hx, wy + wh - 66 - ph * 120);
          g.stroke();
        }
        // rack lines
        g.strokeStyle = "rgba(226,232,240,.4)"; g.lineWidth = 3;
        for (var r2 = 0; r2 < 3; r2++) {
          g.beginPath(); g.moveTo(wx + 10, wy + wh - 26 - r2 * 44); g.lineTo(wx + ww - 10, wy + wh - 26 - r2 * 44); g.stroke();
        }
        // baking tray
        g.fillStyle = "#94a3b8"; rr(g, wx + 34, trayY, ww - 68, 14, 6); g.fill();
        g.fillStyle = "#cbd5e1"; rr(g, wx + 34, trayY, ww - 68, 5, 3); g.fill();
        for (var m = 0; m < 3; m++) {
          var bob = phase === "bake" && f > 0.85 && f < 1.2 ? Math.sin(now * 10 + m * 2) * 1.6 : 0;
          drawMan(g, wx + ww / 2 + (m - 1) * 118, manY + bob, manS, col, worried);
        }
        // steam / smoke puffs
        var smoky = f > 1.3;
        for (var p2 = 0; p2 < 6; p2++) {
          var pp = (now * (smoky ? 0.55 : 0.3) + p2 / 6 + steamSeed) % 1;
          var px = wx + 70 + p2 * 58 + Math.sin(now * 2 + p2 * 3) * 10;
          var py = trayY - 70 - pp * 78;
          g.fillStyle = smoky ? "rgba(40,36,34," + (0.5 * (1 - pp)).toFixed(2) + ")"
            : "rgba(255,255,255," + (0.16 * (1 - pp)).toFixed(2) + ")";
          g.beginPath(); g.arc(px, py, 9 + pp * 17, 0, 7); g.fill();
        }
        g.restore();
        // window frame + glass sheen
        g.strokeStyle = "#0f172a"; g.lineWidth = 6; rr(g, wx, wy, ww, wh, 14); g.stroke();
        g.fillStyle = "rgba(255,255,255,.10)";
        g.beginPath();
        g.moveTo(wx + 40, wy + wh); g.lineTo(wx + 130, wy); g.lineTo(wx + 190, wy); g.lineTo(wx + 100, wy + wh);
        g.closePath(); g.fill();
        // handle
        g.fillStyle = "#cbd5e1"; rr(g, ox + 40, oy + oh - 30, ow - 80, 12, 6); g.fill();

        // pull button
        var ready = phase === "bake";
        var pulse = ready && f > 0.8 && f < 1.25 ? Math.sin(now * 12) * 3 : 0;
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, 212, 360 + 4, 296, 50, 25); g.fill();
        g.fillStyle = ready ? "#dc2626" : "#78716c";
        rr(g, 212 - pulse, 360 - pulse / 2, 296 + pulse * 2, 50 + pulse, 25); g.fill();
        txt(g, phase === "slide" ? "TRAY GOING IN..." : (phase === "react" ? "TRAY OUT!" : "PULL THE TRAY!"), 360, 386, 24, "#ffffff");

        if (phase === "react" && verdict) txt(g, verdict, W / 2, 428, 17, verdictCol);
        else if (!done) txt(g, "Judge the colour — pull at golden, not before, not after", W / 2, 428, 15, "#fde68a");
        if (done) txt(g, "Baking done — see your score below!", W / 2, 428, 17, "#fde68a");
      }
    };
  }
});
