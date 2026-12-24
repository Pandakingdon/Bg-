window.Traffic = (() => {
  const M = MAP;
  const TS = M.tile;
  let env = { blocked: () => false, safe: (x, y) => ({ x, y }) };
  let state = 'roam';
  let shakeAmt = 0;
  let driving = null;
  let wallet = 200;
  let nextMeet = 9;
  let greetCool = 0;
  let vehicles = [];
  let animals = [];
  let walkers = [];
  let crowd = [];
  const sprites = {};
  let panel = null;
  let driveBtn = null;

  const VENDORS = [
    { id: 'v_chai', price: 10, low: 5, hi: 'गरमा-गरम चाय ले लो भाई, ₹10!', en: 'Hot tea brother, ₹10!' },
    { id: 'v_pen', price: 20, low: 10, hi: 'बॉल पेन और कॉपी ले लो, ₹20!', en: 'Pen and notebook, ₹20!' },
    { id: 'v_mochi', price: 30, low: 15, hi: 'मोची हूँ भैया, जूता-चप्पल सिलाई ₹30!', en: 'Cobbler here, shoe repair ₹30!' },
    { id: 'v_fruit', price: 40, low: 25, hi: 'ताज़ा अमरूद और केला ले लो, ₹40!', en: 'Fresh guava and bananas, ₹40!' },
    { id: 'v_chana', price: 15, low: 10, hi: 'चटपटा चना जोर गरम, ₹15!', en: 'Spicy roasted chana, ₹15!' },
    { id: 'v_bangle', price: 50, low: 30, hi: 'चूड़ी-बिंदी का सेट, ₹50!', en: 'Bangles and bindi set, ₹50!' }
  ];

  function mk(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    fn(g);
    return c;
  }

  function initSprites() {
    sprites.auto = mk(22, 16, g => {
      g.fillStyle = '#1b5e20'; g.fillRect(1, 5, 20, 8);
      g.fillStyle = '#f9a825'; g.fillRect(3, 1, 15, 6);
      g.fillStyle = '#111'; g.fillRect(3, 12, 4, 4); g.fillRect(15, 12, 4, 4);
    });
    sprites.police = mk(26, 16, g => {
      g.fillStyle = '#fff'; g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#1565c0'; g.fillRect(1, 8, 24, 4);
      g.fillStyle = '#ff1744'; g.fillRect(9, 0, 4, 2);
      g.fillStyle = '#2979ff'; g.fillRect(13, 0, 4, 2);
    });
    sprites.person = mk(12, 16, g => {
      g.fillStyle = '#d7a98c'; g.fillRect(4, 3, 4, 3);
      g.fillStyle = '#e65100'; g.fillRect(3, 6, 6, 5);
      g.fillStyle = '#1a237e'; g.fillRect(3, 11, 2, 5); g.fillRect(7, 11, 2, 5);
    });
    sprites.cow = mk(18, 13, g => {
      g.fillStyle = '#efebe9'; g.fillRect(2, 4, 13, 6); g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#6d4c41'; g.fillRect(4, 5, 4, 3);
    });
    sprites.buffalo = mk(19, 14, g => {
      g.fillStyle = '#263238'; g.fillRect(2, 4, 14, 7); g.fillRect(14, 2, 4, 4);
    });
    sprites.dog = mk(12, 9, g => {
      g.fillStyle = '#a1662f'; g.fillRect(2, 3, 7, 4); g.fillRect(8, 1, 3, 3);
    });
  }

  function showBox(hi, en, btns) {
    panel.innerHTML =
      '<div style="font-size:14px;font-weight:700;color:#ffe082;">' + hi + '</div>' +
      '<div style="font-size:11px;color:#d1d5db;margin:3px 0 8px;">' + en + ' (₹' + wallet + ')</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"></div>';
    btns.forEach(pair => {
      const b = document.createElement('button');
      b.textContent = pair[0];
      b.style.cssText = 'padding:6px 10px;background:#f5c542;color:#111;border:0;border-radius:6px;font-weight:700;';
      b.onclick = pair[1];
      panel.lastChild.appendChild(b);
    });
    panel.style.display = 'block';
  }

  function done() {
    panel.style.display = 'none';
    crowd = [];
    state = 'roam';
  }

  function crash(me) {
    state = 'ask';
    shakeAmt = 10;
    driving = null;
    driveBtn.textContent = 'Drive';
    Sound.play('crash');
    const hi = 'भाई क्या हुआ, कोई दिक्कत तो नहीं हुई? एम्बुलेंस की ज़रूरत है?';
    const en = 'Brother are you okay? Need an ambulance?';
    Sound.say('crash_ask', [hi, en]);
    crowd = [{ x: me.x - 1.3, y: me.y }, { x: me.x + 1.3, y: me.y }, { x: me.x, y: me.y + 1.2 }];
    showBox(hi, en, [
      ['हाँ (Ambulance)', () => {
        state = 'ambulance';
        Sound.play('siren');
        Sound.say('amb_go', ['एम्बुलेंस आ गई, अस्पताल ले जा रहे हैं।', 'Ambulance taking you to hospital.']);
        setTimeout(() => {
          const s = env.safe(me.x, me.y);
          me.x = s.x;
          me.y = s.y;
          done();
        }, 2400);
      }],
      ['नहीं (सब ठीक है)', () => {
        Sound.say('all_ok', ['चलो सब ठीक है! संभलकर चलो।', 'Good, all is fine! Walk safely.']);
        done();
      }]
    ]);
  }

  function vendor(me) {
    const v = VENDORS[(Math.random() * VENDORS.length) | 0];
    state = 'vendor';
    Sound.say(v.id, [v.hi, v.en]);
    crowd = [{ x: me.x + 1.2, y: me.y }];
    showBox(v.hi, v.en, [
      ['₹' + v.price + ' दो', () => { wallet = Math.max(0, wallet - v.price); done(); }],
      ['भाव-ताव ₹' + v.low, () => { wallet = Math.max(0, wallet - v.low); done(); }],
      ['नहीं', done]
    ]);
  }

  function init(cfg) {
    env = cfg || env;
    initSprites();
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(15,18,24,0.95);color:#fff;border:2px solid #f5c542;border-radius:8px;padding:10px 14px;text-align:center;display:none;max-width:92vw;';
    document.body.appendChild(panel);
    driveBtn = document.createElement('button');
    driveBtn.textContent = 'Drive';
    driveBtn.style.cssText = 'position:fixed;right:14px;bottom:22px;z-index:9998;padding:10px 14px;background:#1b1f29;color:#ffe082;border:2px solid #f5c542;border-radius:8px;font-weight:700;';
    document.body.appendChild(driveBtn);
    const main = M.roads.find(r => r.type === 'main') || M.roads[0];
    const ry = main ? main.pts[0][1] : 44;
    vehicles = [
      { kind: 'auto', x: 18, y: ry - 0.8, dir: 1, speed: 5 },
      { kind: 'auto', x: 58, y: ry + 0.8, dir: -1, speed: 4.6 },
      { kind: 'police', x: 42, y: ry + 0.8, dir: -1, speed: 4.2 }
    ];
    animals = [
      { kind: 'cow', x: 26, y: ry + 3.2, dir: 1 },
      { kind: 'dog', x: 34, y: ry - 3.0, dir: -1 },
      { kind: 'buffalo', x: 64, y: ry + 3.4, dir: 1 }
    ];
    walkers = [
      { x: 22, y: ry + 3.0, dir: 1 },
      { x: 48, y: ry - 3.0, dir: -1 }
    ];
  }

  function update(dt, me) {
    shakeAmt = Math.max(0, shakeAmt - dt * 22);
    greetCool = Math.max(0, greetCool - dt);
    driveBtn.onclick = () => {
      if (driving) { driving = null; driveBtn.textContent = 'Drive'; return; }
      const near = vehicles.find(v => Math.hypot(v.x - me.x, v.y - me.y) < 3.5);
      if (near) { driving = near; driveBtn.textContent = 'Exit'; Sound.play('horn'); }
      else Sound.say('no_car', ['गाड़ी के पास जाकर Drive दबाइए।', 'Stand near an auto and tap Drive.']);
    };
    walkers.forEach(w => {
      w.x += w.dir * dt * 1.4;
      if (w.x > M.cols - 3 || w.x < 3) w.dir *= -1;
      if (state === 'roam' && greetCool <= 0 && Math.hypot(w.x - me.x, w.y - me.y) < 1.6) {
        greetCool = 9;
        Sound.say('hello_bhai', ['हैलो भाई! कहाँ जा रहे हो?', 'Hello brother! Where are you going?']);
      }
    });
    if (state !== 'roam') return;
    if (driving) {
      driving.x = me.x;
      driving.y = me.y;
      driving.dir = me.dir === 'left' ? -1 : 1;
      if (vehicles.some(v => v !== driving && Math.abs(v.x - me.x) < 1.1 && Math.abs(v.y - me.y) < 0.75)) crash(me);
      return;
    }
    for (const v of vehicles) {
      v.x += v.dir * v.speed * dt;
      if (v.x > M.cols - 2) v.x = 2;
      if (v.x < 2) v.x = M.cols - 2;
      if (v.kind === 'auto' && Math.abs(v.x - me.x) < 1.1 && Math.abs(v.y - me.y) < 0.7) return crash(me);
    }
    nextMeet -= dt;
    if (nextMeet <= 0) {
      nextMeet = 18 + Math.random() * 14;
      vendor(me);
    }
  }

  function drawables() {
    const out = [];
    vehicles.forEach(v => {
      const img = sprites[v.kind];
      out.push({ img, x: v.x * TS - img.width, y: v.y * TS - img.height * 2, base: v.y * TS, flip: v.dir < 0 });
    });
    animals.forEach(a => {
      const img = sprites[a.kind];
      out.push({ img, x: a.x * TS - img.width, y: a.y * TS - img.height * 2, base: a.y * TS, flip: a.dir < 0 });
    });
    walkers.concat(crowd).forEach(w => {
      const img = sprites.person;
      out.push({ img, x: w.x * TS - img.width, y: w.y * TS - img.height * 2, base: w.y * TS, flip: (w.dir || 1) < 0 });
    });
    return out;
  }

  return {
    init,
    update,
    drawables,
    shake: () => shakeAmt,
    down: () => state === 'ask' || state === 'ambulance',
    busy: () => state !== 'roam',
    blocks: (x, y) => state !== 'roam' || (!driving && animals.some(a => Math.hypot(a.x - x, a.y - y) < 0.55))
  };
})();
