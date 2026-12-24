window.Traffic = (() => {
  const M = MAP;
  const TS = M.tile;
  let env = { blocked: () => false, safe: (x, y) => ({ x, y }) };

  const SELLERS = [
    { id: 'chai_hawker', price: 10, hi: 'चाय गरम! ₹10 में कुल्हड़ चाय ले लो भाई!', en: 'Hot kulhad tea for ₹10, brother!' },
    { id: 'pen_hawker', price: 15, hi: 'बढ़िया बॉल पेन ले लो भाई, सिर्फ ₹15!', en: 'Smooth ball pen, only ₹15!' },
    { id: 'cobbler', price: 30, hi: 'मोची हूँ भाई, चप्पल-जूता पॉलिश और सिलाई ₹30 में!', en: 'Cobbler here! Shoe polish and stitching for ₹30!' },
    { id: 'peanut', price: 20, hi: 'गरम भुनी मूंगफली ले लो, ₹20 की पुड़िया!', en: 'Roasted hot peanuts, ₹20 a packet!' },
    { id: 'balloon', price: 20, hi: 'रंग-बिरंगे गुब्बारे ले लो भाई, ₹20!', en: 'Colorful balloons, ₹20!' },
    { id: 'fruit', price: 40, hi: 'ताज़ा केला और अमरूद ले लो, ₹40 दर्जन!', en: 'Fresh bananas and guavas, ₹40!' },
    { id: 'gola', price: 20, hi: 'ठंडा-मीठा बर्फ़ का गोला खा लो, ₹20!', en: 'Sweet ice gola, ₹20!' },
    { id: 'chaat', price: 25, hi: 'चटपटी चाट और गोलगप्पे, ₹25 प्लेट!', en: 'Spicy chaat and golgappa, ₹25!' },
    { id: 'toy', price: 50, hi: 'बच्चों के लिए बांसुरी और खिलौना, ₹50!', en: 'Flute and toys for kids, ₹50!' },
    { id: 'veg_cart', price: 35, hi: 'ताज़ा आलू-प्याज़ और धनिया ले लो, ₹35!', en: 'Fresh potatoes, onions, and coriander, ₹35!' }
  ];

  let state = 'roam'; // roam | ask_amb | negotiate | rescue
  let timer = 0;
  let shakeAmt = 0;
  let money = 500;
  let driving = null;
  let hitVehicle = null;
  let vehicles = [];
  let animals = [];
  let walkers = [];
  let crowd = [];
  let activeSeller = null;
  let sellerIdx = 0;
  let nextSellerAt = 11;
  let greetCooldown = 0;
  let clock = 0;
  let sprites = {};
  let ui = {};

  function boxSprite(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawFn(g, w, h);
    return c;
  }

  function buildSprites() {
    sprites.auto = boxSprite(22, 16, (g) => {
      g.fillStyle = '#1b5e20';
      g.fillRect(1, 5, 20, 8);
      g.fillStyle = '#f9a825';
      g.fillRect(3, 1, 15, 6);
      g.fillStyle = '#b3e5fc';
      g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#111';
      g.fillRect(3, 12, 4, 4);
      g.fillRect(15, 12, 4, 4);
    });
    sprites.police = boxSprite(26, 16, (g) => {
      g.fillStyle = '#f5f5f5';
      g.fillRect(1, 5, 24, 8);
      g.fillStyle = '#1565c0';
      g.fillRect(1, 8, 24, 4);
      g.fillStyle = '#e3f2fd';
      g.fillRect(5, 2, 15, 4);
      g.fillStyle = '#ff1744';
      g.fillRect(9, 0, 4, 2);
      g.fillStyle = '#2979ff';
      g.fillRect(13, 0, 4, 2);
      g.fillStyle = '#111';
      g.fillRect(4, 12, 5, 4);
      g.fillRect(17, 12, 5, 4);
    });
    sprites.ambulance = boxSprite(28, 17, (g) => {
      g.fillStyle = '#ffffff';
      g.fillRect(1, 3, 26, 11);
      g.fillStyle = '#d32f2f';
      g.fillRect(1, 10, 26, 2);
      g.fillRect(9, 5, 2, 5);
      g.fillRect(7.5, 6.5, 5, 2);
      g.fillStyle = '#ff1744';
      g.fillRect(18, 1, 4, 2);
      g.fillStyle = '#111';
      g.fillRect(4, 13, 5, 4);
      g.fillRect(19, 13, 5, 4);
    });
    sprites.person = boxSprite(12, 16, (g) => {
      g.fillStyle = '#3e2723';
      g.fillRect(4, 1, 4, 2);
      g.fillStyle = '#d7a98c';
      g.fillRect(4, 3, 4, 3);
      g.fillStyle = '#e65100';
      g.fillRect(3, 6, 6, 5);
      g.fillStyle = '#1a237e';
      g.fillRect(3, 11, 2, 5);
      g.fillRect(7, 11, 2, 5);
    });
    sprites.vendor = boxSprite(13, 16, (g) => {
      g.fillStyle = '#fff59d';
      g.fillRect(3, 0, 6, 2);
      g.fillStyle = '#d7a98c';
      g.fillRect(4, 2, 4, 3);
      g.fillStyle = '#00897b';
      g.fillRect(3, 5, 6, 6);
      g.fillStyle = '#6d4c41';
      g.fillRect(9, 6, 4, 5);
      g.fillStyle = '#263238';
      g.fillRect(3, 11, 2, 5);
      g.fillRect(7, 11, 2, 5);
    });
    sprites.cow = boxSprite(18, 13, (g) => {
      g.fillStyle = '#efebe9';
      g.fillRect(2, 4, 13, 6);
      g.fillRect(13, 2, 4, 4);
      g.fillStyle = '#6d4c41';
      g.fillRect(4, 5, 4, 3);
      g.fillRect(3, 10, 2, 3);
      g.fillRect(12, 10, 2, 3);
    });
    sprites.buffalo = boxSprite(19, 14, (g) => {
      g.fillStyle = '#263238';
      g.fillRect(2, 4, 14, 7);
      g.fillRect(14, 2, 4, 4);
      g.fillRect(3, 11, 2, 3);
      g.fillRect(13, 11, 2, 3);
    });
    sprites.dog = boxSprite(12, 9, (g) => {
      g.fillStyle = '#a1662f';
      g.fillRect(2, 3, 7, 4);
      g.fillRect(8, 1, 3, 3);
      g.fillRect(2, 7, 1, 2);
      g.fillRect(7, 7, 1, 2);
    });
  }

  function ensureUI() {
    if (ui.panel) return;
    const wallet = document.createElement('div');
    wallet.style.cssText =
      'position:fixed;bottom:14px;right:14px;z-index:900;display:flex;gap:8px;align-items:center;font-family:monospace;';
    const cash = document.createElement('span');
    cash.style.cssText =
      'background:rgba(16,18,24,.9);color:#ffe082;border:2px solid #f5c542;padding:6px 10px;border-radius:6px;font-size:13px;';
    const driveBtn = document.createElement('button');
    driveBtn.style.cssText =
      'background:#1b5e20;color:#fff;border:2px solid #f5c542;padding:6px 10px;border-radius:6px;font-size:13px;cursor:pointer;';
    driveBtn.textContent = 'Drive (E)';
    wallet.append(cash, driveBtn);
    document.body.appendChild(wallet);

    const panel = document.createElement('div');
    panel.style.cssText =
      'position:fixed;bottom:64px;left:50%;transform:translateX(-50%);z-index:950;display:none;' +
      'background:rgba(16,18,24,.95);color:#fff;border:2px solid #f5c542;padding:10px 14px;border-radius:8px;' +
      'font-family:sans-serif;text-align:center;max-width:92vw;';
    const msg = document.createElement('div');
    msg.style.cssText = 'font-size:14px;margin-bottom:8px;color:#ffe082;';
    const btns = document.createElement('div');
    btns.style.cssText = 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap;';
    panel.append(msg, btns);
    document.body.appendChild(panel);

    ui = { cash, driveBtn, panel, msg, btns };
    refreshCash();
  }

  function refreshCash() {
    if (ui.cash) ui.cash.textContent = `₹${money}`;
  }

  function showChoices(text, list) {
    ensureUI();
    ui.msg.textContent = text;
    ui.btns.innerHTML = '';
    for (const item of list) {
      const b = document.createElement('button');
      b.textContent = item.label;
      b.style.cssText =
        'background:#263238;color:#fff;border:1px solid #f5c542;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:13px;';
      b.onclick = item.onClick;
      ui.btns.appendChild(b);
    }
    ui.panel.style.display = 'block';
  }

  function hideChoices() {
    if (ui.panel) ui.panel.style.display = 'none';
  }

  function spawnCrowd(me) {
    crowd = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return {
        x: me.x + Math.cos(a) * 5,
        y: me.y + Math.sin(a) * 5,
        tx: me.x + Math.cos(a) * 1.7,
        ty: me.y + Math.sin(a) * 1.7
      };
    });
  }

  function startCrash(v, me) {
    state = 'ask_amb';
    timer = 0;
    hitVehicle = v;
    shakeAmt = 10;
    if (driving === v) driving = null;
    Sound.play('crash');
    Sound.say('crash_ask', [
      'भाई क्या हुआ, क्या हुआ? कोई दिक्कत तो नहीं हुई? एम्बुलेंस की ज़रूरत है?',
      'Brother what happened? Are you hurt? Do you need emergency services?'
    ]);
    spawnCrowd(me);
    showChoices('एम्बुलेंस की ज़रूरत है? (Need emergency services?)', [
      {
        label: 'हाँ (Yes - Ambulance)',
        onClick: () => {
          state = 'rescue';
          timer = 0;
          hideChoices();
          Sound.play('siren');
          Sound.say('rescue', [
            'एम्बुलेंस आ गई है, अस्पताल ले चल रहे हैं।',
            'Emergency services arrived, taking you to the hospital.'
          ]);
          vehicles.push({
            kind: 'ambulance',
            x: Math.max(2, me.x - 12),
            y: me.y,
            dir: 1,
            speed: 5.5,
            temp: true
          });
        }
      },
      {
        label: 'नहीं (No - Settle)',
        onClick: () => {
          state = 'negotiate';
          Sound.say('settle', [
            'सब ठीक है, चलो नुकसान का हिसाब कर लो भाई।',
            'All okay, let us settle the repair money fairly.'
          ]);
          showChoices('नुकसान का पैसा तय करो (Negotiate settlement):', [
            { label: '₹50 दो', onClick: () => finishSettle(50, me) },
            { label: '₹100 दो', onClick: () => finishSettle(100, me) },
            {
              label: 'माफ़ करो भाई (₹0)',
              onClick: () => finishSettle(0, me)
            }
          ]);
        }
      }
    ]);
  }

  function finishSettle(cost, me) {
    money = Math.max(0, money - cost);
    refreshCash();
    hideChoices();
    crowd = [];
    hitVehicle = null;
    state = 'roam';
    const spot = env.safe(me.x, me.y);
    me.x = spot.x;
    me.y = spot.y;
    Sound.play('coin');
    Sound.say(
      'settled',
      cost > 0
        ? [`चलो ठीक है भाई, ₹${cost} में बात खत्म।`, `Fair enough brother, settled for ₹${cost}.`]
        : ['कोई बात नहीं भाई, ध्यान से चलाना।', 'No problem brother, drive carefully next time.']
    );
  }

  function toggleDrive(me) {
    if (state !== 'roam') return;
    if (driving) {
      const spot = env.safe(driving.x, driving.y + 1.4);
      me.x = spot.x;
      me.y = spot.y;
      driving = null;
      ui.driveBtn.textContent = 'Drive (E)';
      return;
    }
    const near = vehicles.find(
      (v) => !v.temp && Math.hypot(v.x - me.x, v.y - me.y) < 2.2
    );
    if (near) {
      driving = near;
      ui.driveBtn.textContent = 'Exit (E)';
      Sound.play('horn');
      Sound.say('drive_start', [
        'गाड़ी चालू हो गई, आराम से चलाना भाई!',
        'Vehicle started, drive safely brother!'
      ]);
    }
  }

  function init(cfg) {
