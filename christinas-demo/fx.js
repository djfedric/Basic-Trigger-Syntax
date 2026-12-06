/* Christina's — motion & sound layer.
   All sound is synthesized live with the Web Audio API (no files, no network). */
(() => {
"use strict";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const get = (k, d) => { try { const v = localStorage.getItem("cc2_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem("cc2_" + k, JSON.stringify(v)); } catch {} };

/* ======================= SOUND ENGINE ======================= */
let ctx = null, master, sfxBus, padBus, verb, on = false, padNodes = null, padTimer = null;
function boot() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = .9; sfxBus.connect(comp);
  padBus = ctx.createGain(); padBus.gain.value = 0; padBus.connect(comp);
  // generated reverb impulse: soft hall
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  verb.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .35; verb.connect(wet); wet.connect(comp);
  return ctx;
}
const now = () => ctx.currentTime;
function env(g, t, a, peak, d) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone({f = 440, type = "sine", a = .005, peak = .1, d = .3, t = 0, wet = true, detune = 0}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), at = now() + t;
  o.type = type; o.frequency.value = f; o.detune.value = detune; o.connect(g); g.connect(sfxBus); if (wet) g.connect(verb);
  env(g, at, a, peak, d); o.start(at); o.stop(at + a + d + .05);
}
function bell(f, t = 0, vol = .07, d = 1.6) { // inharmonic partials = glassy bell
  [[1, 1], [2.01, .45], [3.02, .22], [4.17, .12]].forEach(([m, v]) => tone({f: f * m, peak: vol * v, d: d / m ** .3, t}));
}
function noise(dur) { const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; return s; }
const SFX = {
  tick() { tone({f: 2400, type: "sine", peak: .012, d: .03, wet: false}); },
  click() { tone({f: 820, type: "triangle", peak: .05, d: .07, wet: false}); tone({f: 1640, peak: .015, d: .05, wet: false}); },
  pop() { const o = ctx.createOscillator(), g = ctx.createGain(), t = now(); o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(980, t + .08); o.connect(g); g.connect(sfxBus); env(g, t, .004, .05, .12); o.start(t); o.stop(t + .2); },
  whoosh() { const s = noise(.7), bp = ctx.createBiquadFilter(), g = ctx.createGain(), t = now(); bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(260, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .32); bp.frequency.exponentialRampToValueAtTime(500, t + .65); s.connect(bp); bp.connect(g); g.connect(sfxBus); g.connect(verb); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .28); g.gain.exponentialRampToValueAtTime(.0001, t + .68); s.start(t); s.stop(t + .7); },
  chime() { bell(1318.5, 0, .06); bell(1975.5, .07, .04); },
  heart() { bell(1567.98, 0, .045, 1.1); },
  success() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => bell(f, k * .085, .05, 2)); },
  enter() { [261.63, 392, 523.25, 659.25, 783.99].forEach((f, k) => bell(f, k * .12, .045, 2.6)); },
};
// ambient pad: slow, warm, four-chord loop (Cmaj9 → Am9 → Fmaj7 → G6/9)
const CHORDS = [[130.81, 196, 246.94, 329.63, 293.66], [110, 164.81, 196, 261.63, 246.94], [87.31, 130.81, 164.81, 220, 261.63], [98, 146.83, 196, 246.94, 220]];
function padStart() {
  if (padNodes) return;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = .3;
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = .07; lfoG.gain.value = 350; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
  lp.connect(padBus); lp.connect(verb);
  const voices = CHORDS[0].map((f, k) => { const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o1.type = "triangle"; o2.type = "sine"; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 7 + k; g.gain.value = .16 / (1 + k * .35); o1.connect(g); o2.connect(g); g.connect(lp); o1.start(); o2.start(); return [o1, o2]; });
  padNodes = {voices, lfo, lp}; let c = 0;
  padTimer = setInterval(() => { c = (c + 1) % CHORDS.length; const t = now(); voices.forEach(([o1, o2], k) => { const f = CHORDS[c][k]; o1.frequency.setTargetAtTime(f, t, 1.2); o2.frequency.setTargetAtTime(f, t, 1.2); }); }, 7000);
  padBus.gain.setTargetAtTime(.22, now(), 2.5);
}
function padStop() {
  if (!padNodes) return; const n = padNodes; padNodes = null; clearInterval(padTimer);
  padBus.gain.setTargetAtTime(0, now(), .6);
  setTimeout(() => { n.voices.flat().forEach(o => o.stop()); n.lfo.stop(); }, 2500);
}
function setSound(v, silent) {
  on = v; set("sound", v);
  document.documentElement.classList.toggle("sound-on", v);
  const b = document.getElementById("soundBtn"); if (b) { b.setAttribute("aria-pressed", v); b.querySelector(".lbl").textContent = v ? "Sound on" : "Sound off"; }
  if (v) { if (!boot()) return; ctx.resume(); master.gain.setTargetAtTime(.9, now(), .3); padStart(); if (!silent) SFX.chime(); }
  else if (ctx) { padStop(); master.gain.setTargetAtTime(0, now(), .4); }
}
let lastTick = 0;
function sfx(name) {
  if (!on || !ctx || !SFX[name]) return;
  if (name === "tick") { const t = performance.now(); if (t - lastTick < 70) return; lastTick = t; }
  try { SFX[name](); } catch {}
}
document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : on && ctx.resume(); });

/* ======================= MOTION HELPERS ======================= */
function buzz(ms = 8) { if (navigator.vibrate && !fine) try { navigator.vibrate(ms); } catch {} }

