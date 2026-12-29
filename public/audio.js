/* Tiny chiptune engine (square lead, triangle bass, noise), adapted from The Eight Limbs.
   Off by default; the choice is remembered on this device. */
(function () {
  const KEY = 'quest-sound';
  let AC = null, master = null, musicGain = null, sfxGain = null;
  let on = localStorage.getItem(KEY) === '1';
  let timer = null, step = 0, nextT = 0, pulseWave = null, noiseBuf = null;
  const listeners = [];

  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const parse = (s) => s.replace(/\|/g, ' ').trim().split(/\s+/).map((t) => {
    if (t === '.' || t === '-') return t;
    const m = /^([A-G]#?)(\d)$/.exec(t);
    return 12 * (+m[2] + 1) + NOTE[m[1]];
  });

  // "Long Road" — an original marching loop in G major
  const SONG = {
    bpm: 120,
    lead: parse(`G4 - B4 - D5 - B4 - | C5 - E5 - D5 - B4 - | A4 - C5 - B4 - G4 - | A4 - - - D4 - - - |
                 G4 - B4 - D5 - G5 - | F#5 - E5 - D5 - B4 - | C5 - A4 - B4 - G4 - | G4 - - - . . . . |
                 E5 - - - D5 - C5 - | B4 - - - A4 - G4 - | A4 - B4 - C5 - D5 - | E5 - D5 - - - . . |
                 E5 - - - D5 - C5 - | B4 - A4 - G4 - B4 - | A4 - F#4 - G4 - A4 - | G4 - - - - - . .`),
    bass: parse(`G2 . D3 . G2 . D3 . | C3 . G3 . G2 . D3 . | D3 . A3 . G2 . D3 . | D3 . A2 . D3 . A2 . |
                 G2 . D3 . G2 . D3 . | D3 . A3 . G2 . D3 . | C3 . G3 . G2 . D3 . | G2 . D3 . G2 . . . |
                 C3 . G3 . C3 . G3 . | G2 . D3 . G2 . D3 . | D3 . A3 . D3 . A3 . | C3 . G3 . D3 . . . |
                 C3 . G3 . C3 . G3 . | G2 . D3 . E3 . B2 . | D3 . A3 . D3 . A2 . | G2 . D3 . G2 . . .`),
    perc: 'k . h . s . h . k k h . s . h h'.split(' '),
  };

  function ensure() {
    if (AC) { if (AC.state !== 'running') AC.resume(); return true; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    master = AC.createGain(); master.gain.value = 0.8; master.connect(AC.destination);
    const delay = AC.createDelay(); delay.delayTime.value = 0.2;
    const fb = AC.createGain(); fb.gain.value = 0.18;
    musicGain = AC.createGain(); musicGain.gain.value = 0.45;
    musicGain.connect(master); musicGain.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(master);
    sfxGain = AC.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master);
    return true;
  }

  function pulse() {
    if (pulseWave) return pulseWave;
    const N = 32, re = new Float32Array(N), im = new Float32Array(N);
    for (let i = 1; i < N; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
    return (pulseWave = AC.createPeriodicWave(re, im));
  }

  function tone(dest, type, freq, t, dur, vol, opt = {}) {
    const o = AC.createOscillator(), g = AC.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulse()); else o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (opt.slide) o.frequency.exponentialRampToValueAtTime(opt.slide, t + dur);
    if (opt.vib) {
      const l = AC.createOscillator(), lg = AC.createGain();
      l.frequency.value = 5.5; lg.gain.value = freq * 0.012; l.connect(lg); lg.connect(o.frequency);
      l.start(t + 0.12); l.stop(t + dur + 0.05);
    }
    const a = opt.a ?? 0.008, r = opt.r ?? 0.06;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol * (opt.sus ?? 0.75), t + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dest, t, dur, vol, hp = 6000) {
    if (!noiseBuf) {
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
  }

  /* ---------- Henry's soundtrack (audio/theme.mp3, audio/levelup.mp3) ---------- */
  const files = {};
  function loadFile(name) {
    if (files[name] !== undefined) return files[name];
    return (files[name] = fetch(`/audio/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => new Promise((res, rej) => AC.decodeAudioData(b, res, rej)))
      .catch(() => null));
  }
  let themeOn = false, themeTimer = null, themeNodes = [];
  const XFADE = 1.0; // seconds of overlap between the end of the song and its restart
  function playThemeFrom(buf, t) {
    const src = AC.createBufferSource(), g = AC.createGain();
    src.buffer = buf; src.connect(g); g.connect(musicGain);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.05);
    const end = t + buf.duration;
    g.gain.setValueAtTime(1, end - XFADE); g.gain.linearRampToValueAtTime(0, end);
    src.start(t); src.stop(end + 0.05);
    themeNodes.push({ src, g });
    themeNodes = themeNodes.slice(-2);
    themeTimer = setTimeout(() => { if (themeOn) playThemeFrom(buf, end - XFADE); }, Math.max(0, (end - XFADE - AC.currentTime - 2) * 1000));
  }
  async function startTheme() {
    const buf = await loadFile('theme');
    if (!buf || !on) return false;
    if (themeOn) return true;
    themeOn = true;
    musicGain.gain.value = 0.9;
    playThemeFrom(buf, AC.currentTime + 0.05);
    return true;
  }
  function stopTheme() {
    themeOn = false; clearTimeout(themeTimer);
    themeNodes.forEach(({ src, g }) => { try { g.gain.setTargetAtTime(0, AC.currentTime, 0.15); src.stop(AC.currentTime + 0.8); } catch {} });
    themeNodes = [];
  }
  function duck(seconds) {
    if (!musicGain) return;
    const t = AC.currentTime;
    musicGain.gain.cancelScheduledValues(t);
    musicGain.gain.setTargetAtTime(0.2, t, 0.05);
    musicGain.gain.setTargetAtTime(themeOn ? 0.9 : 0.45, t + seconds, 0.3);
  }

  async function startMusic() {
    if (!ensure()) return;
    if (await startTheme()) return;
    startChiptune();
  }

  function startChiptune() {
    if (!ensure() || timer) return;
    step = 0; nextT = AC.currentTime + 0.15;
    const stepDur = 60 / SONG.bpm / 2;
    timer = setInterval(() => {
      while (nextT < AC.currentTime + 0.25) {
        const i = step % SONG.lead.length, t = nextT;
        const n = SONG.lead[i];
        if (typeof n === 'number') {
          let len = 1; while (SONG.lead[(i + len) % SONG.lead.length] === '-' && len < 16) len++;
          tone(musicGain, 'pulse', hz(n), t, stepDur * len * 0.92, 0.1, { vib: len > 2, r: 0.07 });
        }
        const b = SONG.bass[step % SONG.bass.length];
        if (typeof b === 'number') tone(musicGain, 'triangle', hz(b), t, stepDur * 0.9, 0.22, { r: 0.05 });
        const p = SONG.perc[step % SONG.perc.length];
        if (p === 'k') tone(musicGain, 'sine', 120, t, 0.12, 0.3, { slide: 45, a: 0.002, r: 0.1 });
        if (p === 's') noise(musicGain, t, 0.12, 0.07, 2500);
        if (p === 'h') noise(musicGain, t, 0.04, 0.03, 8000);
        step++; nextT += stepDur;
      }
    }, 60);
  }

  function stopMusic() { clearInterval(timer); timer = null; if (AC) stopTheme(); }

  async function playFile(name, fallback) {
    const buf = await loadFile(name);
    if (!buf) return fallback && fallback();
    duck(buf.duration);
    const src = AC.createBufferSource(); src.buffer = buf; src.connect(sfxGain); src.start();
  }

  const SFX = {
    select() { const t = AC.currentTime; tone(sfxGain, 'pulse', hz(88), t, 0.05, 0.08, { a: 0.001, r: 0.02 }); tone(sfxGain, 'pulse', hz(95), t + 0.06, 0.06, 0.08, { a: 0.001, r: 0.03 }); },
    swap() { const t = AC.currentTime; [83, 88, 95].forEach((n, i) => tone(sfxGain, 'pulse', hz(n), t + i * 0.05, i === 2 ? 0.14 : 0.05, 0.09, { a: 0.001, r: 0.04 })); },
    blip() { tone(sfxGain, 'pulse', hz(84), AC.currentTime, 0.03, 0.06, { a: 0.001, r: 0.01 }); },
    levelup() { playFile('levelup', chipLevelup); },
    chipLevelup() {
      const t = AC.currentTime;
      [[67, 0], [71, 0.1], [74, 0.2], [79, 0.3], [74, 0.45], [79, 0.55], [83, 0.7]].forEach(([n, d], i, arr) =>
        tone(sfxGain, 'pulse', hz(n), t + d, i === arr.length - 1 ? 0.9 : 0.12, 0.12, { vib: i === arr.length - 1 }));
      [[43, 0], [50, 0.3], [55, 0.7]].forEach(([n, d]) => tone(sfxGain, 'triangle', hz(n), t + d, 0.5, 0.22));
    },
    badge() {
      const t = AC.currentTime;
      [74, 78, 81, 86].forEach((n, i) => tone(sfxGain, 'pulse', hz(n), t + i * 0.07, i === 3 ? 0.4 : 0.1, 0.11, { vib: i === 3 }));
    },
  };

  function chipLevelup() { SFX.chipLevelup(); }

  window.Sound = {
    get on() { return on; },
    toggle() {
      on = !on; localStorage.setItem(KEY, on ? '1' : '0');
      if (on) startMusic(); else stopMusic();
      listeners.forEach((f) => f(on));
    },
    onChange(f) { listeners.push(f); },
    // call from any tap: browsers only allow audio after a user gesture
    wake() { if (on) startMusic(); },
    sfx(name) { if (on && ensure()) try { SFX[name](); } catch {} },
  };
  ['pointerup', 'keydown', 'touchend'].forEach((ev) => addEventListener(ev, () => window.Sound.wake(), { passive: true }));
})();
