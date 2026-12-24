export const HINDI_LINES = {
  chai: { hi: "गरमा-गरम चाय! चाय ले लो भाई!", en: "Hot tea! Come get fresh tea, brother!", sfx: "bell" },
  barber: { hi: "आइए भैया, बाल-दाढ़ी बढ़िया बना देंगे!", en: "Come in brother, crisp haircut and shave!", sfx: "snip" },
  dhobi: { hi: "कपड़ा धुल रहा है, एकदम चकाचक!", en: "Washing clothes clean on the ghat stones!", sfx: "splash" },
  fish: { hi: "ताज़ी रोहू और कतला मछली ले लो!", en: "Fresh rohu and katla fish, come buy!", sfx: "splash" },
  samosa: { hi: "गरम समोसा और जलेबी तैयार है!", en: "Hot samosas and jalebi are ready!", sfx: "bell" },
  sabzi: { hi: "ताज़ी सब्ज़ी, आलू-प्याज़ ले लो!", en: "Fresh vegetables, potatoes and onions!", sfx: "bell" },
  kirana: { hi: "राशन, तेल, मसाला सब मिलेगा!", en: "Groceries, oil, and spices all here!", sfx: "bell" },
  tailor: { hi: "कुर्ता-पजामा की सिलाई एकदम फिट!", en: "Custom kurta-pajama stitching!", sfx: "snip" },
  cycle: { hi: "हवा भरवा लो, पंचर तुरंत बनेगा!", en: "Air refill and instant puncture repair!", sfx: "horn" },
  medical: { hi: "सही दवाई और प्राथमिक उपचार यहाँ है!", en: "Medicines and first aid available here!", sfx: "bell" },
  mobile: { hi: "रिचार्ज, चार्जर और घर का सामान!", en: "Mobile recharge, chargers, and hardware!", sfx: "bell" },
  paan: { hi: "मीठा बनारसी पान खाकर जाइए!", en: "Try a sweet paan before you go!", sfx: "bell" },
  are_baap_re: { hi: "अरे बाप रे! देखकर चलो भाई!", en: "Oh my goodness! Watch where you're walking, brother!", sfx: "crash" },
  crowd: { hi: "अरे पानी लाओ, भाई को चोट लगी!", en: "Bring water, brother got hurt!", sfx: "bell" },
  rescue: { hi: "एम्बुलेंस और पुलिस पहुँच गई है!", en: "The ambulance and police have arrived!", sfx: "siren" },
  recover: { hi: "अब आप ठीक हैं, फुटपाथ पर चलिए।", en: "You're okay now, walk on the footpath.", sfx: "bell" }
};

let ctx = null;
let muted = false;
let captionTimer = null;
const lastPlayed = new Map();

function ensureCaptionBar() {
  let bar = document.getElementById("bangaon-caption");
  if (bar) return bar;
  bar = document.createElement("div");
  bar.id = "bangaon-caption";
  bar.style.cssText =
    "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;" +
    "background:rgba(16,18,24,0.92);color:#fff;border:2px solid #f5c542;" +
    "padding:8px 14px;border-radius:8px;text-align:center;max-width:90vw;" +
    "font-family:sans-serif;pointer-events:none;display:none;";
  bar.innerHTML =
    '<div id="bangaon-cap-hi" style="font-size:16px;font-weight:700;color:#ffe082;"></div>' +
    '<div id="bangaon-cap-en" style="font-size:12px;color:#e5e7eb;margin-top:2px;"></div>';
  document.body.appendChild(bar);
  return bar;
}

export function unlockAudio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function setMuted(state) {
  muted = Boolean(state);
  if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
}

export function playSfx(type) {
  if (muted) return;
  unlockAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === "horn") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.setValueAtTime(340, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.start(now);
    osc.stop(now + 0.34);
  } else if (type === "crash") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.32);
  } else if (type === "siren") {
    osc.type = "square";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.25);
    osc.frequency.setValueAtTime(660, now + 0.5);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    osc.start(now);
    osc.stop(now + 0.8);
  } else if (type === "splash" || type === "snip") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(type === "splash" ? 260 : 1200, now);
    osc.frequency.exponentialRampToValueAtTime(type === "splash" ? 90 : 520, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(784, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.start(now);
    osc.stop(now + 0.36);
  }
}

export function triggerLine(id, cooldownMs = 7000) {
  const entry = HINDI_LINES[id];
  if (!entry) return;
  const now = Date.now();
  if (now - (lastPlayed.get(id) || 0) < cooldownMs) return;
  lastPlayed.set(id, now);

  const bar = ensureCaptionBar();
  document.getElementById("bangaon-cap-hi").textContent = entry.hi;
  document.getElementById("bangaon-cap-en").textContent = entry.en;
  bar.style.display = "block";
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { bar.style.display = "none"; }, 3800);

  if (muted) return;
  playSfx(entry.sfx);

  const clip = new Audio(`audio/${id}.mp3`);
  clip.play().catch(() => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(entry.hi);
    utter.lang = "hi-IN";
    const voices = window.speechSynthesis.getVoices();
    const hiVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("hi"));
    if (hiVoice) utter.voice = hiVoice;
    window.speechSynthesis.speak(utter);
  });
}
