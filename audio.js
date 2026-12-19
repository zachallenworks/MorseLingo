/* MorseLingo — CW audio + interface sound effects (pure Web Audio, no files) */
(function () {
  'use strict';

  let ctx = null;
  let master = null;
  let cfg = { toneHz: 620, charWpm: 12, effWpm: 10, sfx: true };
  let active = null; // current CW playback
  let playSeq = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function configure(next = {}) {
    cfg = { ...cfg, ...next };
    if (cfg.effWpm > cfg.charWpm) cfg.effWpm = cfg.charWpm;
  }

  function getConfig() { return { ...cfg }; }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /** Turn a pattern like ".- -... / .-" into timed tone events. */
  function timeline(pattern, opts = {}) {
    const charWpm = clamp((cfg.charWpm || 12) * (opts.wpmScale || 1), 3, 40);
    const effWpm = clamp(Math.min((cfg.effWpm || cfg.charWpm || 12) * (opts.wpmScale || 1), charWpm), 3, 40);
    const unit = 1.2 / charWpm;
    const extraChar = Math.max(0, 1.2 / effWpm - 1.2 / charWpm);
    const interChar = 3 * unit + extraChar * 2.4;
    const wordGap = 7 * unit + extraChar * 2.4;
    const tokens = String(pattern || '').trim().split(/\s+/).filter(Boolean);
    const events = [];
    let cursor = 0;
    let letterIndex = 0;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token === '/' || token === '|') { cursor += wordGap - interChar; continue; }
      if (token === '/') continue;
      const chars = [...token];
      chars.forEach((ch, j) => {
        const dur = ch === '-' ? 3 * unit : unit;
        events.push({ start: cursor, dur, symbol: ch === '-' ? '-' : '.', letter: letterIndex, index: events.length });
        cursor += dur;
        if (j < chars.length - 1) cursor += unit;
      });
      letterIndex++;
      const next = tokens[i + 1];
      if (next && next !== '/' && next !== '|') cursor += interChar;
    }
    return { events, total: cursor, unit, interChar, wordGap, charWpm, effWpm };
  }

  function stop() {
    playSeq++;
    if (active) {
      const a = active;
      active = null;
      a.timers.forEach(t => clearTimeout(t));
      a.timers = [];
      try { if (a.osc) { a.osc.onended = null; a.osc.stop(); } } catch (e) {}
      try { if (a.gain) a.gain.disconnect(); } catch (e) {}
      try { a.onDone && a.onDone('stopped'); } catch (e) {}
    }
  }

  /**
   * Play a Morse pattern. Returns a Promise resolving 'done' | 'stopped' | 'error'.
   * options: { slow, wpmScale, onElement(ev), onEnd(ev), volume, toneHz }
   */
  function playPattern(pattern, options = {}) {
    stop();
    const c = ensure();
    if (!c) return Promise.resolve('error');
    const seq = ++playSeq;
    const scale = options.wpmScale || (options.slow ? 0.62 : 1);
    const tl = timeline(pattern, { wpmScale: scale });
    if (!tl.events.length) return Promise.resolve('done');
    const toneHz = clamp(options.toneHz || cfg.toneHz || 620, 200, 1400);
    const vol = options.volume == null ? 0.2 : options.volume;
    const lead = 0.08;
    const t0 = c.currentTime + lead;

    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = toneHz;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0, t0);
    tl.events.forEach(ev => {
      const s = t0 + ev.start;
      const e = s + ev.dur;
      const ramp = Math.min(0.006, ev.dur / 4);
      gain.gain.setValueAtTime(0, s);
      gain.gain.linearRampToValueAtTime(vol, s + ramp);
      gain.gain.setValueAtTime(vol, Math.max(s + ramp, e - ramp));
      gain.gain.linearRampToValueAtTime(0, e);
    });
    osc.connect(gain).connect(master || c.destination);
    osc.start(t0);
    osc.stop(t0 + tl.total + 0.08);

    return new Promise(resolve => {
      const timers = [];
      let finished = false;
      const done = (how) => {
        if (finished) return;
        finished = true;
        if (active && active.seq === seq) active = null;
        resolve(how);
      };
      const payload = { seq, timers, osc, gain, onDone: done, total: tl.total };
      active = payload;
      osc.onended = () => done('done');

      tl.events.forEach(ev => {
        timers.push(setTimeout(() => {
          if (playSeq !== seq) return;
          if (options.onElement) options.onElement(ev);
        }, (lead + ev.start) * 1000));
        timers.push(setTimeout(() => {
          if (playSeq !== seq) return;
          if (options.onEnd) options.onEnd(ev);
        }, (lead + ev.start + ev.dur) * 1000));
      });
      timers.push(setTimeout(() => done('done'), (lead + tl.total + 0.15) * 1000));
      if (options.onStart) {
        try { options.onStart({ duration: tl.total, eventCount: tl.events.length, timeline: tl }); } catch (e) {}
      }
    });
  }

  function isPlaying() { return !!active; }

  /* ---------------- interface sound effects ---------------- */

  function tone(freq, at, dur, type = 'sine', vol = 0.16, slideTo = null, dest = null) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + at;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.015, dur / 3));
    g.gain.setValueAtTime(vol, Math.max(t + 0.015, t + dur * 0.55));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(dest || master || c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  const SFX = {
    correct() {
      tone(659.25, 0, 0.11, 'triangle', 0.17);
      tone(987.77, 0.085, 0.2, 'triangle', 0.16);
      tone(1318.5, 0.17, 0.24, 'sine', 0.07);
    },
    wrong() {
      tone(246.94, 0, 0.16, 'triangle', 0.14, 220);
      tone(185, 0.13, 0.24, 'triangle', 0.13, 155);
    },
    complete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, i * 0.09, 0.3, 'triangle', 0.15);
        tone(f * 2, i * 0.09, 0.22, 'sine', 0.04);
      });
      tone(1567.98, 0.42, 0.5, 'sine', 0.09);
    },
    chest() {
      [783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => tone(f, i * 0.065, 0.26, 'triangle', 0.13));
    },
    purchase() {
      tone(1318.5, 0, 0.1, 'square', 0.05);
      tone(1760, 0.07, 0.2, 'triangle', 0.14);
      tone(2093, 0.13, 0.28, 'triangle', 0.1);
    },
    streak() {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.3, 'triangle', 0.13));
    },
    levelup() {
      [440, 554.37, 659.25, 880, 1108.7].forEach((f, i) => { tone(f, i * 0.075, 0.26, 'triangle', 0.13); });
    },
    keyDown() {
      tone(880, 0, 0.035, 'square', 0.045);
    },
    keyUp() {
      tone(440, 0, 0.025, 'sine', 0.04);
    },
    pop() {
      tone(700, 0, 0.05, 'sine', 0.07, 1000);
    }
  };

  function sfx(name) {
    if (!cfg.sfx) return;
    if (!SFX[name]) return;
    try { SFX[name](); } catch (e) {}
  }

  function unlock() { ensure(); }

  // Unlock audio on the first gesture anywhere.
  if (typeof document !== 'undefined') {
    const unlockOnce = () => { ensure(); document.removeEventListener('pointerdown', unlockOnce); document.removeEventListener('keydown', unlockOnce); };
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('keydown', unlockOnce);
  }

  window.MorseAudio = { configure, getConfig, playPattern, stop, isPlaying, sfx, unlock, timeline, ensure };
})();
