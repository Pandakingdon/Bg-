window.Traffic = (() => {
  const M = MAP;
  const TS = M.tile;
  let env = { blocked: () => false, safe: (x, y) => ({ x, y }) };

  let state = 'roam'; // roam | hit | crowd | rescue
  let timer = 0;
  let shakeAmt = 0;
  let hitAuto = null;
  let crowd = [];
  let vehicles = [];
  let animals = [];
  let sprites = {};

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

  function init(cfg) {
    env = cfg || env;
    buildSprites();
    const main = M.roads.find((r) => r.type === 'main') || M.roads[0];
    const roadY = main ? main.pts[0][1] : Math.floor(M.rows / 2);

    vehicles = [
      { kind: 'auto', x: 18, y: roadY - 0.8, dir: 1, speed: 5.2, baseY: roadY - 0.8 },
      { kind: 'auto', x: 58, y: roadY + 0.8, dir: -1, speed: 4.8, baseY: roadY + 0.8 },
      { kind: 'auto', x: 88, y: roadY - 0.8, dir: 1, speed: 5.0, baseY: roadY - 0.8 },
      { kind: 'police', x: 42, y: roadY + 0.8, dir: -1, speed: 4.2, baseY: roadY + 0.8 }
    ];

    animals = [
      { kind: 'cow', x: 26, y: roadY + 3.2, dir: 1, t: 0 },
      { kind: 'dog', x: 34, y: roadY - 3.0, dir: -1, t: 1.2 },
      { kind: 'buffalo', x: 64, y: roadY + 3.4, dir: 1, t: 2.1 },
      { kind: 'dog', x: 76, y: roadY - 3.1, dir: 1, t: 0.5 }
    ];
  }

  function triggerCrash(v, me) {
    state = 'hit';
    timer = 0;
    hitAuto = v;
    shakeAmt = 10;
    me.x = Math.max(1, Math.min(M.cols - 1, me.x + v.dir * 1.1));
    me.y = Math.max(1, Math.min(M.rows - 1, me.y + (me.y < v.y ? -0.9 : 0.9)));
    Sound.play('crash');
    Sound.say('are_baap_re', [
      'अरे बाप रे! देखकर चलो भाई!',
      "Oh my goodness! Watch where you're walking, brother!"
    ]);
    crowd = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return {
        x: me.x + Math.cos(a) * 5,
        y: me.y + Math.sin(a) * 5,
        tx: me.x + Math.cos(a) * 1.6,
        ty: me.y + Math.sin(a) * 1.6
      };
    });
  }

  function update(dt, me) {
    shakeAmt = Math.max(0, shakeAmt - dt * 22);

    for (const a of animals) {
      a.t += dt;
      if (Math.sin(a.t * 0.9) > 0.35) {
        const nx = a.x + a.dir * dt * 0.65;
        if (!env.blocked(nx, a.y)) a.x = nx;
        else a.dir *= -1;
      }
    }

    if (state === 'roam') {
      for (const v of vehicles) {
        v.x += v.dir * v.speed * dt;
        if (v.x > M.cols - 2) v.x = 2;
        if (v.x < 2) v.x = M.cols - 2;
        if (v.kind === 'auto' && Math.abs(v.x - me.x) < 1.15 && Math.abs(v.y - me.y) < 0.72) {
          triggerCrash(v, me);
          break;
        }
      }
      return;
    }

    timer += dt;
    for (const c of crowd) {
      c.x += (c.tx - c.x) * Math.min(1, dt * 3);
      c.y += (c.ty - c.y) * Math.min(1, dt * 3);
    }

    if (state === 'hit' && timer > 2.2) {
      state = 'crowd';
      Sound.say('crowd', [
        'अरे पानी लाओ, भाई को चोट लगी!',
        'Bring water, brother got hurt!'
      ]);
    } else if (state === 'crowd' && timer > 4.6) {
      state = 'rescue';
      Sound.play('siren');
      Sound.say('rescue', [
        'एम्बुलेंस और पुलिस पहुँच गई है!',
        'The ambulance and police have arrived!'
      ]);
      vehicles.push({
        kind: 'ambulance',
        x: Math.max(2, me.x - 12),
        y: hitAuto ? hitAuto.y : me.y,
        dir: 1,
        speed: 5.5,
        temp: true
      });
    } else if (state === 'rescue') {
      const amb = vehicles.find((v) => v.temp);
      if (amb && Math.abs(amb.x - me.x) > 1.8) amb.x += amb.dir * amb.speed * dt;
      if (timer > 7.6) {
        const spot = env.safe(me.x, me.y);
        me.x = spot.x;
        me.y = spot.y;
        crowd = [];
        vehicles = vehicles.filter((v) => !v.temp);
        hitAuto = null;
        state = 'roam';
        Sound.say('recover', [
          'अब आप ठीक हैं, फुटपाथ पर चलिए।',
          "You're okay now, walk on the footpath."
        ]);
      }
    }
  }

  function drawables() {
    const out = [];
    for (const v of vehicles) {
      const img = sprites[v.kind];
      out.push({
        img,
        x: v.x * TS - img.width,
        y: v.y * TS - img.height * 2,
        base: v.y * TS,
        flip: v.dir < 0
      });
    }
    for (const a of animals) {
      const img = sprites[a.kind];
      out.push({
        img,
        x: a.x * TS - img.width,
        y: a.y * TS - img.height * 2,
        base: a.y * TS,
        flip: a.dir < 0
      });
    }
    for (const c of crowd) {
      const img = sprites.person;
      out.push({
        img,
        x: c.x * TS - img.width,
        y: c.y * TS - img.height * 2,
        base: c.y * TS,
        flip: false
      });
    }
    return out;
  }

  return {
    init,
    update,
    drawables,
    shake: () => shakeAmt,
    down: () => state !== 'roam',
    busy: () => state !== 'roam',
    blocks: (x, y) =>
      state !== 'roam' ||
      animals.some((a) => Math.hypot(a.x - x, a.y - y) < 0.55)
  };
})();
