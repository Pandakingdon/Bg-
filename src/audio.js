window.Sound = (() => {
  const BGM_URL = 'https://catbox.moe';
  let ctx = null;
  let muted = false;
  let capTimer = null;
  let bgm = null;

  function ensureBgm() {
    if (bgm) return bgm;
    bgm = document.createElement('audio');
    bgm.src = BGM_URL;
    bgm.loop = true;
    bgm.preload = 'auto';
    bgm.volume = 0.25;
    bgm.setAttribute('playsinline', '');
    document.body.appendChild(bgm);
    return bgm;
  }

  function startBgm() {
    if (muted) return;
    const m = ensureBgm();
    if (m.paused) {
      m.play().catch(() => {});
    }
  }

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    if (window.speechSynthesis) window.speechSynthesis.getVoices();
    startBgm();
  }

  document.addEventListener('pointerdown', startBgm, { passive: true });
  document.addEventListener('keydown', startBgm, { passive: true });

  function toggle() {
    muted = !muted;
    if (bgm) bgm.muted = muted;
    if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
    if (!muted) startBgm();
    return muted;
  }

  function play(type) {
    if (muted) return;
    unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    if (type === 'horn') {
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(420, now);
      o.frequency.setValueAtTime(340, now + 0.14);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    } else if (type === 'crash') {
      o.type = 'triangle';
      o.frequency.setValueAtTime(140, now);
      o.frequency.exponentialRampToValueAtTime(38, now + 0.28);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    } else if (type === 'siren') {
      o.type = 'square';
      o.frequency.setValueAtTime(660, now);
      o.frequency.setValueAtTime(880, now + 0.22);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    } else {
      o.type = 'sine';
      o.frequency.setValueAtTime(type === 'splash' ? 240 : 784, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    }
    o.start(now);
    o.stop(now + 0.66);
  }

  function say(id, pair) {
    const hi = Array.isArray(pair) ? pair[0] : String(pair || '');
    const en = Array.isArray(pair) ? pair[1] : '';
    const cap = document.getElementById('caption');
    if (cap) {
      const b = cap.querySelector('b');
      const s = cap.querySelector('span');
      if (b) b.textContent = hi;
      if (s) s.textContent = en;
      cap.style.display = 'block';
      cap.classList.add('on');
      clearTimeout(capTimer);
      capTimer = setTimeout(() => {
        cap.classList.remove('on');
        cap.style.display = 'none';
      }, 4200);
    }
    if (muted || !hi) return;
    if (bgm) bgm.volume = 0.1;
    const restore = () => { if (bgm) bgm.volume = 0.25; };
    const clip = new Audio('audio/' + id + '.mp3');
    clip.onended = restore;
    clip.play().catch(() => {
      if (!window.speechSynthesis) return restore();
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(hi);
      u.lang = 'hi-IN';
      u.onend = restore;
      u.onerror = restore;
      const v = window.speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith('hi'));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    });
  }

  return { unlock, toggle, play, say };
})();
