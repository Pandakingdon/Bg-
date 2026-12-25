window.Traffic = (() => {
  const M = MAP;
  const TS = M.tile;
  let env = { blocked: () => false, safe: (x, y) => ({ x, y }) };
  let state = 'roam';
  let shakeAmt = 0;
  let driving = null;
  let wallet = 200;
  let talkCool = 0;
  let vehicles = new Array();
  let animals = new Array();
  let walkers = new Array();
  let crowd = new Array();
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
      g.fillStyle = '#b3e5fc'; g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#111'; g.fillRect(3, 12, 4, 4); g.fillRect(15, 12, 4, 4);
    });
    sprites.car = mk(26, 16, g => {
      g.fillStyle = '#c62828'; g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#ef5350'; g.fillRect(5, 2, 14, 4);
      g.fillStyle = '#e3f2fd'; g.fillRect(7, 3, 10, 3);
      g.fillStyle = '#111'; g.fillRect(4, 12, 5, 4); g.fillRect(17, 12, 5, 4);
    });
    sprites.mycar = mk(26, 16, g => {
      g.fillStyle = '#f59e0b'; g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#fef3c7'; g.fillRect(5, 2, 14, 4);
      g.fillStyle = '#38bdf8'; g.fillRect(7, 3, 10, 3);
      g.fillStyle = '#111'; g.fillRect(4, 12, 5, 4); g.fillRect(17, 12, 5, 4);
    });
    sprites.bike = mk(16, 14, g => {
      g.fillStyle = '#1565c0'; g.fillRect(4, 4, 8, 5);
      g.fillStyle = '#f59e0b'; g.fillRect(6, 1, 4, 3);
      g.fillStyle = '#111'; g.fillRect(2, 9, 4, 4); g.fillRect(10, 9, 4, 4);
    });
    sprites.police = mk(26, 16, g => {
      g.fillStyle = '#fff'; g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#1565c0'; g.fillRect(1, 8, 24, 4);
      g.fillStyle = '#ff1744'; g.fillRect(9, 0, 4, 2);
      g.fillStyle = '#2979ff'; g.fillRect(13, 0, 4, 2);
      g.fillStyle = '#111'; g.fillRect(4, 12, 5, 4); g.fillRect(17, 12, 5, 4);
    });
    sprites.ambulance = mk(28, 17, g => {
      g.fillStyle = '#fff'; g.fillRect(1, 3, 26, 11);
      g.fillStyle = '#d32f2f'; g.fillRect(1, 10, 26, 2);
      g.fillRect(9, 5, 2, 5); g.fillRect(7, 7, 6, 2);
      g.fillStyle = '#111'; g.fillRect(4, 13, 5, 4); g.fillRect(19, 13, 5, 4);
    });
    sprites.person = mk(12, 16, g => {
      g.fillStyle = '#3e2723'; g.fillRect(4, 1, 4, 2);
      g.fillStyle = '#d7a98c'; g.fillRect(4, 3, 4, 3);
      g.fillStyle = '#e65100'; g.fillRect(3, 6, 6, 5);
      g.fillStyle = '#1a237e'; g.fillRect(3, 11, 2, 5); g.fillRect(7, 11, 2, 5);
    });
    sprites.cow = mk(18, 13, g => {
      g.fillStyle = '#efebe9'; g.fillRect(2, 4, 13, 6); g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#6d4c41'; g.fillRect(4, 5, 4, 3);
      g.fillRect(3, 10, 2, 3); g.fillRect(12, 10, 2, 3);
    });
    sprites.buffalo = mk(19, 14, g => {
      g.fillStyle = '#263238'; g.fillRect(2, 4, 14, 7); g.fillRect(14, 2, 4, 4);
      g.fillRect(3, 11, 2, 3); g.fillRect(13, 11, 2, 3);
    });
    sprites.dog = mk(12, 9, g => {
      g.fillStyle = '#a1662f'; g.fillRect(2, 3, 7, 4); g.fillRect(8, 1, 3, 3);
      g.fillRect(2, 7, 1, 2); g.fillRect(7, 7, 1, 2);
    });
  }

  function findMainRoadY() {
    let bestY = M.spawn.y - 3;
    let bestDist = 1e9;
    for (const r of M.roads) {
      if (r.type !== 'main') continue;
      for (let i = 1; i < r.pts.length; i++) {
        const y0 = r.pts[i - 1][1];
        const y1 = r.pts[i][1];
        if (Math.abs(y0 - y1) <= 2) {
          const mid = (y0 + y1) / 2;
          const d = Math.abs(mid - M.spawn.y);
          if (d < bestDist) {
            bestDist = d;
            bestY = mid;
          }
        }
      }
    }
    return bestY;
  }

  function showBox(hi, en, btns) {
    panel.innerHTML =
      '<div style="font-size:14px;font-weight:700;color:#ffe082;">' + hi + '</div>' +
      '<div style="font-size:11px;color:#d1d5db;margin:3px 0 8px;">' + en + ' (₹' + wallet + ')</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"></div>';
    btns.forEach(pair => {
      const b = document.createElement('button');
      b.textContent = pair[0];
      b.style.cssText = 'padding:6px 10px;background:#f5c542;color:#111;border:0;border-radius:6px;font-weight:700;cursor:pointer;';
      b.onclick = pair[1];
      panel.lastChild.appendChild(b);
    });
    panel.style.display = 'block';
  }

  function done() {
    panel.style.display = 'none';
    crowd = new Array();
    state = 'roam';
    talkCool = 10;
  }

  function crash(me) {
    state = 'ask';
    shakeAmt = 10;
    if (driving) {
      driving.parked = driving.kind === 'mycar';
      driving = null;
    }
    driveBtn.textContent = 'Drive';
    Sound.play('crash');
    const hi = 'भाई क्या हुआ, कोई दिक्कत तो नहीं हुई? एम्बुलेंस की ज़रूरत है?';
    const en = 'Brother what happened, are you okay? Need an ambulance?';
    Sound.say('crash_ask', [hi, en]);
    crowd = [
      { x: me.x - 1.4, y: me.y - 0.5 },
      { x: me.x + 1.4, y: me.y - 0.5 },
      { x: me.x - 1.1, y: me.y + 1.2 },
      { x: me.x + 1.1, y: me.y + 1.2 }
    ];
    showBox(hi, en, [
      ['हाँ (Ambulance)', () => {
        state = 'ambulance';
        Sound.play('siren');
        Sound.say('amb_go', ['एम्बुलेंस आ गई, अस्पताल ले जा रहे हैं।', 'Ambulance taking you to hospital.']);
        vehicles.push({ kind: 'ambulance', x: Math.max(2, me.x - 10), y: me.y, dir: 1, speed: 6, temp: true });
        setTimeout(() => {
          const s = env.safe(me.x, me.y);
          me.x = s.x;
          me.y = s.y;
          vehicles = vehicles.filter(v => !v.temp);
          done();
        }, 2500);
      }],
      ['नहीं (सब ठीक है)', () => {
        Sound.say('all_ok', ['अच्छा चलो, सब ठीक है! संभलकर चलो।', 'Okay good, all is fine! Drive safely.']);
        done();
      }]
    ]);
  }

  function openVendor() {
    const v = VENDORS[(Math.random() * VENDORS.length) | 0];
    state = 'vendor';
    Sound.say(v.id, [v.hi, v.en]);
    showBox(v.hi, v.en, [
      ['₹' + v.price + ' दो', () => {
        wallet = Math.max(0, wallet - v.price);
        Sound.say('paid', ['धन्यवाद भैया, सामान ले लीजिए!', 'Thank you brother, take it!']);
        done();
      }],
      ['भाव-ताव ₹' + v.low, () => {
        wallet = Math.max(0, wallet - v.low);
        Sound.say('bargain', ['चलो ठीक है भैया, ₹' + v.low + ' दे दो!', 'Alright brother, give ₹' + v.low + '!']);
        done();
      }],
      ['नहीं चाहिए', () => {
        Sound.say('skip', ['कोई बात नहीं भैया, फिर मिलेंगे!', 'No problem brother, see you again!']);
        done();
      }]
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
    driveBtn.style.cssText = 'position:fixed;right:14px;bottom:22px;z-index:9998;padding:10px 14px;background:#1b1f29;color:#ffe082;border:2px solid #f5c542;border-radius:8px;font-weight:700;cursor:pointer;';
    document.body.appendChild(driveBtn);

    const ry = findMainRoadY();
    const sx = M.spawn.x;

    vehicles = [
      { kind: 'mycar', x: sx + 2.5, y: M.spawn.y + 0.3, dir: 1, speed: 0, parked: true }
    ];

    const kinds = ['auto', 'bike', 'car', 'auto', 'police', 'bike', 'auto', 'car', 'auto', 'bike', 'auto', 'police', 'car', 'auto'];
    for (let i = 0; i < kinds.length; i++) {
      const goRight = i % 2 === 0;
      vehicles.push({
        kind: kinds[i],
        x: 3 + ((i * 8) % (M.cols - 6)),
        y: goRight ? ry - 0.9 : ry + 0.9,
        dir: goRight ? 1 : -1,
        speed: kinds[i] === 'bike' ? 6.2 : kinds[i] === 'car' ? 5.5 : 4.8,
        parked: false
      });
    }

    walkers = new Array();
    for (let i = 0; i < 16; i++) {
      walkers.push({
        x: 4 + ((i * 7) % (M.cols - 8)),
        y: ry + (i % 2 === 0 ? -2.9 : 2.9),
        dir: i % 3 === 0 ? -1 : 1,
        speed: 1.2 + (i % 3) * 0.25,
        vendor: i % 2 === 1
      });
    }

    const animalKinds = ['cow', 'dog', 'buffalo', 'dog', 'cow', 'buffalo', 'dog', 'cow', 'dog', 'buffalo'];
    animals = animalKinds.map((kind, i) => ({
      kind,
      x: 5 + ((i * 11) % (M.cols - 10)),
      y: ry + (i % 2 === 0 ? 3.35 : -3.35),
      dir: i % 2 === 0 ? 1 : -1,
      t: i * 0.8
    }));
  }

  function update(dt, me) {
    shakeAmt = Math.max(0, shakeAmt - dt * 22);
    talkCool = Math.max(0, talkCool - dt);

    driveBtn.onclick = () => {
      Sound.unlock();
      if (driving) {
        driving.parked = driving.kind === 'mycar';
        driving = null;
        driveBtn.textContent = 'Drive';
        return;
      }
      const near = vehicles.find(v => !v.temp && Math.hypot(v.x - me.x, v.y - me.y) < 3.8);
      if (near) {
        driving = near;
        driving.parked = false;
        me.x = driving.x;
