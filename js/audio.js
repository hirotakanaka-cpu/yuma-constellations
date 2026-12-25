/**
 * ゆうまの ほしぞら たんけん — Web Audio ハープ/チェレスタ効果音 & 音声よみあげ
 */
(function () {
  'use strict';

  const STORAGE_KEY_MUTE = 'yuma_constellations_muted_v1';
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

  let ctx = null;
  let muted = false;
  let lastHoverAt = 0;

  try {
    muted = localStorage.getItem(STORAGE_KEY_MUTE) === '1';
  } catch (e) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, options) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const opts = options || {};
    const now = audioCtx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.55;
    const vol = opts.volume || 0.14;
    const type = opts.type || 'sine';

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(opts.endFreq, now + dur);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playCelesta(freq, delay, volume, duration) {
    playTone(freq, { type: 'sine', delay: delay, volume: volume, duration: duration });
    playTone(freq * 2, { type: 'triangle', delay: delay, volume: volume * 0.28, duration: duration * 0.55 });
  }

  function unlock() {
    ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      localStorage.setItem(STORAGE_KEY_MUTE, muted ? '1' : '0');
    } catch (e) {
      // ignore storage errors
    }
    if (muted) {
      stopSpeaking();
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function playStarHover() {
    const now = Date.now();
    if (now - lastHoverAt < 95) return;
    lastHoverAt = now;
    playTone(1396.91, { type: 'sine', volume: 0.035, duration: 0.18 });
  }

  function playStarSelect() {
    playCelesta(783.99, 0, 0.11, 0.34);
  }

  function playLineConnect(stepIndex) {
    const idx = Math.max(0, stepIndex | 0) % PENTATONIC.length;
    const freq = PENTATONIC[idx];
    playCelesta(freq, 0, 0.15, 0.65);
    playTone(freq * 1.5, { type: 'sine', delay: 0.03, volume: 0.05, duration: 0.4 });
  }

  function playWrongLine() {
    playTone(260, { type: 'triangle', endFreq: 215, volume: 0.08, duration: 0.24 });
  }

  function playConstellationComplete() {
    // 魔法のメジャー9th ハープアルペジオ
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    notes.forEach(function (f, i) {
      playCelesta(f, i * 0.095, 0.13, 1.15);
    });
    playTone(2093.0, { type: 'sine', delay: 0.56, volume: 0.06, duration: 1.2 });
  }

  function playShootingStar() {
    playTone(2093.0, { type: 'sine', endFreq: 659.25, volume: 0.09, duration: 0.58 });
    playCelesta(1318.51, 0.12, 0.07, 0.55);
  }

  function playAllComplete() {
    const fanfare = [
      { f: 523.25, d: 0.00, v: 0.14, len: 0.35 },
      { f: 659.25, d: 0.12, v: 0.14, len: 0.35 },
      { f: 783.99, d: 0.24, v: 0.14, len: 0.35 },
      { f: 1046.5, d: 0.38, v: 0.18, len: 0.9 },
      { f: 1318.51, d: 0.52, v: 0.14, len: 0.9 },
      { f: 1567.98, d: 0.66, v: 0.16, len: 1.35 }
    ];
    fanfare.forEach(function (n) {
      playCelesta(n.f, n.d, n.v, n.len);
    });
  }

  function playQuizAnswer(isCorrect) {
    if (isCorrect) {
      playCelesta(659.25, 0, 0.13, 0.35);
      playCelesta(987.77, 0.1, 0.14, 0.55);
    } else {
      playWrongLine();
    }
  }

  function isSpeechSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function stopSpeaking() {
    if (!isSpeechSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  }

  function speak(text, onEnd) {
    if (!isSpeechSupported() || muted || !text) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = 0.96;
      utter.pitch = 1.08;

      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const jaVoice = voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('ja') === 0; });
      if (jaVoice) {
        utter.voice = jaVoice;
      }

      if (typeof onEnd === 'function') {
        utter.onend = onEnd;
        utter.onerror = onEnd;
      }
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
  }

  window.HoshizoraAudio = {
    unlock: unlock,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    playStarHover: playStarHover,
    playStarSelect: playStarSelect,
    playLineConnect: playLineConnect,
    playWrongLine: playWrongLine,
    playConstellationComplete: playConstellationComplete,
    playShootingStar: playShootingStar,
    playAllComplete: playAllComplete,
    playQuizAnswer: playQuizAnswer,
    isSpeechSupported: isSpeechSupported,
    speak: speak,
    stopSpeaking: stopSpeaking
  };
})();
