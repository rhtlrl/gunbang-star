// 건빵 달리기: 누르면 점프, 한 번 더 누르면 이단 점프! 3D에서는 옆으로 밀어 길도 바꿔요 (3D 그림은 run3d.js)
// ★ 마음대로 바꿔볼 수 있는 숫자
const RUN = {
  speed: 210,      // 처음 빠르기
  faster: 3.2,     // 1초마다 빨라지는 정도
  top: 430,        // 가장 빠를 때
  jump: 560,       // 점프 힘
  gravity: 1500,   // 떨어지는 힘
  starEvery: 1.5,  // 별사탕이 나오는 간격(초)
  giftEvery: 11,   // 선물 풍선이 나오는 간격(초)
  stage: 250       // 몇 m마다 동네가 바뀌나
};
const Run = (() => {
  const W = 390; let cv, c, H = 560, on = false, last = 0, id = 0, mode = 'ready', t = 0, dist = 0, stars = 0, best = 0, newBest = false;
  let y = 0, vy = 0, jumps = 0, tilt = 0, blocks = [], candies = [], dust = [], nextBlock = 0, nextStar = 0, gifts = [], nextGift = 0, shield = 0, magnet = 0, rocket = 0, safe = 0, note = '', noteT = 0;
  let rich = false, lane = 0, lx = 0, seen = [], host = null, flip = null; const far = () => rich ? 1750 : W + 20, pickLane = () => rich ? Math.floor(Math.random() * 3) - 1 : 0, near = q => !rich || Math.abs(q.l - lx) < .62, tell = (n, d) => { if (rich && World3D.stage && World3D.host === host) World3D.stage.fx(n, d); };
  function side(k) { if (mode !== 'run' || !rich) return; const to = Math.max(-1, Math.min(1, lane + k)); if (to !== lane) { lane = to; Sfx.play('flip'); } }
  const ground = () => H * .78, X = 82, rnd = (a, b) => a + Math.random() * (b - a);
  const P = {}; const path = d => P[d] ||= new Path2D(d);
  const paint = shapes => (shapes || []).forEach(([d, fill, line, wide]) => {
    if (fill) { c.fillStyle = fill; c.fill(path(d)); } if (line) { c.strokeStyle = line; c.lineWidth = wide || 1.5; c.lineJoin = 'round'; c.stroke(path(d)); }
  });
  const box = (x, y, w, h, r, fill, line) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 2; c.stroke(); } };
  function start() { mode = 'run'; t = dist = stars = 0; y = vy = 0; jumps = 0; blocks = []; candies = []; dust = []; nextBlock = 1.4; nextStar = .8; newBest = false; gifts = []; nextGift = 6; shield = magnet = rocket = safe = 0; note = ''; noteT = 0; lane = lx = 0; seen = []; if (rich) { nextBlock = 0; let x = X + 620; while (x < far()) { spawn(x); x += rnd(300, 420); } for (let i = 0; i < 9; i++) candies.push({ x: X + 330 + i * 46, h: 24, l: 0 }); } }
  // 3D: 장애물 한 줄. 세 길을 다 막을 때는 뛰어넘을 수 있는 것만
  function spawn(x) { const n = t < 6 ? 1 : Math.random() < .5 ? 1 : Math.random() < .72 ? 2 : 3, L = [-1, 0, 1].sort(() => Math.random() - .5), free = L.slice(n); L.slice(0, n).forEach(l => { const k = t > 14 && Math.random() < .2 ? PLANE : KINDS[Math.floor(rnd(0, Math.min(KINDS.length, 2.2 + t / 7)))]; blocks.push({ x, k, l }); }); if (Math.random() < .8) { const up = !free.length || Math.random() < .3, l = up ? L[0] : free[0]; for (let i = -2; i < 3; i++) candies.push({ x: x + i * 44, h: up ? 62 + 46 * Math.cos(i * .62) : 24, l }); } }
  function jump() {
    if (mode === 'ready' || (mode === 'over' && t > .7)) return start();
    if (mode !== 'run' || jumps > 1) return;
    vy = jumps ? RUN.jump * .88 : RUN.jump; jumps++; Sfx.play('jump'); tell('jump');
    for (let i = 0; i < 5; i++) dust.push({ x: X + rnd(-10, 10), y: ground() - y, v: rnd(20, 60), life: .35 });
  }
  const KINDS = [
    { w: 34, h: 30, draw() { box(0, -10, 34, 10, 2, '#d9634c', '#7a2d1e'); box(3, -20, 29, 10, 2, '#4f7fe0', '#22386b'); box(1, -30, 31, 10, 2, '#7fd8a0', '#2f7a4c'); } },        // 책
    { w: 20, h: 48, draw() { c.beginPath(); c.moveTo(0, -36); c.lineTo(10, -50); c.lineTo(20, -36); c.fillStyle = '#ffe9c4'; c.fill(); box(0, -37, 20, 37, 2, '#ffd35c', '#8a5a00'); box(0, -8, 20, 8, 2, '#ff9ebb', '#8a5a00'); } },  // 연필
    { w: 46, h: 26, draw() { box(0, -26, 46, 26, 6, '#fff', '#5b678c'); box(0, -10, 46, 10, 4, '#6fa8ff'); } },   // 지우개
    { w: 30, h: 40, draw() { box(8, -46, 14, 10, 4, '#2b4a8f'); box(0, -40, 30, 40, 7, '#e0342f', '#8a1a17'); box(5, -17, 20, 12, 3, '#ff8f8a', '#8a1a17'); } }          // 가방
  ];
  const PLANE = { w: 40, h: 20, up: 74, draw() { c.save(); c.translate(0, -84 + Math.sin(t * 5) * 3); c.beginPath(); c.moveTo(-2, 2); c.lineTo(42, -14); c.lineTo(30, 12); c.lineTo(17, 5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#5b678c'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(42, -14); c.lineTo(17, 5); c.lineTo(18, 16); c.lineTo(24, 9); c.stroke(); c.restore(); } };  // 종이비행기: 아래로 지나가기
  const say = w => { note = w; noteT = 1.8; };
  // ★ 달리는 동네들: 하늘 위, 하늘 아래, 먼 산, 풀, 땅, 땅 무늬
  const PLACES = [
    { name: '학교 앞', c: ['#6bbcf3', '#d8f2fd', '#a5dba0', '#6cb868', '#e2ab62', '#c98f45'], far: 'school' },
    { name: '바닷가', c: ['#4fb8ea', '#fff0c9', '#54c3d8', '#ffe6a8', '#f3cf86', '#dcb062'], far: 'palm' },
    { name: '노을 마을', c: ['#f0805f', '#ffe0a3', '#b06a86', '#a08a55', '#b9824a', '#94622f'], far: 'school' },
    { name: '밤 도시', c: ['#1d2757', '#6a6fb5', '#33406f', '#4a5688', '#59618a', '#ffd35c'], far: 'city', stars: 1 },
    { name: '달나라', c: ['#0b0f2b', '#2c2f6b', '#7d83a8', '#c9cde0', '#a9aec8', '#8188aa'], far: 'moon', stars: 1 }
  ];
  const mixColor = (a, b, k) => 'rgb(' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)).join() + ')';
  function scenery(kind, b, g) {
    if (kind === 'school') { c.fillStyle = '#ffe9c4'; c.fillRect(b, g - 52, 84, 52); c.beginPath(); c.moveTo(b - 12, g - 52); c.lineTo(b + 42, g - 90); c.lineTo(b + 96, g - 52); c.fillStyle = '#d9634c'; c.fill(); c.fillStyle = '#9ad4f5'; c.fillRect(b + 12, g - 40, 18, 16); c.fillRect(b + 54, g - 40, 18, 16); c.fillStyle = '#a8692f'; c.fillRect(b + 35, g - 26, 15, 26); }
    if (kind === 'palm') { c.strokeStyle = '#a8692f'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(b + 30, g); c.quadraticCurveTo(b + 34, g - 50, b + 50, g - 84); c.stroke(); c.fillStyle = '#3f9a5a'; [-2.7, -2, -1.1, -.4, .3].forEach(a => { c.save(); c.translate(b + 50, g - 86); c.rotate(a); c.beginPath(); c.ellipse(25, 0, 27, 8, 0, 0, 7); c.fill(); c.restore(); }); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(b + 130, g - 34, 34, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(b + 130, g - 68); c.arc(b + 130, g - 34, 34, -2, -1.1); c.fill(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 4; c.beginPath(); c.moveTo(b + 130, g - 34); c.lineTo(b + 130, g); c.stroke(); }
    if (kind === 'city') [[0, 120, 46], [52, 84, 40], [98, 148, 50], [156, 100, 44]].forEach(([x, h, w], n) => { c.fillStyle = ['#2b3566', '#38447c', '#232c58', '#3f4b85'][n]; c.fillRect(b + x, g - h, w, h); c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) for (let j = 0; j < h / 24 - 1; j++) if ((i * 7 + j * 5 + n * 3) % 4) c.fillRect(b + x + 7 + i * (w - 16) / 2.4, g - h + 10 + j * 22, 7, 10); });
    if (kind === 'moon') { c.fillStyle = '#9298ba'; c.beginPath(); c.ellipse(b + 40, g + 4, 44, 14, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(b + 130, g - 96); c.quadraticCurveTo(b + 158, g - 58, b + 146, g - 14); c.lineTo(b + 114, g - 14); c.quadraticCurveTo(b + 102, g - 58, b + 130, g - 96); c.fill(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.moveTo(b + 114, g - 34); c.lineTo(b + 96, g - 4); c.lineTo(b + 116, g - 14); c.moveTo(b + 146, g - 34); c.lineTo(b + 164, g - 4); c.lineTo(b + 144, g - 14); c.fill(); c.fillStyle = '#6fa8ff'; c.beginPath(); c.arc(b + 130, g - 58, 9, 0, 7); c.fill(); }
  }
  function gift(q, g) { c.save(); c.translate(q.x, g - q.h + Math.sin(t * 4) * 4); c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fillStyle = { shield: '#6fa8ff', magnet: '#ff9ebb', rocket: '#7fd8a0' }[q.kind]; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText({ shield: '🛡️', magnet: '🧲', rocket: '🚀' }[q.kind], 0, 1); c.restore(); }
  function step(dt) {
    t += dt;
    noteT -= dt; magnet = Math.max(0, magnet - dt); safe = Math.max(0, safe - dt);
    dust.forEach(d => { d.x -= d.v * dt; d.life -= dt; }); dust = dust.filter(d => d.life > 0);
    if (mode !== 'run') return; lx += (lane - lx) * Math.min(1, dt * 13);
    const was = Math.floor(dist / RUN.stage), v = Math.min(RUN.top, RUN.speed + t * RUN.faster) * (rocket ? 1.9 : 1); dist += v * dt / 28;
    if (Math.floor(dist / RUN.stage) > was) { say(PLACES[(was + 1) % PLACES.length].name + ' 도착!'); Sfx.play('ding'); }
    if (rocket) { rocket = Math.max(0, rocket - dt); y += (105 - y) * Math.min(1, dt * 6); vy = 0; jumps = 1; if (!rocket) safe = 1.6; } else vy -= RUN.gravity * dt;
    y += vy * dt; if (y <= 0) { if (vy < -200) { Sfx.play('land'); tell('land'); } y = 0; vy = 0; jumps = 0; }
    tilt = y > 0 ? tilt + dt * 7 : 0;
    nextBlock -= dt; nextStar -= dt; nextGift -= dt;
    if (nextGift <= 0) { gifts.push({ x: far(), l: pickLane(), h: rich ? 46 : rnd(70, 110), kind: ['shield', 'magnet', 'rocket'][Math.floor(rnd(0, 3))] }); nextGift = RUN.giftEvery * rnd(.8, 1.3); }
    if (rich) { if (nextBlock <= 0) { spawn(far()); nextBlock = rnd(.95, 1.5) * 260 / Math.max(230, v) + .25; } } else if (nextBlock <= 0) { const k = KINDS[Math.floor(rnd(0, Math.min(KINDS.length, 1.8 + t / 9)))]; blocks.push({ x: W + 20, k }); if (t > 25 && Math.random() < .25) blocks.push({ x: W + 24 + k.w, k: KINDS[0] }); else if (t > 18 && Math.random() < .22) blocks[blocks.length - 1].k = PLANE; nextBlock = rnd(.95, 1.9) * 260 / Math.max(230, v) + .35; }
    if (!rich && nextStar <= 0) { const h = rnd(30, 125), n = Math.random() < .3 ? 3 : 1; for (let i = 0; i < n; i++) candies.push({ x: W + 20 + i * 30, h: h + (i === 1 ? 14 : 0) }); nextStar = RUN.starEvery * rnd(.7, 1.3); }
    blocks.forEach(b => { b.x -= v * dt; }); candies.forEach(s => { s.x -= v * dt; });
    blocks = blocks.filter(b => b.x > -260);
    if (magnet || rocket) candies.forEach(s => { const dx = X - s.x, dy = y + 20 - s.h, off = Math.hypot(dx, dy); if (off < (rich ? 300 : 170)) { s.x += dx / off * 420 * dt; s.h += dy / off * 420 * dt; if (rich) s.l += (lx - s.l) * Math.min(1, dt * 7); } });
    if (rocket && Math.random() < dt * 9) candies.push({ x: rich ? 900 : W + 20, h: rnd(85, 165), l: pickLane() });
    gifts.forEach(q => { q.x -= v * dt; }); gifts = gifts.filter(q => {
      if (Math.hypot(q.x - X, q.h - (y + 20)) > (rich ? 48 : 36) || !near(q)) return q.x > -160; Sfx.play('win'); tell('gift', q);
      if (q.kind === 'shield') { shield = 1; say('방패! 한 번 막아줘'); } else if (q.kind === 'magnet') { magnet = 8; say('자석! 별사탕이 끌려와'); } else { rocket = 3.2; say('로켓 출발!'); } return false;
    });
    candies = candies.filter(s => { if (Math.hypot(s.x - X, s.h - (y + 20)) < (rich ? 36 : 30) && near(s)) { stars++; Sfx.play('coin'); tell('star', s); return false; } return s.x > -160; });
    const hit = !rocket && !safe && blocks.find(b => near(b) && b.x < X + 13 && b.x + b.k.w > X - 13 && (b.k.up ? y + 34 > b.k.up && y < b.k.up + b.k.h : y < b.k.h - 6));
    if (hit && shield) { shield = 0; safe = 1.2; Sfx.play('hit'); say('방패가 막아줬어!'); tell('hit', hit); }
    else if (hit) {
      mode = 'over'; t = 0; Sfx.play('hit'); tell('over', hit); if (navigator.vibrate) navigator.vibrate(60);
      if (dist > best) { best = Math.floor(dist); newBest = true; App.save(rich ? 'run-best3' : 'run-best', best); if (rich && best > App.load('run-best', 0)) App.save('run-best', best); }
      document.dispatchEvent(new CustomEvent('app:played', { detail: 'run' }));
      App.earn(Math.min(12, Math.floor(stars / (rich ? 6 : 2)) + Math.floor(dist / 200)), '건빵 달리기');
    }
  }
  function words(s, yy, size, color = '#fff', line = '#2b3a67') { c.font = `400 ${size}px Jua, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = size / 5; c.strokeText(s, W / 2, yy); c.fillStyle = color; c.fillText(s, W / 2, yy); }
  function candy(x, yy, r) { c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.2832, q = r * (1 + .2 * Math.cos(a * 8)); c.lineTo(x + q * Math.cos(a + t), yy + q * Math.sin(a + t)); } c.fillStyle = '#ffd35c'; c.fill(); c.strokeStyle = '#a87a00'; c.lineWidth = 1.5; c.stroke(); }
  function draw() {
    const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); if (rich) { c.clearRect(0, 0, W, H); return signs(); } const g = ground(), at = dist / RUN.stage, no = Math.floor(at), A = PLACES[no % PLACES.length], B = PLACES[(no + 1) % PLACES.length], blend = Math.max(0, (at % 1) * RUN.stage - RUN.stage + 25) / 25, col = A.c.map((x, i) => mixColor(x, B.c[i], blend));
    const s = c.createLinearGradient(0, 0, 0, g); s.addColorStop(0, col[0]); s.addColorStop(1, col[1]); c.fillStyle = s; c.fillRect(0, 0, W, H); const dark = (A.stars || 0) * (1 - blend) + (B.stars || 0) * blend;
    c.globalAlpha = dark; c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect(i * 241.7 % W, i * 157.3 % (g * .72), i % 3 ? 2 : 3, i % 3 ? 2 : 3); c.globalAlpha = 1;
    c.beginPath(); c.arc(W - 60, 80, 25, 0, 7); c.fillStyle = dark > .5 ? '#fff3c0' : '#ffe27a'; c.fill();
    const move = (f, gap) => -((dist * 28 * f) % gap);
    c.globalAlpha = .85 * (1 - dark); c.fillStyle = '#fff'; for (let x = move(.12, 210); x < W + 80; x += 210) { [[0, 0, 18], [20, -8, 22], [42, 0, 17]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + 60 + a, H * .2 + b, r, 0, 7); c.fill(); }); } c.globalAlpha = 1;
    c.fillStyle = col[2]; for (let x = move(.25, 260) - 60; x < W + 260; x += 260) { c.beginPath(); c.ellipse(x + 100, g + 20, 160, 95, 0, 0, 7); c.fill(); }
    c.globalAlpha = 1 - blend; for (let x = move(.5, 420) - 200; x < W + 120; x += 420) scenery(A.far, x + 160, g); c.globalAlpha = 1;
    c.fillStyle = col[3]; c.fillRect(0, g, W, H - g); c.fillStyle = col[4]; c.fillRect(0, g + 12, W, H); c.fillStyle = col[5]; for (let x = move(1, 60); x < W; x += 60) c.fillRect(x, g + 34, 26, 5);
    gifts.forEach(q => gift(q, g));
    candies.forEach(q => candy(q.x, g - q.h, 9));
    blocks.forEach(b => { c.save(); c.translate(b.x, g); b.k.draw(); c.restore(); });
    dust.forEach(d => { c.globalAlpha = d.life * 2; c.beginPath(); c.arc(d.x, d.y, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; });
    const look = App.partsOf(App.wearing); c.save(); c.translate(X, g - y - 19 - (mode === 'run' && !y ? Math.abs(Math.sin(t * 13)) * 4 : 0)); c.scale(1.25, 1.25);
    if (safe && mode === 'run' && Math.floor(t * 12) % 2) c.globalAlpha = .45;
    if (rocket) { c.beginPath(); c.moveTo(-14, -9); c.lineTo(-34 - Math.random() * 14, 0); c.lineTo(-14, 9); c.fillStyle = '#ffb13c'; c.fill(); }
    if (shield) { c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fillStyle = '#6fa8ff44'; c.fill(); c.strokeStyle = '#dbe9ff'; c.lineWidth = 2.5; c.stroke(); }
    if (mode === 'over') c.rotate(-.5); else if (y > 0) c.rotate(Math.sin(tilt) * .18);
    paint(look.cape); c.strokeStyle = '#7a4a1e'; c.lineWidth = 3; c.lineCap = 'round'; const leg = mode === 'run' && !y ? Math.sin(t * 22) * 5 : 0; c.beginPath(); c.moveTo(-5, 14); c.lineTo(-5 + leg, 20); c.moveTo(5, 14); c.lineTo(5 - leg, 20); c.stroke();
    paint(App.BODY); paint(look.eyes); paint(look.hat); c.restore(); signs();
  }
  // 글자: 점수와 안내 (3D에서도 같이 씀)
  function signs() {
    c.font = '400 20px Jua, sans-serif'; c.textAlign = 'left'; c.lineWidth = 4; c.strokeStyle = '#2b3a67'; c.fillStyle = '#fff'; [[Math.floor(dist) + 'm', 14], ['⭐ ' + stars, 14, 54]].forEach(([w, x, yy = 28]) => { c.strokeText(w, x, yy); c.fillText(w, x, yy); });
    if (mode === 'run' && noteT > 0) { c.globalAlpha = Math.min(1, noteT * 2); words(note, H * .3, 26, '#ffd35c'); c.globalAlpha = 1; }
    if (mode === 'run' && magnet) { c.font = '20px sans-serif'; c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText('🧲 ' + Math.ceil(magnet), W - 14, 28); }
    if (mode === 'ready') { const q = rich ? .12 : .28; words('건빵 달리기', H * q, 38, '#ffd35c'); words(rich ? '누르면 점프! 두 번 누르면 더 높이!' : '누르면 점프! 두 번 누르면 이단 점프!', H * q + 36, 17); words(rich ? '⬅️ 옆으로 쓱 밀면 길을 바꿔! ➡️' : '종이비행기는 뛰지 말고 아래로!', H * q + 60, rich ? 17 : 15); if (best) words('최고 기록 ' + best + 'm', H * q + 90, 17); words('화면을 눌러 시작', H * (rich ? .9 : q) + (rich ? 0 : 128), 22); }
    if (mode === 'over') { c.fillStyle = rich ? '#141c3833' : '#141c3866'; c.fillRect(0, 0, W, H); const q = rich ? .13 : .3; words(Math.floor(dist) + 'm!', H * q, 46, '#ffd35c'); words(newBest ? '🎉 새 최고 기록!' : '최고 기록 ' + best + 'm', H * q + 38, 19); words('별사탕 ' + stars + '개를 주웠어', H * q + 68, 17); if (t > .7) words('화면을 눌러 다시 하기', H * q + 108, 20); }
    if (mode === 'pause') words('화면을 눌러 계속하기', H * .4, 22);
  }
  function loop(now) { if (!on || rich) return; const dt = Math.min(.035, (now - last) / 1000 || 0); last = now; if (mode !== 'pause') step(dt); draw(); id = requestAnimationFrame(loop); }
  const has = () => typeof World3D !== 'undefined' && typeof VIEWS3D !== 'undefined' && !!VIEWS3D.run && typeof makeSky === 'function', want = () => has() && App.load('run-3d', true) && World3D.want(), peek = { get mode() { return mode; }, get t() { return t; }, get dist() { return dist; }, get y() { return y; }, get vy() { return vy; }, get lx() { return lx; }, get lane() { return lane; }, get blocks() { return blocks; }, get candies() { return candies; }, get gifts() { return gifts; }, get rocket() { return rocket; }, get shield() { return shield; }, get magnet() { return magnet; }, get safe() { return safe; }, get newBest() { return newBest; }, X, KINDS, PLANE, PLACES, stage: RUN.stage, mix: mixColor };
  function resize() { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; if (rich) World3D.fit(); H = W * b.height / b.width; cv.width = b.width * d; cv.height = b.height * d; }
  return {
    init(canvas) {
      cv = canvas; c = cv.getContext('2d'); const box = document.createElement('div'); box.className = 'w3-box run-box'; host = document.createElement('div'); host.id = 'run-3d'; cv.before(box); box.append(host, cv); flip = document.createElement('button'); flip.className = 'run-flip'; box.append(flip); flip.onclick = () => { const to = !want(); App.save('run-3d', to); if (to) App.save('world-3d', true); this.close(); this.open(); };
      let down = null; addEventListener('pointermove', e => { if (!on || !rich || !down || down.id !== e.pointerId || down.done) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) { down.done = true; side(Math.sign(dx)); down = { id: e.pointerId, x: e.clientX, y: e.clientY, done: false, moved: true }; } else if (dy < -26) { down.done = true; jump(); } else if (dy > 30) { down.done = true; if (y > 0 && !rocket) vy = -900; } });
      addEventListener('pointerup', e => { if (!down || down.id !== e.pointerId) return; const d = down; down = null; if (on && rich && !d.done && !d.moved) jump(); }); addEventListener('pointercancel', () => { down = null; });
      cv.addEventListener('pointerdown', e => { e.preventDefault(); if (mode === 'pause') mode = 'run'; else if (rich && mode === 'run') down = { id: e.pointerId, x: e.clientX, y: e.clientY, done: false }; else jump(); });
      addEventListener('keydown', e => { if (on && rich && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); side(e.key === 'ArrowLeft' ? -1 : 1); } }); addEventListener('keydown', e => { if (on && !e.repeat && (e.code === 'Space' || e.code === 'ArrowUp')) { e.preventDefault(); if (mode === 'pause') mode = 'run'; else jump(); } });
      addEventListener('resize', () => { if (on) resize(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'run') mode = 'pause'; });
    },
    open() { if (on) return; rich = false; best = App.load('run-best', 0); mode = 'ready'; t = dist = stars = 0; y = lane = lx = 0; blocks = []; candies = []; gifts = []; shield = magnet = rocket = safe = noteT = 0; on = true; resize(); last = performance.now(); id = requestAnimationFrame(loop); flip.hidden = !has(); flip.textContent = want() ? '⬜ 평면' : '🧊 3D';
      if (want()) World3D.load().then(() => { if (!on || rich || mode === 'run') return; rich = true; cancelAnimationFrame(id); best = App.load('run-best3', 0); World3D.open(host, 'run', peek, dt => { if (mode !== 'pause') step(dt); draw(); }); }, () => { flip.textContent = '🧊 3D'; }); },
    close() { on = false; cancelAnimationFrame(id); if (rich && World3D.host === host) World3D.close(); rich = false; },
    side, get rich() { return rich; }, _test: { side, spawn, step, jump, get s() { return { mode, dist, stars, y, rocket, shield, blocks: blocks.map(b => [b.x, b.k.w, b.k.h, b.k.up || 0, b.l || 0]), v: Math.min(RUN.top, RUN.speed + t * RUN.faster) }; } }
  };
})();
