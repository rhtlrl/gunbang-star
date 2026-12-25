// 건빵 달리기: 화면을 누르면 점프, 한 번 더 누르면 이단 점프!
// ★ 마음대로 바꿔볼 수 있는 숫자
const RUN = {
  speed: 210,      // 처음 빠르기
  faster: 3.2,     // 1초마다 빨라지는 정도
  top: 430,        // 가장 빠를 때
  jump: 560,       // 점프 힘
  gravity: 1500,   // 떨어지는 힘
  starEvery: 1.5   // 별사탕이 나오는 간격(초)
};
const Run = (() => {
  const W = 390; let cv, c, H = 560, on = false, last = 0, id = 0, mode = 'ready', t = 0, dist = 0, stars = 0, best = 0, newBest = false;
  let y = 0, vy = 0, jumps = 0, tilt = 0, blocks = [], candies = [], dust = [], nextBlock = 0, nextStar = 0, sky = [];
  const ground = () => H * .78, X = 82, rnd = (a, b) => a + Math.random() * (b - a);
  const P = {}; const path = d => P[d] ||= new Path2D(d);
  const paint = shapes => (shapes || []).forEach(([d, fill, line, wide]) => {
    if (fill) { c.fillStyle = fill; c.fill(path(d)); } if (line) { c.strokeStyle = line; c.lineWidth = wide || 1.5; c.lineJoin = 'round'; c.stroke(path(d)); }
  });
  const box = (x, y, w, h, r, fill, line) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 2; c.stroke(); } };
  function start() { mode = 'run'; t = dist = stars = 0; y = vy = 0; jumps = 0; blocks = []; candies = []; dust = []; nextBlock = 1.4; nextStar = .8; newBest = false; }
  function jump() {
    if (mode === 'ready' || (mode === 'over' && t > .7)) return start();
    if (mode !== 'run' || jumps > 1) return;
    vy = jumps ? RUN.jump * .88 : RUN.jump; jumps++; Sfx.play('jump');
    for (let i = 0; i < 5; i++) dust.push({ x: X + rnd(-10, 10), y: ground() - y, v: rnd(20, 60), life: .35 });
  }
  const KINDS = [
    { w: 34, h: 30, draw() { box(0, -10, 34, 10, 2, '#d9634c', '#7a2d1e'); box(3, -20, 29, 10, 2, '#4f7fe0', '#22386b'); box(1, -30, 31, 10, 2, '#7fd8a0', '#2f7a4c'); } },        // 책
    { w: 20, h: 48, draw() { c.beginPath(); c.moveTo(0, -36); c.lineTo(10, -50); c.lineTo(20, -36); c.fillStyle = '#ffe9c4'; c.fill(); box(0, -37, 20, 37, 2, '#ffd35c', '#8a5a00'); box(0, -8, 20, 8, 2, '#ff9ebb', '#8a5a00'); } },  // 연필
    { w: 46, h: 26, draw() { box(0, -26, 46, 26, 6, '#fff', '#5b678c'); box(0, -10, 46, 10, 4, '#6fa8ff'); } },   // 지우개
    { w: 30, h: 40, draw() { box(8, -46, 14, 10, 4, '#2b4a8f'); box(0, -40, 30, 40, 7, '#e0342f', '#8a1a17'); box(5, -17, 20, 12, 3, '#ff8f8a', '#8a1a17'); } }          // 가방
  ];
  function step(dt) {
    t += dt;
    dust.forEach(d => { d.x -= d.v * dt; d.life -= dt; }); dust = dust.filter(d => d.life > 0);
    if (mode !== 'run') return;
    const v = Math.min(RUN.top, RUN.speed + t * RUN.faster); dist += v * dt / 28;
    vy -= RUN.gravity * dt; y += vy * dt; if (y <= 0) { if (vy < -200) Sfx.play('land'); y = 0; vy = 0; jumps = 0; }
    tilt = y > 0 ? tilt + dt * 7 : 0;
    nextBlock -= dt; nextStar -= dt;
    if (nextBlock <= 0) { const k = KINDS[Math.floor(rnd(0, Math.min(KINDS.length, 1.8 + t / 9)))]; blocks.push({ x: W + 20, k }); if (t > 25 && Math.random() < .25) blocks.push({ x: W + 24 + k.w, k: KINDS[0] }); nextBlock = rnd(.95, 1.9) * 260 / Math.max(230, v) + .35; }
    if (nextStar <= 0) { const h = rnd(30, 125), n = Math.random() < .3 ? 3 : 1; for (let i = 0; i < n; i++) candies.push({ x: W + 20 + i * 30, h: h + (i === 1 ? 14 : 0) }); nextStar = RUN.starEvery * rnd(.7, 1.3); }
    blocks.forEach(b => { b.x -= v * dt; }); candies.forEach(s => { s.x -= v * dt; });
    blocks = blocks.filter(b => b.x > -60);
    candies = candies.filter(s => { if (Math.hypot(s.x - X, s.h - (y + 20)) < 30) { stars++; Sfx.play('coin'); return false; } return s.x > -20; });
    if (blocks.some(b => b.x < X + 13 && b.x + b.k.w > X - 13 && y < b.k.h - 6)) {
      mode = 'over'; t = 0; Sfx.play('hit'); if (navigator.vibrate) navigator.vibrate(60);
      if (dist > best) { best = Math.floor(dist); newBest = true; App.save('run-best', best); }
      App.earn(Math.min(12, Math.floor(stars / 2) + Math.floor(dist / 200)), '건빵 달리기');
    }
  }
  function words(s, yy, size, color = '#fff', line = '#2b3a67') { c.font = `400 ${size}px Jua, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = size / 5; c.strokeText(s, W / 2, yy); c.fillStyle = color; c.fillText(s, W / 2, yy); }
  function candy(x, yy, r) { c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.2832, q = r * (1 + .2 * Math.cos(a * 8)); c.lineTo(x + q * Math.cos(a + t), yy + q * Math.sin(a + t)); } c.fillStyle = '#ffd35c'; c.fill(); c.strokeStyle = '#a87a00'; c.lineWidth = 1.5; c.stroke(); }
  function draw() {
    const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); const g = ground(), night = (Math.floor(dist / 250) % 2) === 1;
    const s = c.createLinearGradient(0, 0, 0, g); s.addColorStop(0, night ? '#25316b' : '#6bbcf3'); s.addColorStop(1, night ? '#6a6fb5' : '#d8f2fd'); c.fillStyle = s; c.fillRect(0, 0, W, H);
    if (night) { c.fillStyle = '#fff'; for (let i = 0; i < 24; i++) c.fillRect((i * 97) % W, (i * 53) % (g * .6), 2, 2); c.beginPath(); c.arc(W - 60, 80, 22, 0, 7); c.fillStyle = '#fff3c0'; c.fill(); }
    else { c.beginPath(); c.arc(W - 60, 80, 26, 0, 7); c.fillStyle = '#ffe27a'; c.fill(); }
    const move = (f, gap) => -((dist * 28 * f) % gap);
    c.fillStyle = '#ffffffcc'; for (let x = move(.12, 210); x < W + 80; x += 210) { [[0, 0, 18], [20, -8, 22], [42, 0, 17]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + 60 + a, H * .2 + b, r, 0, 7); c.fill(); }); }
    c.fillStyle = night ? '#4e8a68' : '#a5dba0'; for (let x = move(.25, 260) - 60; x < W + 260; x += 260) { c.beginPath(); c.ellipse(x + 100, g + 20, 160, 95, 0, 0, 7); c.fill(); }
    for (let x = move(.5, 420); x < W + 120; x += 420) { const b = x + 160; c.fillStyle = '#ffe9c4'; c.fillRect(b, g - 52, 84, 52); c.beginPath(); c.moveTo(b - 12, g - 52); c.lineTo(b + 42, g - 90); c.lineTo(b + 96, g - 52); c.fillStyle = '#d9634c'; c.fill(); c.fillStyle = '#9ad4f5'; c.fillRect(b + 12, g - 40, 18, 16); c.fillRect(b + 54, g - 40, 18, 16); c.fillStyle = '#a8692f'; c.fillRect(b + 35, g - 26, 15, 26); }
    c.fillStyle = night ? '#3f7a55' : '#6cb868'; c.fillRect(0, g, W, H - g); c.fillStyle = '#e2ab62'; c.fillRect(0, g + 12, W, H); c.fillStyle = '#c98f45'; for (let x = move(1, 60); x < W; x += 60) c.fillRect(x, g + 34, 26, 5);
    candies.forEach(q => candy(q.x, g - q.h, 9));
    blocks.forEach(b => { c.save(); c.translate(b.x, g); b.k.draw(); c.restore(); });
    dust.forEach(d => { c.globalAlpha = d.life * 2; c.beginPath(); c.arc(d.x, d.y, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; });
    const look = App.partsOf(App.wearing); c.save(); c.translate(X, g - y - 19 - (mode === 'run' && !y ? Math.abs(Math.sin(t * 13)) * 4 : 0)); c.scale(1.25, 1.25);
    if (mode === 'over') c.rotate(-.5); else if (y > 0) c.rotate(Math.sin(tilt) * .18);
    paint(look.cape); c.strokeStyle = '#7a4a1e'; c.lineWidth = 3; c.lineCap = 'round'; const leg = mode === 'run' && !y ? Math.sin(t * 22) * 5 : 0; c.beginPath(); c.moveTo(-5, 14); c.lineTo(-5 + leg, 20); c.moveTo(5, 14); c.lineTo(5 - leg, 20); c.stroke();
    paint(App.BODY); paint(look.eyes); paint(look.hat); c.restore();
    c.font = '400 20px Jua, sans-serif'; c.textAlign = 'left'; c.lineWidth = 4; c.strokeStyle = '#2b3a67'; c.fillStyle = '#fff'; [[Math.floor(dist) + 'm', 14], ['⭐ ' + stars, 14, 54]].forEach(([w, x, yy = 28]) => { c.strokeText(w, x, yy); c.fillText(w, x, yy); });
    if (mode === 'ready') { words('건빵 달리기', H * .28, 38, '#ffd35c'); words('누르면 점프! 두 번 누르면 이단 점프!', H * .28 + 36, 17); if (best) words('최고 기록 ' + best + 'm', H * .28 + 66, 17); words('화면을 눌러 시작', H * .28 + 104, 22); }
    if (mode === 'over') { c.fillStyle = '#141c3866'; c.fillRect(0, 0, W, H); words(Math.floor(dist) + 'm!', H * .3, 46, '#ffd35c'); words(newBest ? '🎉 새 최고 기록!' : '최고 기록 ' + best + 'm', H * .3 + 38, 19); words('별사탕 ' + stars + '개를 주웠어', H * .3 + 68, 17); if (t > .7) words('화면을 눌러 다시 하기', H * .3 + 108, 20); }
    if (mode === 'pause') words('화면을 눌러 계속하기', H * .4, 22);
  }
  function loop(now) { if (!on) return; const dt = Math.min(.035, (now - last) / 1000 || 0); last = now; if (mode !== 'pause') step(dt); draw(); id = requestAnimationFrame(loop); }
  function resize() { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; H = W * b.height / b.width; cv.width = b.width * d; cv.height = b.height * d; }
  return {
    init(canvas) {
      cv = canvas; c = cv.getContext('2d');
      cv.addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'pause') mode = 'run'; else jump(); });
      addEventListener('keydown', e => { if (on && !e.repeat && (e.code === 'Space' || e.code === 'ArrowUp')) { e.preventDefault(); if (mode === 'pause') mode = 'run'; else jump(); } });
      addEventListener('resize', () => { if (on) resize(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'run') mode = 'pause'; });
    },
    open() { if (on) return; best = App.load('run-best', 0); mode = 'ready'; t = dist = 0; y = 0; blocks = []; candies = []; on = true; resize(); last = performance.now(); id = requestAnimationFrame(loop); },
    close() { on = false; cancelAnimationFrame(id); },
    _test: { step, jump, get s() { return { mode, dist, stars, y, blocks: blocks.map(b => [b.x, b.k.w, b.k.h]), v: Math.min(RUN.top, RUN.speed + t * RUN.faster) }; } }
  };
})();
