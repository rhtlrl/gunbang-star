// 건빵 우주대작전: 건빵이 별사탕을 쏘아 잠꾸러기 학용품을 깨우는 게임

// ★ 마음대로 바꿔볼 수 있는 숫자
const GAME = {
  lives: 3,          // 목숨
  shotEvery: 0.28,   // 별사탕 쏘는 간격(초). 작을수록 빨리 쏨
  shotSpeed: 480,    // 별사탕 빠르기
  enemyShot: 150,    // 적이 쏘는 잉크 빠르기
  diveEvery: 2.4,    // 적이 내려오는 간격(초)
  bossStage: 3,      // 몇 단계마다 대장이 나올까 (알람시계, 책가방, 0점 시험지 차례로)
  milkChance: 0.09,  // 우유(세 발 쏘기)가 나올 확률
  shieldChance: 0.05, // 사탕 방패가 나올 확률
  waveChance: 0.04,  // 사이다(화면의 적 모두 맞히기)가 나올 확률
  friendChance: 0.04 // 꼬마 건빵 친구(양옆에서 같이 쏨)가 나올 확률
};

const Game = (() => {
  const W = 360;
  let cv, c, H = 560, run = false, last = 0, frame = 0, onScore = () => {};
  let mode = 'ready', t = 0, stage = 1, score = 0, best = 0, lives = 3, msg = 0;
  let me, shots, inks, foes, bits, items, stars, diveIn, fireIn, safe, power, sound = true, audio = null;
  let pops = [], combo = 0, comboT = 0, shake = 0, friend = 0;
  let shield = 0, flash = 0, dress = null, picture = null;
  const keys = {}; let rich = false, w3 = null; const tell = (n, d) => { if (rich && World3D.host === w3.host) World3D.stage.fx(n, d); };
  const rnd = (a, b) => a + Math.random() * (b - a);

  // 소리
  function beep(from, to, long, kind = 'square', loud = .04) {
    if (!sound || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime;
    o.type = kind; o.frequency.setValueAtTime(from, n); o.frequency.exponentialRampToValueAtTime(to, n + long);
    g.gain.setValueAtTime(loud, n); g.gain.exponentialRampToValueAtTime(.0001, n + long);
    o.connect(g).connect(audio.destination); o.start(n); o.stop(n + long);
  }
  function wakeSound() {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  }

  // 단계 만들기
  function makeStage() {
    foes = []; inks = []; shots = []; items = [];
    diveIn = 2.5; msg = 1.6; flash = 0;
    if (stage % GAME.bossStage === 0) {
      const hp = 24 + stage * 4;
      foes.push({ kind: 'boss', look: ['clock', 'bag', 'test'][(stage / GAME.bossStage - 1) % 3], hx: W / 2, hy: 105, x: W / 2, y: -80, r: 40, hp, full: hp, state: 'enter', wait: 0, a: 0, shoot: 1.5 });
      return;
    }
    const rows = Math.min(5, 2 + Math.ceil(stage / 2)), kinds = ['clock', 'pencil', 'eraser'];
    for (let r = 0; r < rows; r++) for (let i = 0; i < 6; i++) {
      const kind = r === 0 ? 'clock' : stage > 3 && r === 1 ? 'ruler' : kinds[1 + (r % 2)];
      foes.push({ kind, hx: 60 + i * 48, hy: 62 + r * 40, x: i < 3 ? -40 : W + 40, y: 150, r: 15, hp: kind === 'clock' || kind === 'ruler' ? 2 : 1, state: 'enter', wait: r * .35 + (i % 3) * .12, a: 0 });
    }
  }
  function restart() {
    stage = 1; score = 0; lives = GAME.lives; power = 0; shield = 0; safe = 2; fireIn = 0; bits = []; pops = []; combo = comboT = shake = friend = 0;
    me = { x: W / 2, y: H - 58, r: 13 };
    mode = 'play'; makeStage();
  }
  function boom(x, y, color, n = 10) {
    if (rich) return tell('boom', { x, y, color, n });
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(40, 160); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.3, .6), color }); }
  }
  function ink(x, y, vx, vy) { inks.push({ x, y, vx, vy, r: 5 }); }
  function hurt() {
    if (safe > 0) return;
    if (shield > 0) { shield = 0; safe = 1.2; boom(me.x, me.y, '#9fe3ff', 16); beep(700, 300, .2, 'triangle', .07); return; }
    lives--; safe = 2.2; power = 0; friend = 0; shake = 9; tell('shake', 9); boom(me.x, me.y, '#e2ab62', 18); beep(300, 60, .5, 'sawtooth', .06);
    if (lives > 0) return;
    mode = 'over';
    if (score > best) { best = score; try { localStorage.setItem('game-best', best); } catch {} }
    document.dispatchEvent(new CustomEvent('app:game', { detail: score }));
    t = 0;
  }

  function step(dt) {
    t += dt;
    stars.forEach(s => { s.y += s.v * dt; if (s.y > H) { s.y = 0; s.x = rnd(0, W); } });
    bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; });
    bits = bits.filter(b => b.life > 0);
    if (mode !== 'play') return;
    pops.forEach(p => { p.life -= dt; p.y -= 34 * dt; }); pops = pops.filter(p => p.life > 0); shake = Math.max(0, shake - dt * 20); friend = Math.max(0, friend - dt); comboT -= dt; if (comboT <= 0) combo = 0;
    msg -= dt; flash -= dt; safe -= dt; power -= dt; fireIn -= dt;

    const go = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
    me.x = Math.min(W - 18, Math.max(18, me.x + go * 260 * dt));

    if (fireIn <= 0) {
      fireIn = GAME.shotEvery;
      (power > 0 ? [-12, 0, 12] : [0]).forEach(d => shots.push({ x: me.x + d, y: me.y - 20, vx: d * 4 }));
      if (friend > 0) [-34, 34].forEach(d => shots.push({ x: me.x + d, y: me.y - 4, vx: 0 }));
      beep(880, 440, .06, 'square', .012);
    }
    shots.forEach(s => { s.y -= GAME.shotSpeed * dt; s.x += s.vx * dt; });

    // 적 움직이기
    const sway = Math.sin(t * 1.1) * 22, fast = 1 + Math.min(1, stage * .07);
    foes.forEach(f => {
      const homeX = f.hx + sway * (f.kind === 'boss' ? 4 : 1), homeY = f.hy + Math.sin(t * 2 + f.hx) * 3;
      if (f.state === 'enter') {
        f.wait -= dt; if (f.wait > 0) return;
        f.a = Math.min(1, f.a + dt * .9);
        f.x += (homeX - f.x) * Math.min(1, dt * 4 * f.a + .002); f.y += (homeY - f.y) * Math.min(1, dt * 4 * f.a + .002);
        if (Math.hypot(homeX - f.x, homeY - f.y) < 4) f.state = 'home';
      } else if (f.state === 'home') { f.x = homeX; f.y = homeY; }
      else if (f.state === 'dive') {
        f.a += dt; f.y += 165 * fast * dt;
        f.x += (Math.cos(f.a * 4) * (f.kind === 'ruler' ? 210 : 95) + Math.sign(me.x - f.x) * 35) * dt;
        f.x = Math.min(W - 15, Math.max(15, f.x));
        if (!f.shot && f.y > 190) { f.shot = true; ink(f.x, f.y + 12, (me.x - f.x) * .35, GAME.enemyShot * fast); }
        if (f.y > H + 30) { f.y = -30; f.a = 0; f.state = 'enter'; f.wait = 0; }
      }
      if (f.kind === 'boss' && f.state === 'home') {
        f.shoot -= dt;
        if (f.shoot <= 0) { f.shoot = Math.max(.9, 1.7 - stage * .05); (f.look === 'bag' ? [-110, -55, 0, 55, 110] : f.look === 'test' ? [(me.x - f.x) * .5, (me.x - f.x) * .5 + 45] : [-70, 0, 70]).forEach(v => ink(f.x, f.y + 38, v, GAME.enemyShot * (f.look === 'test' ? 1.35 : 1))); }
      }
      if (mode === 'play' && Math.hypot(f.x - me.x, f.y - me.y) < f.r + me.r - 4 && safe <= 0) { if (f.kind !== 'boss') f.hp = 0; hurt(); }
    });
    if (mode !== 'play') return;
    diveIn -= dt;
    if (diveIn <= 0) {
      diveIn = Math.max(.8, GAME.diveEvery - stage * .12);
      const ready = foes.filter(f => f.state === 'home' && f.kind !== 'boss');
      if (ready.length) { const f = ready[Math.floor(Math.random() * ready.length)]; f.state = 'dive'; f.a = 0; f.shot = false; }
    }

    // 맞았는지 보기
    const beat = f => {
      combo++; comboT = 1.3; const got = (f.kind === 'boss' ? 1000 : (f.kind === 'clock' || f.kind === 'ruler' ? 150 : 100) * (f.state === 'dive' ? 2 : 1)) + Math.min(10, combo - 1) * 20; score += got;
      pops.push({ x: f.x, y: f.y - 14, w: '+' + got, life: .8, size: f.kind === 'boss' ? 26 : 14 }); if (combo >= 5 && combo % 5 === 0) pops.push({ x: W / 2, y: H * .5, w: combo + '연속!', life: 1, size: 28 }); if (f.kind === 'boss') { shake = 14; tell('shake', 14); }
      boom(f.x, f.y, '#ffd35c', f.kind === 'boss' ? 50 : 10); beep(260, 720, .16, 'triangle', .07);
      const luck = Math.random(), a = GAME.milkChance, b = a + GAME.shieldChance, c = b + GAME.waveChance, d = c + GAME.friendChance;
      const kind = f.kind === 'boss' || luck < a ? 'milk' : luck < b ? 'shield' : luck < c ? 'wave' : luck < d ? 'friend' : '';
      if (kind) items.push({ x: f.x, y: f.y, kind });
    };
    shots.forEach(s => foes.forEach(f => {
      if (s.hit || f.hp <= 0 || Math.hypot(f.x - s.x, f.y - s.y) > f.r + 6) return;
      s.hit = true; f.hp--; f.flash = .1;
      if (f.hp > 0) beep(500, 300, .05); else beat(f);
    }));
    foes.forEach(f => { if (f.flash > 0) f.flash -= dt; });
    foes = foes.filter(f => f.hp > 0);
    shots = shots.filter(s => !s.hit && s.y > -10);
    inks.forEach(i => { i.x += i.vx * dt; i.y += i.vy * dt; if (Math.hypot(i.x - me.x, i.y - me.y) < i.r + me.r - 3 && safe <= 0) { i.y = H + 99; hurt(); } });
    inks = inks.filter(i => i.y < H + 10 && i.x > -10 && i.x < W + 10);
    items.forEach(i => { i.y += 95 * dt; if (Math.hypot(i.x - me.x, i.y - me.y) < 26) { i.y = H + 99; score += 50;
      if (i.kind === 'milk') power = 8;
      else if (i.kind === 'shield') shield = 1;
      else if (i.kind === 'friend') friend = 12;
      else { flash = .35; tell('wave'); inks = []; foes.forEach(f => { if (f.state !== 'enter' || f.y > 0) { f.hp -= f.kind === 'boss' ? 8 : 2; f.flash = .1; if (f.hp <= 0) beat(f); } }); foes = foes.filter(f => f.hp > 0); }
      beep(520, 1040, .25, 'triangle', .08); } });
    items = items.filter(i => i.y < H + 20);
    if (!foes.length && mode === 'play') { stage++; makeStage(); beep(440, 880, .4, 'triangle', .08); }
  }

  // 그리기
  const round = (x, y, w, h, r, fill, line) => {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 2; c.stroke(); }
  };
  const dot = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = fill; c.fill(); };
  function candy(x, y, r, fill, spin = 0) {
    c.beginPath();
    for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.2832, q = r * (1 + .2 * Math.cos(a * 8)); c.lineTo(x + q * Math.cos(a + spin), y + q * Math.sin(a + spin)); }
    c.fillStyle = fill; c.fill();
  }
  function face(y, sleepy) {
    c.strokeStyle = '#3a2412'; c.lineWidth = 1.8; c.lineCap = 'round';
    if (sleepy) { c.beginPath(); c.moveTo(-8, y); c.lineTo(-3, y); c.moveTo(3, y); c.lineTo(8, y); c.stroke(); dot(0, y + 5, 1.8, '#3a2412'); }
    else { dot(-5, y, 2.2, '#3a2412'); dot(5, y, 2.2, '#3a2412'); c.beginPath(); c.arc(0, y + 3, 3.5, .3, 2.8); c.stroke(); }
  }
  const paint = shapes => (shapes || []).forEach(([d, fill, line, wide]) => {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = wide || 1.5; c.stroke(p); }
  });
  function drawMe() {
    if (safe > 0 && Math.floor(t * 12) % 2) return;
    const look = dress ? dress() : {};
    c.save(); c.translate(me.x, me.y);
    paint(look.cape);
    c.beginPath(); c.moveTo(-6, 15); c.lineTo(0, 24 + Math.sin(t * 40) * 5); c.lineTo(6, 15); c.fillStyle = '#ff9d5c'; c.fill();
    c.beginPath(); c.moveTo(-13, 2); c.lineTo(-24, 16); c.lineTo(-10, 14); c.moveTo(13, 2); c.lineTo(24, 16); c.lineTo(10, 14); c.fillStyle = look.ship || '#d9634c'; c.fill();
    round(-15, -15, 30, 30, 7, '#e2ab62', '#7a4a1e'); face(-2, false);
    paint(look.eyes); paint(look.hat);
    if (power > 0) { c.beginPath(); c.arc(0, 0, 27, 0, 6.3); c.strokeStyle = '#ffffff88'; c.lineWidth = 2; c.stroke(); }
    if (shield > 0) { c.beginPath(); c.arc(0, 0, 31, 0, 6.3); c.fillStyle = '#9fe3ff33'; c.fill(); c.strokeStyle = '#9fe3ff'; c.lineWidth = 3; c.stroke(); }
    c.restore();
  }
  function drawFoe(f) {
    c.save(); c.translate(f.x, f.y);
    if (f.kind === 'boss') c.scale(2.6, 2.6);
    if (f.flash > 0) c.globalAlpha = .55;
    if (f.kind === 'eraser' && picture) {
      c.beginPath(); c.arc(0, 0, 16, 0, 6.3); c.save(); c.clip(); c.drawImage(picture, -16, -16, 32, 32); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    } else if (f.kind === 'ruler') {
      c.rotate(Math.sin(t * 3) * .25); round(-8, -18, 16, 34, 3, '#ff9ebb', '#8a2346'); c.beginPath(); for (let y = -13; y < 14; y += 5) { c.moveTo(-8, y); c.lineTo(-4, y); } c.strokeStyle = '#8a2346'; c.lineWidth = 1.2; c.stroke(); face(-4, true);
    } else if (f.look === 'bag') {
      round(-7, -19, 14, 9, 4, '#0000', '#2b4a8f'); round(-15, -14, 30, 29, 7, '#4f7fe0', '#22386b'); round(-10, 4, 20, 9, 3, '#7fa6f5', '#22386b'); face(-5, false);
    } else if (f.look === 'test') {
      round(-13, -16, 26, 32, 2, '#fff', '#5b678c'); c.beginPath(); c.arc(0, 8, 5, 0, 6.3); c.strokeStyle = '#e0342f'; c.lineWidth = 2; c.stroke(); face(-6, false);
    } else if (f.kind === 'pencil') {
      c.beginPath(); c.moveTo(-9, 6); c.lineTo(0, 18); c.lineTo(9, 6); c.fillStyle = '#ffe9c4'; c.fill(); dot(0, 15, 2.2, '#3a2412');
      round(-9, -14, 18, 21, 3, '#7fd8a0', '#2f7a4c'); face(-4, true);
    } else if (f.kind === 'eraser') {
      round(-15, -10, 30, 21, 5, '#fff', '#5b678c'); round(-15, 3, 30, 8, 3, '#6fa8ff'); face(-4, true);
    } else {
      dot(-9, -12, 5, '#d9634c'); dot(9, -12, 5, '#d9634c'); dot(0, 0, 15, '#7a2d1e'); dot(0, 0, 12.5, '#fff3dc'); face(-2, f.kind !== 'boss');
      if (f.kind === 'boss') { c.beginPath(); c.moveTo(-9, -7); c.lineTo(-3, -5); c.moveTo(9, -7); c.lineTo(3, -5); c.strokeStyle = '#3a2412'; c.stroke(); }
    }
    c.restore();
    if (f.kind === 'boss') { round(W / 2 - 80, 40, 160, 8, 4, '#ffffff33'); if (f.hp > 0) round(W / 2 - 80, 40, Math.max(8, 160 * f.hp / f.full), 8, 4, '#ff9ebb'); }
  }
  const label = (w, x, y, size, color) => { c.font = `400 ${size}px Jua, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#141c38'; c.lineWidth = size / 4; c.strokeText(w, x, y); c.fillStyle = color; c.fillText(w, x, y); };
  // ★ 단계마다 바뀌는 우주: 하늘 위, 하늘 아래, 성운, 행성, 행성 무늬
  const SPACES = [['#101a44', '#2c3f86', '#5b7be055', '#7fb4f0', '#5d94d6'], ['#24103f', '#57307f', '#e06fc055', '#f0a45f', '#d9853c'], ['#062c33', '#17616a', '#4fe0b055', '#8fe0a0', '#5fbf7a'], ['#33101f', '#7a2f45', '#ff9d5c55', '#ff7f7f', '#d95a5a'], ['#0b0f2b', '#3a3f7c', '#ffd35c44', '#ffe27a', '#e0b84a']];
  function space() {
    const p = SPACES[(mode === 'ready' ? 0 : stage - 1) % SPACES.length], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    [[.2, .3, 150], [.85, .62, 170], [.35, .95, 140]].forEach(([x, y, r], i) => { const a = x * W + Math.sin(t * .1 + i) * 20, b = y * H, n = c.createRadialGradient(a, b, 0, a, b, r); n.addColorStop(0, p[2]); n.addColorStop(1, p[2].slice(0, 7) + '00'); c.fillStyle = n; c.fillRect(a - r, b - r, r * 2, r * 2); });
    const y = (t * 7 + H * .2) % (H + 260) - 130, x = W * (stage % 2 ? .84 : .14), R = 46; c.save(); c.globalAlpha = .75; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fillStyle = p[3]; c.fill(); c.clip(); c.fillStyle = p[4]; [-22, 2, 26].forEach((d, i) => { c.beginPath(); c.ellipse(x + 8 - i * 6, y + d, 50, 6 + i * 2, -.2, 0, 6.3); c.fill(); }); c.fillStyle = '#0003'; c.beginPath(); c.arc(x + 20, y + 14, R + 8, 0, 6.3); c.arc(x - 12, y - 10, R, 0, 6.3, true); c.fill(); c.restore();
    if (stage % 2 === 0 || mode === 'ready') { c.save(); c.globalAlpha = .7; c.translate(x, y); c.rotate(-.3); c.beginPath(); c.ellipse(0, 0, R * 1.7, 11, 0, -.35, 3.5); c.strokeStyle = '#ffe9c4'; c.lineWidth = 5; c.stroke(); c.restore(); }
    stars.forEach((s, i) => { c.globalAlpha = s.v > 40 ? .95 : .3 + .4 * Math.abs(Math.sin(t * 2 + i)); c.beginPath(); c.arc(s.x, s.y, s.v > 55 ? 1.7 : 1.1, 0, 6.3); c.fillStyle = '#fff'; c.fill(); }); c.globalAlpha = 1;
  }
  function text(words, y, size, color = '#fff') {
    label(words, W / 2, y, size + 2, color);
  }
  function draw() {
    const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); if (rich) c.clearRect(0, 0, W, H); if (w3) w3.flip.style.display = mode === 'play' ? 'none' : '';
    if (shake && !rich) c.translate(rnd(-1, 1) * shake, rnd(-1, 1) * shake);
    if (!rich) space();
    if (mode !== 'ready') {
      if (flash > 0) { c.fillStyle = 'rgba(159,227,255,' + flash + ')'; c.fillRect(0, 0, W, H); }
      if (!rich) { items.forEach(i => {
        if (i.kind === 'shield') { candy(i.x, i.y, 9, '#9fe3ff', t); dot(i.x, i.y, 4, '#fff'); return; }
        if (i.kind === 'wave') { round(i.x - 7, i.y - 10, 14, 22, 4, '#7fd8a0', '#2f7a4c'); round(i.x - 3, i.y - 15, 6, 5, 1, '#fff', '#2f7a4c'); return; }
        if (i.kind === 'friend') { c.save(); c.translate(i.x, i.y); c.scale(.62, .62); round(-15, -15, 30, 30, 7, '#ffc98a', '#7a4a1e'); face(-2, false); c.restore(); return; }
        round(i.x - 9, i.y - 8, 18, 20, 3, '#fff', '#6fa8ff'); c.beginPath(); c.moveTo(i.x - 9, i.y - 8); c.lineTo(i.x, i.y - 16); c.lineTo(i.x + 9, i.y - 8); c.fillStyle = '#6fa8ff'; c.fill(); });
      shots.forEach(s => { c.fillStyle = '#ffd35c33'; c.beginPath(); c.ellipse(s.x, s.y + 7, 5, 14, 0, 0, 6.3); c.fill(); candy(s.x, s.y, 5.5, '#ffe27a', t * 6); });
      inks.forEach(i => { dot(i.x, i.y, i.r + 5, '#a05cff44'); dot(i.x, i.y, i.r + 1.5, '#ffffff'); dot(i.x, i.y, i.r, '#a05cff'); });
      foes.forEach(drawFoe);
      if (mode === 'play') drawMe();
      bits.forEach(b => { c.globalAlpha = Math.min(1, b.life * 3); dot(b.x, b.y, 3, b.color); c.globalAlpha = 1; });
      if (mode === 'play' && friend > 0 && (friend > 2 || Math.floor(t * 8) % 2)) [-34, 34].forEach(d => { c.save(); c.translate(me.x + d, me.y + 8 + Math.sin(t * 5 + d) * 3); c.scale(.55, .55); round(-15, -15, 30, 30, 7, '#ffc98a', '#7a4a1e'); face(-2, false); c.restore(); }); }
      else { const f = foes.find(f => f.kind === 'boss'); if (f) { round(W / 2 - 90, 40, 180, 11, 5, '#ffffff33'); if (f.hp > 0) round(W / 2 - 90, 40, Math.max(10, 180 * f.hp / f.full), 11, 5, '#ff7fa5'); } }
      pops.forEach(p => { c.globalAlpha = Math.min(1, p.life * 3); const q = rich && p.size < 28 && World3D.stage.map(p.x, p.y); label(p.w, q ? q[0] * W : p.x, q ? q[1] * H : p.y, p.size, '#ffe27a'); }); c.globalAlpha = 1;
      c.font = '400 17px Jua, sans-serif'; c.fillStyle = '#fff';
      c.textAlign = 'left'; c.fillText('⭐ ' + score.toLocaleString(), 10, 24);
      c.textAlign = 'center'; c.fillText(stage + '단계', W / 2, 24);
      if (rich) round(W - 8 - Math.max(3, lives) * 20, 7, Math.max(3, lives) * 20 + 3, 23, 8, '#0d1538aa');
      for (let i = 0; i < lives; i++) round(W - 24 - i * 20, 11, 15, 15, 4, '#e2ab62', '#7a4a1e');
    }
    if (mode === 'ready' && rich) {
      text('건빵 우주대작전', H * .09, 33, '#ffd35c'); text('잠꾸러기 학용품을 별사탕으로 깨워줘!', H * .09 + 32, 15);
      text('손가락을 옆으로 움직이면 건빵이 따라와', H * .82, 15); text('우유, 사탕, 사이다, 꼬마 건빵을 주우면 힘이 세져!', H * .82 + 22, 13, '#cdd4ea'); if (best) text('최고 점수 ' + best.toLocaleString(), H * .82 + 46, 15, '#ffd35c'); text('화면을 눌러 시작', H * .82 + 76, 21, Math.sin(t * 5) > -.4 ? '#fff' : '#ffffff55');
    } else if (mode === 'ready') {
      text('건빵 우주대작전', H * .28, 30, '#ffd35c');
      text('잠꾸러기 학용품을 별사탕으로 깨워줘!', H * .28 + 34, 15);
      [['eraser', 100], ['clock', 180], ['pencil', 260]].forEach(([kind, x]) => drawFoe({ kind, x, y: H * .28 + 90 + Math.sin(t * 2 + x) * 5 }));
      text('손가락을 옆으로 움직이면 건빵이 따라와', H * .28 + 150, 14, '#cdd4ea');
      text('우유, 사탕, 사이다, 꼬마 건빵을 주우면 힘이 세져!', H * .28 + 173, 13, '#cdd4ea');
      if (best) text('최고 점수 ' + best.toLocaleString(), H * .28 + 208, 15, '#ffd35c');
      text('화면을 눌러 시작', H * .28 + 250, 20, Math.sin(t * 5) > -.4 ? '#fff' : '#ffffff55');
    } else if (mode === 'over') {
      c.fillStyle = '#141c38cc'; c.fillRect(0, 0, W, H);
      text('게임 끝!', H * .36, 32, '#ffd35c'); text(score.toLocaleString() + '점 · ' + stage + '단계', H * .36 + 40, 20);
      text(score && score >= best ? '🎉 새 최고 점수!' : '최고 점수 ' + best.toLocaleString(), H * .36 + 72, 16);
      if (t > .8) text('화면을 눌러 다시 하기', H * .36 + 125, 18);
    } else if (mode === 'pause') {
      c.fillStyle = '#141c38cc'; c.fillRect(0, 0, W, H); text('잠깐 멈춤', H * .42, 28, '#ffd35c'); text('화면을 눌러 계속하기', H * .42 + 38, 17);
    } else if (msg > 0) text(stage % GAME.bossStage === 0 ? ({ clock: '대장 알람시계', bag: '대장 책가방', test: '빵점 시험지' })[(foes[0] || {}).look || 'clock'] + ' 등장!' : stage + '단계 시작!', H * .58, 26, '#ffd35c');
  }
  const peek = { SPACES, get mode() { return mode; }, get stage() { return stage; }, get H() { return H; }, get me() { return me || { x: W / 2, y: H - 58 }; }, get foes() { return foes || []; }, get shots() { return shots || []; }, get inks() { return inks || []; }, get items() { return items || []; }, get safe() { return safe; }, get power() { return power; }, get shield() { return shield; }, get friend() { return friend; }, get picture() { return picture; }, look: () => dress ? dress() : {} };
  function loop(now) {
    if (!run || rich) return;
    const dt = Math.min(.04, (now - last) / 1000 || 0); last = now;
    if (mode !== 'pause') step(dt);
    draw(); frame = requestAnimationFrame(loop);
  }
  function resize() {
    if (!cv) return;
    const b = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    if (!b.width || !b.height) return; if (rich) World3D.fit();
    H = Math.max(420, W * b.height / b.width); cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d);
    if (me) me.y = H - 58;
  }
  function init(canvas) {
    cv = canvas; c = cv.getContext('2d');
    let finger = null, x0 = 0;
    cv.addEventListener('pointerdown', e => {
      wakeSound();
      if (mode === 'ready' || (mode === 'over' && t > .8)) restart(); else if (mode === 'pause') mode = 'play';
      if (finger === null) { finger = e.pointerId; x0 = e.clientX; }
    });
    window.addEventListener('pointermove', e => {
      if (e.pointerId !== finger || mode !== 'play') return;
      me.x = Math.min(W - 18, Math.max(18, me.x + (e.clientX - x0) * W / cv.getBoundingClientRect().width * 1.25)); x0 = e.clientX;
    });
    ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, e => { if (e.pointerId === finger) finger = null; }));
    window.addEventListener('keydown', e => { if (!run) return; keys[e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
    window.addEventListener('keyup', e => { keys[e.key] = false; });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') mode = 'pause'; });
  }
  return {
    init,
    open() {
      if (run) return; if (!w3 && typeof World3D !== 'undefined') w3 = World3D.wrap(cv, 'game-3d', 'space', () => { this.close(); this.open(); });
      try { best = Number(localStorage.getItem('game-best')) || 0; } catch {}
      stars = Array.from({ length: 50 }, () => ({ x: rnd(0, W), y: rnd(0, 800), v: rnd(15, 70) })); bits = [];
      mode = 'ready'; t = 0; run = true; resize(); last = performance.now(); frame = requestAnimationFrame(loop); rich = false;
      if (w3 && w3.use()) World3D.load().then(() => { if (!run || rich || mode !== 'ready') return; rich = true; cancelAnimationFrame(frame); World3D.open(w3.host, 'space', peek, dt => { if (mode !== 'pause') step(dt); draw(); }); }, () => w3.tell());
    },
    close() { run = false; cancelAnimationFrame(frame); if (rich && World3D.host === w3.host) World3D.close(); rich = false; },
    get rich() { return rich; },
    setDress(f) { dress = f; },
    setPicture(img) { picture = img; },
    toggleSound() { sound = !sound; return sound; },
    _test: { step, get s() { return { mode, stage, score, lives, foes, me, inks, H, power, shield }; }, boss(n = 3) { stage = n; makeStage(); }, give(kind) { items.push({ x: me.x, y: me.y - 10, kind }); }, set lives(n) { lives = n; } }
  };
})();
