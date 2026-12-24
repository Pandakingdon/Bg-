window.Traffic = (() => {
  const M = MAP;
  const TS = M.tile;
  let env = { blocked: () => false, safe: (x, y) => ({ x, y }) };

  let state = 'roam'; // roam | ask | ambulance | vendor
  let shakeAmt = 0;
  let driving = null;
  let wallet = 200;
  let nextMeet = 9;
  let greetCool = 0;
  let vehicles = [];
  let animals = [];
  let walkers = [];
  let crowd = [];
  let sprites = {};
  let panel = null;
  let driveBtn = null;

  const VENDORS = [
    { id: 'v_chai', price: 10, low: 5, hi: 'गरमा-गरम चाय ले लो भाई, ₹10 कप!', en: 'Hot tea brother, ₹10 a cup!' },
    { id: 'v_pen', price: 20, low: 10, hi: 'बढ़िया बॉल पेन और कॉपी ले लो, ₹20!', en: 'Good ball pen and notebook, ₹20!' },
    { id: 'v_mochi', price: 30, low: 15, hi: 'मोची हूँ भैया, चप्पल-जूता सिलाई ₹30!', en: 'Cobbler here brother, shoe stitching ₹30!' },
    { id: 'v_fruit', price: 40, low: 25, hi: 'ताज़ा अमरूद और केला ले लो, ₹40!', en: 'Fresh guava and bananas, ₹40!' },
    { id: 'v_balloon', price: 15, low: 10, hi: 'रंगीन गुब्बारे और खिलौने, ₹15!', en: 'Colorful balloons and toys, ₹15!' },
    { id: 'v_bangle', price: 50, low: 30, hi: 'चूड़ी और बिंदी का सेट, ₹50 में!', en: 'Bangles and bindi set for ₹50!' },
    { id: 'v_chana', price: 15, low: 10, hi: 'चटपटा चना जोर गरम, ₹15 पुड़िया!', en: 'Spicy roasted chana snack, ₹15!' },
    { id: 'v_knife', price: 25, low: 15, hi: 'चाकू-कैंची धार करवा लो भैया, ₹25!', en: 'Knife and scissor sharpening, ₹25!' }
  ];

  function boxSprite(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    fn(g);
    return c;
  }

  function buildSprites() {
    sprites.auto = boxSprite(22, 16, (g) => {
      g.fillStyle = '#1b5e20'; g.fillRect(1, 5, 20, 8);
      g.fillStyle = '#f9a825'; g.fillRect(3, 1, 15, 6);
      g.fillStyle = '#b3e5fc'; g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#111'; g.fillRect(3, 12, 4, 4); g.fillRect(15, 12, 4, 4);
    });
    sprites.police = boxSprite(26, 16, (g) => {
      g.fillStyle = '#f5f5f5'; g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#1565c0'; g.fillRect(1, 8, 24, 4);
      g.fillStyle = '#ff1744'; g.fillRect(9, 0, 4, 2);
      g.fillStyle = '#2979ff'; g.fillRect(13, 0, 4, 2);
      g.fillStyle = '#111'; g.fillRect(4, 12, 5, 4); g.fillRect(17, 12, 5, 4);
    });
    sprites.ambulance = boxSprite(28, 17, (g) => {
      g.fillStyle = '#fff'; g.fillRect(1, 3, 26, 11);
      g.fillStyle = '#d32f2f'; g.fillRect(1, 10, 26, 2);
      g.fillRect(9, 5, 2, 5); g.fillRect(7, 7, 6, 2);
      g.fillStyle = '#111'; g.fillRect(4, 13, 5, 4); g.fillRect(19, 13, 5, 4);
    });
    sprites.person = boxSprite(12, 16, (g) => {
      g.fillStyle = '#3e2723'; g.fillRect(4, 1, 4, 2);
      g.fillStyle = '#d7a98c'; g.fillRect(4, 3, 4, 3);
      g.fillStyle = '#e65100'; g.fillRect(3, 6, 6, 5);
      g.fillStyle = '#1a237e'; g.fillRect(3, 11, 2, 5); g.fillRect(7, 11, 2, 5);
    });
    sprites.cow = boxSprite(18, 13, (g) => {
      g.fillStyle = '#efebe9'; g.fillRect(2, 4, 13, 6); g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#6d4c41'; g.fillRect(4, 5, 4, 3);
      g.fillRect(3, 10, 2, 3); g.fillRect(12, 10, 2, 3);
    });
    sprites.buffalo = boxSprite(19, 14, (g) => {
      g.fillStyle = '#263238'; g.fillRect(2, 4, 14, 7); g.fillRect(14, 2, 4, 4);
      g.fillRect(3, 11, 2, 3); g.fillRect(13, 11, 2, 3);
    });
    sprites.dog = boxSprite(12, 9, (g) => {
      g.fillStyle = '#a1662f'; g.fillRect(2, 3, 7, 4); g.fillRect(8, 1, 3, 3);
      g.fillRect(2, 7, 1, 2); g.fillRect(7, 7, 1, 2);
    });
  }

  function ensureUi() {
    if (!panel) {
      panel = document.createElement('div');
      panel.style.cssText =
        'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9999;' +
        'background:rgba(15,18,24,0.95);color:#fff;border:2px solid #f5c542;border-radius:8px;' +
        'padding:10px 14px;text-align:center;font-family:sans-serif;display:none;max-width:92vw;';
      document.body.appendChild(panel);
    }
    if (!driveBtn) {
      driveBtn = document.createElement('button');
      driveBtn.style.cssText =
        'position:fixed;right:14px;bottom:22px;z-index:9998;padding:10px 14px;' +
        'background:#1b1f29;color:#ffe082;border:2px solid #f5c542;border-radius:8px;' +
        'font-weight:700;cursor:pointer;';
      driveBtn.textContent = 'Drive';
      document.body.appendChild(driveBtn);
    }
  }

  function showChoices(hiText, enText, buttons) {
    ensureUi();
    panel.innerHTML =
      `<div style="font-size:14px;font-weight:700;color:#ffe082;">${hiText}</div>` +
      `<div style="font-size:11px;color:#d1d5db;margin:3px 0 8px;">${enText} (₹${wallet})</div>` +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"></div>';
    const row = panel.lastChild;
    buttons.forEach(([label, fn]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText =
        'padding:6px 10px;background:#f5c542;color:#111;border:none;border-radius:6px;font-weight:700;cursor:pointer;';
      b.onclick = fn;
      row.appendChild(b);
    });
    panel.style.display = 'block';
  }

  function closePanel() {
    if (panel) panel.style.display = 'none';
    crowd = [];
    state = 'roam';
  }

  function openCrashChoice(me) {
    state = 'ask';
    shakeAmt = 10;
    driving = null;
    driveBtn.textContent = 'Drive';
    Sound.play('crash');
    const hi = 'भाई क्या हुआ, कोई दिक्कत तो नहीं हुई? एम्बुलेंस की ज़रूरत है?';
    const en = 'Brother what happened, are you okay? Do you need an ambulance?';
    Sound.say('crash_ask', [hi, en]);
    crowd = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return { x: me.x + Math.cos(a) * 1.5, y: me.y + Math.sin(a) * 1.5 };
    });
    showChoices(hi, en, [
      ['हाँ (Ambulance)', () => {
        state = 'ambulance';
        Sound.play('siren');
        Sound.say('amb_go', ['एम्बुलेंस आ गई, अस्पताल ले जा रहे हैं।', 'Ambulance arrived, taking you to hospital.']);
        setTimeout(() => {
          const spot = env.safe(me.x, me.y);
          me.x = spot.x;
          me.y = spot.y;
          closePanel();
        }, 2600);
      }],
      ['नहीं (सब ठीक है)', () => {
        Sound.say('all_ok', ['अच्छा चलो, सब ठीक है! संभलकर चलो।', 'Okay good, everything is fine! Go safely.']);
        closePanel();
      }]
    ]);
  }

  function openVendor(me) {
    const v = VENDORS[(Math.random() * VENDORS.length) | 0];
    state = 'vendor';
    Sound.say(v.id, [v.hi, v.en]);
    crowd = [{ x: me.x + 1.2, y: me.y }];
    showChoices(v.hi, v.en, [
      [`₹${v.price} दो`, () => {
        wallet = Math.max(0, wallet - v.price);
        Sound.say('paid', ['धन्यवाद भैया, सामान ले लीजिए!', 'Thank you brother, take your item!']);
        closePanel();
      }],
      [`भाव-ताव (₹${v.low})`, () => {
        wallet = Math.max(0, wallet - v.low);
        Sound.say('bargain', [`चलो ठीक है भैया, ₹${v.low} ही दे दो!`, `Alright brother, give ₹${v.low}!`]);
        closePanel();
      }],
      ['अभी नहीं', () => {
        Sound.say('skip', ['कोई बात नहीं भैया, फिर मिलेंगे!', 'No problem brother, see you again!']);
        closePanel();
      }]
    ]);
  }

  function init(cfg) {
    env = cfg || env;
    buildSprites();
    ensureUi();
    const main = M.roads.find((r) => r.type === 'main') || M.roads[0];
    const roadY = main ? main.pts[0][1] : Math.floor(M.rows / 2);

    vehicles = [
      { kind: 'auto', x: 18, y: roadY - 0.8, dir: 1, speed: 5.0 },
      { kind: 'auto', x: 58, y: roadY + 0.8, dir: -1, speed: 4.6 },
      { kind: 'auto', x: 88, y: roadY - 0.8, dir: 1, speed: 4.8 },
      { kind: 'police', x: 42, y: roadY + 0.8, dir: -1, speed: 4.2 }
    ];
    animals = [
      { kind: 'cow', x: 26, y: roadY + 3.2, dir: 1, t: 0 },
      { kind: 'dog', x: 34, y: roadY - 3.0, dir: -1, t: 1.2 },
      { kind: 'buffalo', x: 64, y: roadY + 3.4, dir: 1, t: 2.1 }
    ];
    walkers = [
      { x: 22, y: roadY + 3.0, dir: 1 },
      { x: 48, y: roadY - 3.0, dir: -1 },
      { x: 74, y: roadY + 3.0, dir: -1 }
    ];
  }

  function update(dt, me) {
    shakeAmt = Math.max(0, shakeAmt - dt * 22);
    greetCool = Math.max(0, greetCool - dt);

    driveBtn.onclick = () => {
      if (driving) {
        driving = null;
        driveBtn.textContent = 'Drive';
        return;
      }
      const near = vehicles.find((v) => Math.hypot(v.x - me.x, v.y - me.y) < 3.2);
      if (near) {
        driving = near;
        driveBtn.textContent = 'Exit';
        Sound.play('horn');
      } else {
        Sound.say('no_car', ['गाड़ी के पास जाकर Drive दबाइए।', 'Walk near an auto or car and tap Drive.']);
      }
    };

    for (const a of animals) {
      a.t += dt;
      if (Math.sin(a.t * 0.9) > 0.35) {
        const nx = a.x + a.dir * dt * 0.6;
        if (!env.blocked(nx, a.y)) a.x = nx;
        else a.dir *= -1;
      }
    }

    for (const w of walkers) {
      w.x += w.dir * dt * 1.4;
      if (w.x > M.cols - 3 || w.x < 3) w.dir *= -1;
      if (state === 'roam' && greetCool <= 0 && Math.hypot(w.x - me.x, w.y - me.y) < 1.6) {
        greetCool = 9;
        Sound.say('hello_bhai', ['हैलो भाई! कहाँ जा रहे हो?', 'Hello brother! Where are you heading?']);
      }
    }

    if (state !== 'roam') return;

    if (driving) {
      driving.x = me.x;
      driving.y = me.y;
      driving.dir = me.dir === 'left' ? -1 : 1;
      const hitOther = vehicles.find(
        (v) => v !== driving && Math.abs(v.x - me.x) < 1.1 && Math.abs(v.y - me.y) < 0.75
      );
      if (hitOther) openCrashChoice(me);
      return;
    }

    for (const v of vehicles) {
      v.x += v.dir * v.speed * dt;
      if (v.x > M.cols - 2) v.x = 2;
      if (v.x < 2) v.x = M.cols - 2;

      if (v.kind === 'auto' && Math.abs(v.x - me.x) < 1.1 && Math.abs(v.y - me.y) < 0.7) {
        openCrashChoice(me);
        return;
      }
    }

    nextMeet -= dt;