// item flies in an arc into the bag icon
function fly(src, target) {
  return new Promise(res => {
    if (!src || !target || reduced) return res();
    const a = src.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width) return res();
    const ghost = src.cloneNode(true);
    Object.assign(ghost.style, {position: "fixed", left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px", margin: 0, zIndex: 85, borderRadius: "18px", overflow: "hidden", pointerEvents: "none", boxShadow: "0 30px 60px -20px rgba(0,0,0,.5)"});
    ghost.removeAttribute("id"); ghost.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = 30 / a.width;
    const anim = ghost.animate([
      {transform: "translate(0,0) scale(1)", opacity: 1, borderRadius: "18px"},
      {transform: `translate(${dx * .45}px,${dy * .45 - 140}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: .45},
      {transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(4deg)`, opacity: .2, borderRadius: "50%"},
    ], {duration: 850, easing: "cubic-bezier(.5,0,.3,1)"});
    anim.onfinish = () => { ghost.remove(); target.animate([{transform: "scale(1)"}, {transform: "scale(1.35)"}, {transform: "scale(.92)"}, {transform: "scale(1)"}], {duration: 520, easing: "cubic-bezier(.22,1,.36,1)"}); res(); };
  });
}
// gold sparkle burst from an element
function burst(el) {
  if (!el || reduced) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cols = ["#c6a56b", "#e7d2a4", "#b0485a", "#f6f1e9"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("i"), ang = (i / 14) * Math.PI * 2, dist = 26 + Math.random() * 22, sz = 3 + Math.random() * 4;
    Object.assign(p.style, {position: "fixed", left: cx + "px", top: cy + "px", width: sz + "px", height: sz + "px", borderRadius: i % 3 ? "50%" : "1px", background: cols[i % 4], zIndex: 86, pointerEvents: "none"});
    document.body.appendChild(p);
    p.animate([{transform: "translate(-50%,-50%) scale(1)", opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(0)`, opacity: 0}], {duration: 650 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.3,1)"}).onfinish = () => p.remove();
  }
  el.animate([{transform: "scale(1)"}, {transform: "scale(1.3)"}, {transform: "scale(1)"}], {duration: 450, easing: "cubic-bezier(.22,1,.36,1)"});
}

/* ======================= SCROLL MOTION ======================= */
let ticking = false;
function onScroll() {
  if (ticking || reduced) return; ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const vh = innerHeight;
    const hero = document.querySelector(".hero");
    if (hero) {
      const p = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1), w = hero.querySelector(".wrap"), c = hero.querySelector("#silk");
      if (w) { w.style.transform = `translateY(${p * 90}px)`; w.style.opacity = String(1 - p * 1.25); }
      if (c) c.style.transform = `scale(${1 + p * .12})`;
    }
    document.querySelectorAll(".editorial .visual>.art,.spot>.clip>.art,[data-par]").forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const k = parseFloat(el.dataset.par) || .06, d = (r.top + r.height / 2 - vh / 2) * k;
      el.style.transform = `translate3d(0,${d}px,0)`;
    });
    const mq = document.querySelector(".marquee .track"); if (mq) mq.style.setProperty("--skew", Math.max(-6, Math.min(6, (scrollY - (onScroll.ly || 0)) * .25)) + "deg");
    onScroll.ly = scrollY;
  });
}
addEventListener("scroll", onScroll, {passive: true});

/* ======================= GLOBAL SOUND HOOKS ======================= */
document.addEventListener("pointerdown", e => {
  const t = e.target.closest("button,a,.opt,summary,label.choice,[data-chip]");
  if (!t || t.id === "soundBtn" || t.closest("[data-gate]")) return;
  if (t.matches("[data-add],[data-wish],[data-checkout],[data-pay]")) return; // these get their own sound
  sfx("click"); if (t.matches(".btn,.wish,.slot,.day")) buzz(6);
}, true);
if (fine) document.addEventListener("pointerover", e => { const t = e.target.closest(".btn,nav.main a,.pcard .frame,.cat,.roles button,.icon"); if (t && !t.contains(e.relatedTarget)) sfx("tick"); });
document.addEventListener("input", e => { if (e.target.matches(".otp input,.form input,.f-light input,.field,#chatIn")) sfx("tick"); });

/* ======================= SOUND BUTTON + ENTRY GATE ======================= */
function mountButton() {
  const hdr = document.querySelector(".hdr-r"); if (!hdr || document.getElementById("soundBtn")) return;
  const b = document.createElement("button");
  b.id = "soundBtn"; b.className = "sound-btn"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Toggle sound");
  b.innerHTML = `<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lbl">Sound off</span>`;
  b.onclick = () => setSound(!on);
  hdr.prepend(b);
}
function gate(onDone) {
  const ld = document.getElementById("loader"); if (!ld) return onDone();
  const g = document.createElement("div"); g.className = "gate"; g.setAttribute("data-gate", "");
  g.innerHTML = `<button class="btn gold" data-enter="1">Enter with sound <span class="arrow">→</span></button><button class="gate-quiet" data-enter="0">Enter without sound</button><span class="gate-note">Best experienced with sound</span>`;
  ld.appendChild(g); ld.classList.add("ready");
  requestAnimationFrame(() => g.classList.add("in"));
  g.querySelector("[data-enter='1']").focus();
  g.addEventListener("click", e => {
    const t = e.target.closest("[data-enter]"); if (!t) return;
    if (t.dataset.enter === "1") { setSound(true, true); SFX.enter(); } else setSound(false);
    onDone();
  });
}

window.CCFX = {sfx, fly, burst, buzz, gate, mountButton, setSound, get on() { return on; }, reduced};
document.addEventListener("DOMContentLoaded", mountButton);
})();
