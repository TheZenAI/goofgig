// GoofGig #635 — Mute Button Panic
// A tiny everyday gig: the video call rolls on, someone gets asked for their take —
// unmute fast when it is you (Yellow), and keep quiet when it is not.
registerGame({
  n: 635,
  title: "Mute Button Panic",
  desc: "The call rolls on and someone gets asked for their take. Unmute fast when it's you — and stay muted when it isn't.",
  hint: "You are <b>Yellow</b>. When the bubble asks <b>Yellow</b>, tap <b>UNMUTE</b> fast. Asked someone else? <b>Don't touch it.</b> 10 rounds.",
  grades: [
    ["Meeting Legend", "Unmuted on cue, silent on cue. The call bowed to you."],
    ["Smooth Operator", "Nearly every cue landed. Barely a squeak out of turn."],
    ["Mostly Present", "A few interruptions, a few silences, still employable."],
    ["Hot Mic Hazard", "The whole call heard your keyboard, your sighs, everything."],
    ["Awkward Silence", "Were you even on this call? The grid says maybe not."]
  ],
  thumb: function (g) {
    g.fillStyle = "#1e293b"; g.fillRect(0, 0, 300, 92);
    var cols = ["#3b82f6", "#ec4899", "#22c55e", "#eab308"];
    for (var i = 0; i < 4; i++) {
      var x = 78 + (i % 2) * 76, y = 26 + Math.floor(i / 2) * 34;
      g.fillStyle = cols[i]; rr(g, x, y, 70, 30, 6); g.fill();
      g.fillStyle = "#fde68a"; g.beginPath(); g.arc(x + 35, y + 13, 8, 0, 7); g.fill();
      g.fillStyle = "#0f172a"; g.beginPath(); g.arc(x + 32, y + 12, 1.4, 0, 7); g.arc(x + 38, y + 12, 1.4, 0, 7); g.fill();
      g.fillStyle = "rgba(15,23,42,.55)"; rr(g, x + 3, y + 21, 30, 7, 3); g.fill();
    }
    // speech bubble
    g.fillStyle = "#ffffff"; rr(g, 84, 4, 132, 18, 9); g.fill();
    g.beginPath(); g.moveTo(112, 21); g.lineTo(104, 30); g.lineTo(124, 21); g.closePath(); g.fill();
    txt(g, "Yellow, your take?", 150, 13, 10, "#0f172a");
    // unmute button
    g.fillStyle = "#dc2626"; rr(g, 96, 78, 108, 12, 6); g.fill();
    txt(g, "UNMUTE!", 150, 84, 9, "#ffffff");
    txt(g, "MUTE PANIC", 38, 46, 10, "#facc15");
  },
  create: function (api) {
    var ROUNDS = 10, CAP = 28;
    var done = false, t = 0;
    var round = 0, earned = 0, nailed = 0, interrupts = 0, silences = 0;
    var reactSum = 0, reactN = 0, bestReact = 0;
    var phase = "talk", phaseT = 0, phaseDur = 1;
    var speaker = 0, target = -1, isGo = false, windowDur = 1;
    var flash = "", flashCol = "#facc15", live = false;
    var phrases = [
      "So, about the deadline...",
      "As I was saying earlier...",
      "The numbers look fine, mostly.",
      "Can everyone see my screen?",
      "Let's circle back on that.",
      "One more thing before we wrap...",
      "That makes sense to me.",
      "We should probably decide today."
    ];
    var people = [
      { name: "Blue", col: "#3b82f6", skin: "#f2c79b", hair: "#334155" },
      { name: "Pink", col: "#ec4899", skin: "#8d5a3b", hair: "#111827" },
      { name: "Green", col: "#22c55e", skin: "#f7d7b5", hair: "#b45309" },
      { name: "You · Yellow", col: "#eab308", skin: "#e8b48c", hair: "#1f2937" }
    ];
    var phrase = phrases[0];

    function startRound() {
      round++;
      speaker = Math.floor(Math.random() * 3);
      phrase = phrases[Math.floor(Math.random() * phrases.length)];
      isGo = Math.random() < 0.55;
      if (isGo) target = 3;
      else { do { target = Math.floor(Math.random() * 3); } while (target === speaker && Math.random() < 0.7); }
      windowDur = Math.max(0.72, 1.08 - round * 0.035);
      phase = "talk"; phaseT = 0; phaseDur = 0.8 + Math.random() * 0.4;
      live = false; flash = "";
    }
    function resolve(kind) {
      // kind: "hit" | "hold" | "interrupt" | "silence"
      if (kind === "hit") {
        var react = phaseT;
        earned += 10 - (react / windowDur) * 4;
        nailed++; reactSum += react; reactN++;
        if (!bestReact || react < bestReact) bestReact = react;
        flash = react < 0.35 ? "Instant! You're live!" : "You're live!";
        flashCol = "#4ade80"; live = true; sndGood();
      } else if (kind === "hold") {
        earned += 10; nailed++;
        flash = "Good hold. Not your turn."; flashCol = "#93c5fd"; blip(520, 0.08, "sine", 0.08);
      } else if (kind === "interrupt") {
        interrupts++;
        flash = phase === "talk" ? "You cut in mid-sentence!" : "That wasn't you! Hot mic!";
        flashCol = "#f87171"; live = true; sndBad();
      } else {
        silences++;
        flash = "Awkward silence... \"Yellow? You there?\"";
        flashCol = "#fbbf24"; sndBad();
      }
      phase = "react"; phaseT = 0; phaseDur = 0.5;
    }
    function fin() {
      if (done) return; done = true;
      var played = Math.max(1, Math.min(round, ROUNDS));
      var score = clamp(Math.round(earned / (played * 10) * 100), 0, 100);
      var avgMs = reactN ? Math.round(reactSum / reactN * 1000) : 0;
      api.finish({ score: score, rows: [
        { label: "Rounds nailed", value: clamp(nailed / ROUNDS * 100, 0, 100), text: nailed + " of " + ROUNDS + " cues", good: nailed >= 8 },
        { label: "Average unmute speed", value: reactN ? clamp(120 - avgMs / 8, 0, 100) : 0, text: reactN ? avgMs + " ms" : "never unmuted", good: reactN > 0 && avgMs <= 450 },
        { label: "Interruptions", value: clamp(100 - interrupts * 30, 0, 100), text: interrupts + " hot-mic moment" + (interrupts === 1 ? "" : "s"), good: interrupts === 0 },
        { label: "Awkward silences", value: clamp(100 - silences * 30, 0, 100), text: silences + " time" + (silences === 1 ? "" : "s") + " they waited on you", good: silences === 0 }
      ] });
    }
    function press() {
      if (done || phase === "react") return;
      if (phase === "prompt" && isGo) resolve("hit");
      else resolve("interrupt");
    }
    function tileXY(i) { return { x: 90 + (i % 2) * 278, y: 80 + Math.floor(i / 2) * 128, w: 262, h: 116 }; }
    function drawPerson(g, i, now) {
      var p = people[i], b = tileXY(i);
      var cx = b.x + b.w / 2, cy = b.y + 52;
      var talking = (phase === "talk" && i === speaker) || (phase === "react" && live && i === 3);
      // tile
      g.fillStyle = p.col; rr(g, b.x, b.y, b.w, b.h, 14); g.fill();
      g.fillStyle = "rgba(255,255,255,.16)"; rr(g, b.x, b.y, b.w, 34, 14); g.fill();
      if (phase === "prompt" && i === target) {
        g.strokeStyle = "#ffffff"; g.lineWidth = 4 + Math.sin(now * 14) * 1.5;
        rr(g, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 12); g.stroke();
      }
      if (i === 3 && phase === "prompt" && isGo) {
        g.strokeStyle = "#facc15"; g.lineWidth = 3;
        rr(g, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 16); g.stroke();
      }
      // shoulders + head
      g.fillStyle = "rgba(15,23,42,.35)";
      g.beginPath(); g.ellipse(cx, b.y + b.h + 6, 44, 30, 0, Math.PI, 7); g.fill();
      g.fillStyle = p.skin; g.beginPath(); g.arc(cx, cy, 27, 0, 7); g.fill();
      // hair cap
      g.fillStyle = p.hair;
      g.beginPath(); g.arc(cx, cy - 4, 27, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(cx, cy - 22, 27, 10, 0, Math.PI, 7); g.fill();
      // eyes (blink now and then)
      var blink = (Math.sin(now * 0.9 + i * 2.1) > 0.985);
      g.fillStyle = "#0f172a";
      if (blink) { g.fillRect(cx - 13, cy + 1, 7, 2); g.fillRect(cx + 6, cy + 1, 7, 2); }
      else { g.beginPath(); g.arc(cx - 10, cy + 1, 2.6, 0, 7); g.arc(cx + 10, cy + 1, 2.6, 0, 7); g.fill(); }
      // mouth
      if (talking) {
        var open = 3 + Math.abs(Math.sin(now * 16 + i)) * 5;
        g.fillStyle = "#7f1d1d"; g.beginPath(); g.ellipse(cx, cy + 14, 6, open, 0, 0, 7); g.fill();
      } else {
        g.strokeStyle = "#0f172a"; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy + 10, 7, 0.25, Math.PI - 0.25); g.stroke();
      }
      // name plate
      g.fillStyle = "rgba(15,23,42,.6)"; rr(g, b.x + 8, b.y + b.h - 26, i === 3 ? 104 : 62, 18, 6); g.fill();
      txt(g, p.name, b.x + 16, b.y + b.h - 17, 13, "#ffffff", "left");
      // mic badge
      var mx = b.x + b.w - 20, my = b.y + b.h - 17;
      var micLive = (i === 3 && live) || (phase === "talk" && i === speaker);
      g.fillStyle = micLive ? "#16a34a" : "#dc2626";
      g.beginPath(); g.arc(mx, my, 11, 0, 7); g.fill();
      g.fillStyle = "#ffffff"; rr(g, mx - 3, my - 7, 6, 9, 3); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 2;
      g.beginPath(); g.arc(mx, my - 1, 6, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      if (!micLive) { g.strokeStyle = "#ffffff"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx - 8, my + 8); g.lineTo(mx + 8, my - 8); g.stroke(); }
    }

    startRound();
    return {
      status: function () {
        if (done) return "Call over — see your score below!";
        return "Round " + round + " of " + ROUNDS + " — you are Yellow. Unmute only when asked!";
      },
      down: function (p, now) { press(); },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        if (!done) {
          t += dt; phaseT += dt;
          if (phase === "talk" && phaseT >= phaseDur) { phase = "prompt"; phaseT = 0; blip(880, 0.07, "sine", 0.07); }
          else if (phase === "prompt" && phaseT >= windowDur) resolve(isGo ? "silence" : "hold");
          else if (phase === "react" && phaseT >= phaseDur) {
            if (round >= ROUNDS) fin(); else startRound();
          }
          if (!done && t >= CAP) fin();
        }
        // room
        g.fillStyle = dark ? "#0b1220" : "#1e293b"; g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,.04)";
        for (var gx = 0; gx < W; gx += 48) g.fillRect(gx, 0, 1, H);
        // round pips + score
        for (var i = 0; i < ROUNDS; i++) {
          g.fillStyle = i < round - 1 ? "#4ade80" : (i === round - 1 ? "#facc15" : "rgba(255,255,255,.25)");
          g.beginPath(); g.arc(36 + i * 20, 30, 6, 0, 7); g.fill();
        }
        txt(g, "Cues nailed: " + nailed, 684, 30, 16, "#e2e8f0", "right");
        // speech bubble
        var bubbleTxt = phase === "talk" ? phrase
          : phase === "prompt" ? people[target].name.replace("You · ", "") + ", your take?"
          : flash;
        var bw = Math.max(230, bubbleTxt.length * 11 + 40);
        var bx = clamp(W / 2 - bw / 2, 16, W - bw - 16);
        g.fillStyle = "#ffffff"; rr(g, bx, 44, bw, 30, 15); g.fill();
        var sb = tileXY(phase === "react" && live ? 3 : speaker);
        g.beginPath();
        g.moveTo(sb.x + 60, 73); g.lineTo(sb.x + 44, 86); g.lineTo(sb.x + 84, 73);
        g.closePath(); g.fill();
        txt(g, bubbleTxt, W / 2, 60, 17, phase === "react" ? "#0f172a" : "#0f172a");
        // people
        for (var j = 0; j < 4; j++) drawPerson(g, j, now);
        // prompt countdown ring around button zone / bar
        if (phase === "prompt") {
          g.fillStyle = "rgba(255,255,255,.18)"; rr(g, 210, 340, 300, 7, 3); g.fill();
          g.fillStyle = isGo ? "#facc15" : "#93c5fd";
          rr(g, 210, 340, 300 * clamp(1 - phaseT / windowDur, 0, 1), 7, 3); g.fill();
        }
        // unmute button
        var pulse = (phase === "prompt" && isGo) ? Math.sin(now * 14) * 3 : 0;
        var btnCol = live ? "#16a34a" : "#dc2626";
        g.fillStyle = "rgba(0,0,0,.35)"; rr(g, 212, 358 + 4, 296, 52, 26); g.fill();
        g.fillStyle = btnCol; rr(g, 212 - pulse, 358 - pulse / 2, 296 + pulse * 2, 52 + pulse, 26); g.fill();
        // mic glyph
        g.fillStyle = "#ffffff"; rr(g, 268, 372, 12, 20, 6); g.fill();
        g.strokeStyle = "#ffffff"; g.lineWidth = 3;
        g.beginPath(); g.arc(274, 386, 13, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
        g.beginPath(); g.moveTo(274, 399); g.lineTo(274, 405); g.stroke();
        if (!live) { g.lineWidth = 3.5; g.beginPath(); g.moveTo(258, 404); g.lineTo(292, 366); g.stroke(); }
        txt(g, live ? "YOU'RE LIVE" : "UNMUTE", 388, 385, 26, "#ffffff");
        if (phase === "react" && flash) txt(g, flash, W / 2, 428, 17, flashCol);
        else if (!done) txt(g, "You are Yellow — tap UNMUTE only when Yellow is asked", W / 2, 428, 15, "#94a3b8");
        if (done) txt(g, "Call over — see your score below!", W / 2, 428, 17, "#e2e8f0");
      }
    };
  }
});
