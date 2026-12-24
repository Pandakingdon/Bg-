window.Sound = (() => {
  let ctx = null;
  let muted = false;
  let capTimer = null;

  function unlock() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    if (window.speechSynthesis) window.speechSynthesis.getVoices();
  }

  function toggle() {
    muted = !muted;
    if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
    return muted;
  }

  function play(type) {
    if (muted) return;
    unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'horn') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(340, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (type === 'crash') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === 'siren') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.22);
      osc.frequency.setValueAtTime(660, now + 0.44);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.start(now);
      osc.stop(now + 0.7);
    } else if (type === 'splash' || type === 'snip') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(type === 'splash' ? 250 : 1200, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'splash' ? 90 : 520, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(784, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    }
  }

  function say(id, pair) {
    const [hi = '', en = ''] = Array.isArray(pair) ? pair : [pair, ''];
    const cap = document.getElementById('caption');
    if (cap) {
      const b = cap.querySelector('b');
      const span = cap.querySelector('span');
      if (b) b.textContent = hi;
      if (span) span.textContent = en;
      cap.style.display = 'block';
      cap.classList.add('on');
      clearTimeout(capTimer);
      capTimer = setTimeout(() => {
        cap.classList.remove('on');
        cap.style.display = 'none';
      }, 3800);
    }
    if (muted || !hi) return;
    const clip = new Audio(`audio/${id}.mp3`);
    clip.play().catch(() => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(hi);
      u.lang = 'hi-IN';
      const hiVoice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang && v.lang.toLowerCase().startsWith('hi'));
      if (hiVoice) u.voice = hiVoice;
      window.speechSynthesis.speak(u);
    });
  }

  return { unlock, toggle, play, say };
})();
