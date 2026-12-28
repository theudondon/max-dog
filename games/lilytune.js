// The lake tune: an original little chip tune, made here note by note (nothing recorded, nothing copied). lily.js puts the pads on its beats.
// A bar is 8 steps (eighths). A melody bar is 8 names, '.' = the note before rings on.
const LilyTune = (() => {
  const A = ['E5 . G5 . A5 . G5 E5', 'C5 . E5 . D5 . C5 .', 'A4 . C5 . D5 . F5 E5', 'D5 . . . B4 . G4 .', 'E5 . G5 . C6 . B5 G5', 'B5 . G5 . E5 . D5 E5', 'F5 . A5 . G5 F5 D5 .', 'G5 . . . . . D5 .'], Ac = 'C Am F G C Em F G'.split(' ');
  const B = ['A5 . F5 C6 . A5 F5 .', 'B5 . G5 . D5 . G5 .', 'G5 . E5 B5 . G5 E5 .', 'A5 . . . E5 . C5 .', 'F5 . A5 . F5 . A5 C6', 'B5 . D6 . B5 . G5 .', 'C6 . G5 . E5 G5 C6 .', 'C6 . . . G5 . E5 .'], Bc = 'F G Em Am F G C C'.split(' ');
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => NOTE[s[0]] + 12 * (+s[1] + 1), hz = m => 440 * 2 ** ((m - 69) / 12), CH = { C: [48, 52, 55], Am: [45, 48, 52], F: [41, 45, 48], G: [43, 47, 50], Em: [40, 43, 47] };
  const melody = (part, i) => (part ? B : A)[i % 8].split(' ').map(q => q === '.' ? 0 : midi(q)), chord = (part, i) => CH[(part ? Bc : Ac)[i % 8]];
  let ac = null, out, low, leadBus, bed, noise, wave = {};
  const on = () => typeof S === 'undefined' || S.sound !== false;
  function pulse(d) { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * d); return ac.createPeriodicWave(im, re); }
  // call it from a tap: Safari only lets sound start there
  function unlock() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createGain(); low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 18000; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4;
        leadBus = ac.createGain(); bed = ac.createGain(); leadBus.connect(low); bed.connect(low); low.connect(c); c.connect(out); out.connect(ac.destination); out.gain.value = on() ? .8 : 0;
        noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; } wave = { half: pulse(.5), quarter: pulse(.25), thin: pulse(.125) };
        const q = ac.createBufferSource(); q.buffer = ac.createBuffer(1, 1, 22050); q.connect(ac.destination); q.start(0);
      }
      if (ac.state !== 'running') ac.resume();
    } catch { ac = null; }
  }
  // what you hear now, in seconds of the sound clock. null: no sound clock, then the game counts by itself
  const clock = () => ac && ac.state === 'running' ? ac.currentTime - Math.min(.25, ac.outputLatency || .012) : null;
  function tone(f, t, d, w = 'quarter', vol = .1, bus = bed, to = 0) {
    const o = ac.createOscillator(), v = ac.createGain(); t = Math.max(t, ac.currentTime); if (wave[w]) o.setPeriodicWave(wave[w]); else o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .006); v.gain.setValueAtTime(vol, t + Math.max(.006, d * .55)); v.gain.linearRampToValueAtTime(.0001, t + d); o.connect(v).connect(bus); o.start(t); o.stop(t + d + .02);
  }
  function hiss(t, d, f, vol, type = 'highpass') { t = Math.max(t, ac.currentTime); const o = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); o.buffer = noise; q.type = type; q.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q).connect(v).connect(bed); o.start(t, Math.random() * .2); o.stop(t + d); }
  // everything one bar plays, as [step, what to do at time t]. s: length of a step, up: how much higher, big: how full (0 to 4)
  function bar(b) {
    const L = [], { mel, ch, up, big, s, fill } = b, put = (k, f) => L.push([k, f]), kick = k => put(k, t => tone(150, t, .13, 'sine', .42, bed, 42)), snare = (k, v = .16) => put(k, t => { hiss(t, .12, 1700, v, 'bandpass'); tone(210, t, .07, 'triangle', .12, bed, 120); }), hat = (k, v = .035) => put(k, t => hiss(t, .035, 7500, v));
    if (fill) {       // on the raft: the drums run up to the next lake
      kick(0); kick(2); [4, 5, 6, 6.5, 7, 7.5].forEach((k, i) => snare(k, .07 + i * .02)); [0, 1, 2, 3, 4, 5, 6, 7].forEach(k => put(k, t => tone(hz(ch[k % 3] + 24 + 12 * (k >> 2) + up), t, s * .8, 'quarter', .06, leadBus))); put(0, t => tone(hz(ch[0] + up), t, s * 3, 'triangle', .22)); return L;
    }
    mel.forEach((m, k) => { if (!m) return; let n = 1; while (k + n < 8 && !mel[k + n]) n++; const d = Math.min(n * s * .92, s * 4.4), f = hz(m + up); put(k, t => { tone(f, t, d, 'quarter', .095, leadBus); if (big > 1) tone(f * 1.004, t, d, 'thin', .04, leadBus); if (big > 2) tone(f / 2, t, d * .7, 'half', .03, leadBus); }); });
    (big ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 4]).forEach(k => put(k, t => tone(hz(ch[0] + up - (ch[0] > 46 ? 12 : 0) + (k % 4 === 2 && big ? 7 : k % 2 && big > 1 ? 12 : 0)), t, s * (big ? .8 : 2.4), 'triangle', .24)));
    if (big < 1) { hat(0); hat(2); hat(4); hat(6); return L; }
    kick(0); kick(4); if (big > 1) { kick(2); kick(6); } if (big > 3) kick(7); snare(2); snare(6); for (const k of [1, 3, 5, 7]) hat(k, .045); if (big > 2) for (let k = .5; k < 8; k++) hat(k, .022);
    if (big > 1) for (let i = 0; i < 16; i++) put(i / 2, t => tone(hz(ch[i % 3] + 24 + up), t, s * .4, 'thin', .022)); return L;
  }
  const now = f => { try { if (ac && ac.state === 'running' && on()) f(ac.currentTime); } catch {} };
  return {
    unlock, clock, melody, chord, bar, hz, get ready() { return !!ac; },
    volume() { if (ac) out.gain.setTargetAtTime(on() ? .8 : 0, ac.currentTime, .02); },
    // under water everything sounds dull, and the melody goes quiet until he is back up
    under(yes) { if (!ac) return; const t = ac.currentTime; low.frequency.cancelScheduledValues(t); low.frequency.setTargetAtTime(yes ? 420 : 18000, t, yes ? .03 : .18); leadBus.gain.setTargetAtTime(yes ? .25 : 1, t, .05); },
    // he lands: the note of the tune once more, as a bell
    pluck(m, best) { now(t => { const f = hz(m + 12); tone(f, t, .16, 'half', .07); if (best) { tone(f * 2, t + .03, .2, 'sine', .07); tone(f * 1.5, t + .06, .16, 'sine', .04); } tone(130, t, .06, 'sine', .2, bed, 60); }); },
    hop() { now(t => tone(320, t, .09, 'sine', .07, bed, 640)); }, splash() { now(t => { hiss(t, .5, 900, .3, 'bandpass'); hiss(t + .03, .3, 3000, .14); tone(420, t, .28, 'triangle', .14, bed, 70); }); }, crack() { now(t => { hiss(t, .06, 2600, .3, 'bandpass'); tone(300, t, .1, 'half', .08, bed, 90); }); },
    // the animals: short and soft, under the tune
    plip(up) { now(t => { hiss(t, up ? .12 : .22, up ? 2600 : 1300, up ? .05 : .09, 'bandpass'); tone(up ? 380 : 520, t, .1, 'sine', .05, bed, up ? 900 : 190); }); }, croak() { now(t => [0, .055, .15, .205].forEach((q, i) => tone(i < 2 ? 190 : 250, t + q, .045, 'half', .055, bed, i < 2 ? 230 : 330))); },
    boing() { now(t => tone(240, t, .11, 'triangle', .07, bed, 620)); },
    quack() { now(t => [0, .2, .34].forEach(q => tone(430, t + q, .1, 'thin', .05, bed, 290))); }, star() { now(t => [88, 91, 96, 100].forEach((m, i) => tone(hz(m), t + i * .07, .16, 'sine', .04))); },
    // the lotus throws him up, the turtle takes him along (d seconds)
    fling() { now(t => { tone(180, t, .5, 'triangle', .16, bed, 1100); hiss(t, .5, 1500, .1, 'bandpass'); [72, 76, 79, 84, 88, 91].forEach((m, i) => tone(hz(m), t + .04 + i * .055, .14, 'half', .055)); }); },
    ride(d) { now(t => { tone(150, t, .45, 'quarter', .1, bed, 620); hiss(t, d, 1100, .16, 'bandpass'); for (let i = 0; i < d * 9; i++) tone(hz([72, 76, 79, 84][i % 4] + 12 * (i >> 2 & 1)), t + .1 + i * .11, .08, 'thin', .045); }); },
    bubble() { now(t => [0, .09, .2].forEach((q, i) => tone(300 + i * 90, t + q, .07, 'sine', .08, bed, 620 + i * 120))); }, shake() { now(t => [0, .08, .16, .24].forEach(q => hiss(t + q, .06, 4200, .1))); }, petal(i) { now(t => tone(hz(72 + [0, 4, 7, 12, 16, 19][i % 6]), t, .09, 'sine', .07)); },
    end() { now(t => [67, 64, 60, 55].forEach((m, i) => tone(hz(m), t + i * .16, .3, 'quarter', .09))); },
  };
})();
