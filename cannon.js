// 별사탕 대포: 번갈아 쏘는 대포 대결. 손가락으로 당겼다가 놓으면 발사!
// ★ 마음대로 바꿔볼 수 있는 숫자
const CANNON = {
  hp: 100,          // 힘
  gravity: 420,     // 떨어지는 힘
  power: 620,       // 가장 세게 쏠 때 빠르기
  wind: 95,         // 가장 센 바람
  move: 60,         // 한 번에 움직일 수 있는 거리
  shots: {          // 별사탕 종류: 이름, 그림, 터지는 크기, 아픈 정도, 몇 번 쓸 수 있나
    one: ['별사탕', '⭐', 40, 30, 99], three: ['세쌍둥이', '✨', 27, 17, 2], big: ['왕사탕', '🍭', 66, 48, 1],
    bounce: ['통통사탕', '🏐', 44, 36, 2], dig: ['땅파기', '⛏️', 64, 16, 2]  // 대포 여행에서 얻는 것
  }
};
// ★ 대포 여행 10곳: [싸움터 번호, 상대 이름, 상대 힘, 빗나가는 정도(작을수록 잘 쏨), 바람 세기, 산 높이, 상대 색깔]
const TRIP = [
  [0, '졸린 건빵', 60, .2, .2, .3, '#d9b26a'], [2, '모래 건빵', 70, .16, .4, .5, '#e0a24a'], [1, '눈사람 건빵', 80, .13, .7, .8, '#cfe0f2'], [3, '선인장 건빵', 90, .11, .8, 1.2, '#7fae5a'], [4, '달토끼 대장', 120, .09, .3, .8, '#c9b3ee'],
  [0, '씩씩한 건빵', 100, .075, 1, 1.5, '#d9634c'], [2, '해적 건빵', 110, .06, 1.2, .9, '#4a5688'], [1, '눈보라 건빵', 115, .05, 1.6, 1.3, '#6fb4e0'], [3, '번개 건빵', 125, .038, 1.2, 1.8, '#e0b030'], [4, '우주 대왕', 150, .028, .8, 1.2, '#8a4fc0']
];
const Cannon = (() => {
  const W = 450, Z = 1.2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 싸움터: 하늘 위, 아래, 먼 산, 풀, 흙, 깊은 흙
  const PLACES = [
    { name: '학교 뒷산', c: ['#5fb4f0', '#e4f6ff', '#a9dcb0', '#5fb75f', '#c98f45', '#8f5f2c'], sun: '#ffe27a' },
    { name: '눈 덮인 언덕', c: ['#7fa8dc', '#eef6ff', '#c9dcf2', '#ffffff', '#b9cbe6', '#7f95bd'], sun: '#fff', snow: 1 },
    { name: '모래 섬', c: ['#36a9e0', '#fff1c9', '#5cc6d6', '#ffe6a0', '#edc071', '#b98a43'], sun: '#fff3b0' },
    { name: '노을 협곡', c: ['#e8705a', '#ffe0a3', '#a8607f', '#c98a4a', '#9a5b38', '#683a28'], sun: '#fff0b8' },
    { name: '달나라', c: ['#0b0f2b', '#34387c', '#6d73a0', '#d5d9ea', '#a4a9c6', '#6f7599'], sun: '#8fd0f7', stars: 1, light: .6 }
  ];
  let cv, c, H = 860, on = false, id = 0, last = 0, t = 0, mode = 'menu', place = PLACES[0], land = [], men = [], turn = 0, wind = 0, balls = [], bits = [], pops = [], trail = [], old = [], shake = 0, wait = 0, level = 1, two = false, drag = null, aim = null, kind = 'one', fuel = 0, walk = 0, balloon = null, round = 0, think = null, tell = () => {}, decor = [];
  const P = {}, path = d => P[d] ||= new Path2D(d);
  const top = x => land[clamp(Math.round(x), 0, W)], pull = () => CANNON.gravity * (place.light || 1);

  let trip = 0, gust = 1, miss = 0, rich = false, w3 = null; const note = (n, d) => { if (rich && World3D.host === w3.host) World3D.stage.fx(n, d); };
  const peek = { PLACES, POWER: CANNON.power, land: () => land, muzzle: m => muzzle(m), pull: () => pull(), get H() { return H; }, get place() { return place; }, get men() { return men; }, get two() { return two; }, get mode() { return mode; }, get turn() { return turn; }, get wind() { return wind; }, get aim() { return aim; }, get balls() { return balls; }, get old() { return old; }, get balloon() { return balloon; } };
  function enter() { leave(); w3.tell(); if (w3.use()) World3D.load().then(() => { if (!on || rich || mode === 'menu' || !men.length) return; rich = true; cancelAnimationFrame(id); World3D.open(w3.host, 'cannon', peek, dt => { if (mode !== 'menu') { step(Math.min(.034, dt)); draw(); } }); }, () => w3.tell()); }
  function leave() { if (!rich) return; rich = false; if (World3D.host === w3.host) World3D.close(); if (on) { last = performance.now(); id = requestAnimationFrame(loop); } }
  function start(isTwo, lv, no = 0) {
    trip = no; const T = TRIP[no - 1]; gust = T ? T[4] : 1; miss = T ? T[3] : [0, .15, .065, .02][lv];
    two = isTwo; level = lv; place = PLACES[T ? T[0] : Math.floor(Math.random() * PLACES.length)]; const got = App.load('cannon-trip', []).filter(Boolean).length; balls = []; bits = []; pops = []; trail = []; old = [[], []]; round = 0; balloon = null; shake = 0;
    const base = H * .72, a = rnd(28, 60), b = rnd(12, 30), p = rnd(0, 6), q = rnd(0, 6), hill = T ? 60 * T[5] : rnd(0, 95);
    land = Array.from({ length: W + 1 }, (_, x) => clamp(base - Math.sin(x / W * 6.28 + p) * a - Math.sin(x / W * 15 + q) * b - Math.exp(-(((x - W / 2) / 85) ** 2)) * hill, H * .42, H - 70));
    men = [58 + rnd(0, 34), W - 58 - rnd(0, 34)].map((x, i) => ({ x, y: 0, vy: 0, hp: i && T ? T[2] : CANNON.hp, max: i && T ? T[2] : CANNON.hp, show: i && T ? T[2] : CANNON.hp, skin: i && T ? T[6] : '', ang: i ? Math.PI * .75 : Math.PI * .25, left: { one: 99, three: 2, big: 1, bounce: got >= 3 ? 2 : 0, dig: got >= 6 ? 2 : 0 }, name: i ? (T ? T[1] : two ? '빨강' : ['', '초보 건빵', '용감한 건빵', '대장 건빵'][lv]) : (two ? '파랑' : '나'), hurt: 0 }));
    men.forEach(m => { const h = top(m.x); for (let x = -80; x <= 80; x++) { const i = Math.round(m.x + x); if (i < 0 || i > W) continue; const k = clamp((Math.abs(x) - 26) / 54, 0, 1), e = k * k * (3 - 2 * k); land[i] = h * (1 - e) + land[i] * e; } m.y = h; });
    decor = Array.from({ length: 9 }, () => ({ x: rnd(0, W), s: rnd(.6, 1.1), k: Math.floor(rnd(0, 3)) }));
    turn = Math.random() < .5 ? 0 : 1; begin();
  }
  function begin() {
    round++; mode = 'aim'; kind = 'one'; fuel = CANNON.move; drag = aim = null; think = null; wind = Math.round(rnd(-1, 1) * CANNON.wind * gust * Math.min(1, .3 + round * .12)); trail = [];
    if (!balloon && round % 3 === 0) balloon = { x: rnd(W * .3, W * .7), y: rnd(H * .16, H * .32), a: rnd(0, 6) };
    if (!two && turn === 1) { mode = 'think'; wait = 1.1; }
    if (two) pops.push({ x: W / 2, y: H * .27, w: men[turn].name + ' 차례!', life: 1.3, color: turn ? '#ff9ebb' : '#8fd0f7', big: 1 });
    tell();
  }
  const me = () => men[turn], muzzle = m => [m.x + Math.cos(m.ang) * 34 * Z, m.y - 24 * Z - Math.sin(m.ang) * 34 * Z];
  function fire(m, ang, pow) {
    m.ang = ang; const [x, y] = muzzle(m), v = CANNON.power * pow; if (kind !== 'one') m.left[kind]--;
    balls = (kind === 'three' ? [-.075, 0, .075] : [0]).map((d, i) => ({ x, y, vx: Math.cos(ang + d) * v, vy: -Math.sin(ang + d) * v, kind, main: i === (kind === 'three' ? 1 : 0), life: 0, hop: kind === 'bounce' ? 2 : 0 }));
    trail = []; mode = 'fly'; m.kick = 1; Sfx.play('fire'); note('fire', { x, y }); tell(); if (!rich) for (let i = 0; i < 10; i++) bits.push({ x, y, vx: Math.cos(ang) * rnd(30, 140) + rnd(-40, 40), vy: -Math.sin(ang) * rnd(30, 140) + rnd(-40, 40), life: rnd(.2, .5), full: .5, r: rnd(4, 9), color: '#fff' });
  }
  function boom(x, y, k) {
    const [, , r, power] = CANNON.shots[k]; note('boom', { x, y, r, k }); if (!rich) shake = Math.max(shake, r / 7); Sfx.play('boom'); if (navigator.vibrate) navigator.vibrate(k === 'big' ? 90 : 40);
    for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(W, x + r); i++) { const s = Math.sqrt(r * r - (i - x) ** 2), a = Math.max(land[i], y - s), b = y + s; if (b > a) land[i] = Math.min(H - 40, land[i] + b - a); }
    if (!rich) for (let i = 0; i < r * .9; i++) { const a = rnd(0, 6.28), v = rnd(40, r * 6); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, life: rnd(.4, 1), full: 1, r: rnd(2.5, 7), color: [place.c[4], place.c[3], '#ffd35c', '#ff9ebb', '#fff'][i % 5], fall: 1 }); }
    if (!rich) bits.push({ x, y, ring: r, life: .35, full: .35 }); let hit = false;
    men.forEach((m, i) => { const d = Math.hypot(m.x - x, m.y - 18 - y); if (d > r + 20) return; let n = Math.round(power * clamp(1.15 - d / (r + 26), .15, 1)); if (i === turn) n = Math.ceil(n / 2); m.hp = Math.max(0, m.hp - n); m.hurt = .6; m.vy = -110; pops.push({ x: m.x, y: m.y - 88, w: '-' + n, life: 1.4, color: '#ff6b6b' }); if (i !== turn) hit = n > power * .8 ? 2 : 1; });
    return hit;
  }
  function win(i) {
    mode = 'over'; wait = 0; balls = []; men[i].happy = 1; note('party', men[i]); const mine = two || i === 0;
    document.dispatchEvent(new CustomEvent('app:played', { detail: 'cannon' }));
    if (trip && i === 0) { const l = App.load('cannon-trip', []), n = men[0].hp >= 70 ? 3 : men[0].hp >= 35 ? 2 : 1, first = !l[trip - 1]; for (let k = 0; k < trip; k++) l[k] ||= 0; l[trip - 1] = Math.max(l[trip - 1], n); App.save('cannon-trip', l); men[0].stars = n; men[0].first = first; App.earn(first ? 4 + trip : 2, '대포 여행'); }
    else if (!two && i === 0) { const k = 'cannon-win' + level; App.save(k, App.load(k, 0) + 1); App.earn([0, 3, 5, 8][level], '별사탕 대포'); } else if (two) App.earn(3, '즐거운 대결');
    if (mine) document.dispatchEvent(new CustomEvent('app:win')); else Sfx.play('wrong'); tell();
  }
  // 컴퓨터: 여러 번 머릿속으로 쏴 보고, 단계가 낮을수록 일부러 빗나가게
  function plan() {
    const m = men[1], you = men[0]; let best = [1e9];
    for (let a = 95; a <= 160; a += 3) for (let p = .3; p <= 1; p += .025) {
      const ang = a * Math.PI / 180; let x = m.x + Math.cos(ang) * 34 * Z, y = m.y - 24 * Z - Math.sin(ang) * 34 * Z, vx = Math.cos(ang) * CANNON.power * p, vy = -Math.sin(ang) * CANNON.power * p, near = 1e9;
      for (let k = 0; k < 160; k++) { vx += wind * .03; vy += pull() * .03; x += vx * .03; y += vy * .03; if (x < -60 || x > W + 60 || y > H) break; near = Math.min(near, Math.hypot(x - you.x, y - you.y + 18)); if (x >= 0 && x <= W && y > top(x)) { near = Math.hypot(x - you.x, y - you.y + 10); break; } }
      if (Math.abs(x - m.x) < 70) near += 400; if (near < best[0]) best = [near, ang, p];
    }
    const off = miss * (1 + .5 / round), k = (level > 1 || trip > 5) && m.left.big && you.hp > 30 && Math.random() < .35 ? 'big' : m.left.three && Math.random() < .25 ? 'three' : 'one';
    return { kind: k, ang: best[1] + rnd(-off, off), pow: clamp(best[2] * (1 + rnd(-off, off)), .2, 1), t: 0 };
  }

  function step(dt) {
    t += dt; shake = Math.max(0, shake - dt * 22); if (balloon) { balloon.a += dt; balloon.x += Math.sin(balloon.a * .7) * 14 * dt; }
    men.forEach(m => { const g = top(m.x); if (m.y < g || m.vy < 0) { m.vy += 700 * dt; m.y += m.vy * dt; if (m.y >= g) { m.y = g; m.vy = 0; } } else { m.y = g; m.vy = 0; } m.show += (m.hp - m.show) * Math.min(1, dt * 5); m.hurt = Math.max(0, m.hurt - dt); m.kick = Math.max(0, (m.kick || 0) - dt * 5); });
    bits.forEach(b => { b.life -= dt; if (b.ring) return; if (b.fall) b.vy += 480 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }); bits = bits.filter(b => b.life > 0); if (bits.length > 260) bits.splice(0, bits.length - 260);
    pops.forEach(p => { p.life -= dt; p.y -= 26 * dt; }); pops = pops.filter(p => p.life > 0);
    if (mode === 'aim' && walk && fuel > 0) { const m = me(), x = clamp(m.x + walk * 60 * dt, 24, W - 24), other = men[1 - turn]; if (Math.abs(x - other.x) > 60 && top(x) > m.y - 26) { fuel -= Math.abs(x - m.x); m.x = x; m.y = Math.min(m.y, top(x)); if (m.vy === 0) m.y = top(x); } if (fuel <= 0) tell(); }
    if (mode === 'think') {
      wait -= dt; if (wait > 0) return; think ||= plan(); think.t += dt; const m = men[1]; m.ang += (think.ang - m.ang) * Math.min(1, dt * 5); aim = { ang: m.ang, pow: Math.min(think.pow, think.t * .9) };
      if (think.t > 1.15) { kind = think.kind; aim = null; fire(m, think.ang, think.pow); }
      return;
    }
    if (mode === 'fly') {
      const n = 3, d = dt / n;
      for (let s = 0; s < n; s++) balls.forEach(b => {
        if (b.gone) return; b.life += d; b.vx += wind * d; b.vy += pull() * d; b.x += b.vx * d; b.y += b.vy * d;
        if (balloon && Math.hypot(b.x - balloon.x, b.y - balloon.y) < 30) { const m = me(), n = Math.min(25, m.max - m.hp); m.hp += n; pops.push({ x: balloon.x, y: balloon.y - 20, w: n ? '🥛 힘 +' + n : '🥛 명중!', life: 1.6, color: '#7fe0a0' }); note('pop', balloon); if (!rich) for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28); bits.push({ x: balloon.x, y: balloon.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: .6, full: .6, r: 5, color: '#ff9ebb', fall: 1 }); } balloon = null; Sfx.play('win'); }
        const foe = men.find((m, i) => (i !== turn || b.life > .35) && Math.hypot(b.x - m.x, b.y - m.y + 22) < 26);
        if (!foe && b.hop && b.x >= 2 && b.x <= W - 2 && b.y > top(b.x) && b.y < H - 40) {  // 통통: 땅 기울기대로 튕기기
          const a = Math.atan2(top(b.x + 5) - top(b.x - 5), 10), nx = Math.sin(a), ny = -Math.cos(a), dot = b.vx * nx + b.vy * ny; b.vx = (b.vx - 2 * dot * nx) * .72; b.vy = (b.vy - 2 * dot * ny) * .72; b.y = top(b.x) - 2; b.hop--; Sfx.play('jump'); return;
        }
        if (foe || (b.x >= 0 && b.x <= W && b.y > top(b.x)) || b.y > H - 40) { b.gone = true; const hit = b.x > -40 && b.x < W + 40 ? boom(b.x, b.y, b.kind) : false; b.hit = hit; if (hit === 2) pops.push({ x: W / 2, y: H * .3, w: '명중!', life: 1.3, color: '#ffd35c', big: 1 }); }
        else if (b.x < -120 || b.x > W + 120) b.gone = true;
        if (b.main && Math.floor(b.life * 40) !== Math.floor((b.life - d) * 40)) trail.push([b.x, b.y]);
      });
      if (balls.every(b => b.gone)) { if (!balls.some(b => b.hit)) pops.push({ x: W / 2, y: H * .3, w: ['아깝다!', '조금만 더!', '바람을 봐!'][Math.floor(rnd(0, 3))], life: 1.2, color: '#fff', big: 1 }); old[turn] = trail; balls = []; mode = 'rest'; wait = 1.3; }
    } else if (mode === 'rest') { wait -= dt; if (wait > 0) return; const a = men[0].hp <= 0, b = men[1].hp <= 0; if (a || b) return win(a && b ? turn : a ? 1 : 0); turn = 1 - turn; begin(); }
    else if (mode === 'over') { wait += dt; const m = men.find(m => m.happy); if (m && m.vy === 0 && m.y >= top(m.x)) m.vy = -190; }
  }

  // ── 그리기 ──
  const star = (x, y, r, fill = '#ffd35c') => { c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.2832, q = r * (1 + .2 * Math.cos(a * 8)); c.lineTo(x + q * Math.cos(a + t * 5), y + q * Math.sin(a + t * 5)); } c.fillStyle = fill; c.fill(); c.strokeStyle = '#a87a00'; c.lineWidth = 2; c.stroke(); };
  function words(w, x, y, size, color = '#fff', line = '#2b3a67') { c.font = `400 ${size}px Jua, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = size / 4.5; c.strokeText(w, x, y); c.fillStyle = color; c.fillText(w, x, y); }
  function box(x, y, w, h, r, fill, line, wide = 3) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = wide; c.stroke(); } }
  function man(m, i) {
    const x = m.x, y = m.y, slope = Math.atan2(top(x + 14) - top(x - 14), 28) * (m.y >= top(m.x) - 2 ? 1 : 0), paint = i ? (two ? ['#e2607a', '#8a2346'] : ['#6b7a5e', '#333d2c']) : ['#4f8fe8', '#22477f'];
    c.save(); c.translate(x, y); c.rotate(clamp(slope, -.6, .6)); c.scale(Z, Z);
    if (m.hurt && Math.floor(m.hurt * 14) % 2) c.globalAlpha = .5;
    const look = i ? {} : App.partsOf(App.wearing), skin = m.skin || (i ? (two ? '#f0b49a' : '#a8714a') : '#e2ab62');
    c.save(); c.translate(0, -39); c.scale(.98, .98); if (mode === 'over' && !m.happy) c.rotate(.35 * (i ? 1 : -1)); [look.cape, App.BODY, look.eyes, look.hat].forEach(l => (l || []).forEach(([d, fill, line, wide]) => { if (fill) { c.fillStyle = fill === '#e2ab62' ? skin : fill; c.fill(path(d)); } if (line) { c.strokeStyle = line; c.lineWidth = wide || 1.5; c.lineJoin = 'round'; c.stroke(path(d)); } })); c.restore();
    c.save(); c.translate(0, -24); c.rotate(-m.ang - clamp(slope, -.6, .6)); c.translate(-(m.kick || 0) * 7, 0); box(4, -6, 32, 12, 4, paint[0], paint[1]); box(30, -8, 8, 16, 3, paint[1]); c.restore();
    box(-24, -27, 48, 18, 8, paint[0], paint[1]); box(-28, -13, 56, 14, 7, '#39425e', '#1b2238'); [-18, -6, 6, 18].forEach(q => { c.beginPath(); c.arc(q, -6, 4, 0, 7); c.fillStyle = '#aab4d0'; c.fill(); }); c.beginPath(); c.arc(0, -19, 4.5, 0, 7); c.fillStyle = '#ffd35c'; c.fill(); c.restore(); c.globalAlpha = 1;
    if (mode === 'aim' && i === turn) { c.beginPath(); const b = y - 96 + Math.sin(t * 5) * 4; c.moveTo(x - 9, b); c.lineTo(x + 9, b); c.lineTo(x, b + 11); c.fillStyle = '#ffd35c'; c.fill(); c.strokeStyle = '#2b3a67'; c.lineWidth = 2; c.stroke(); }
  }
  function draw() {
    const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); if (rich) { c.clearRect(0, 0, W, H); return hud(k); } if (shake) c.translate(rnd(-1, 1) * shake, rnd(-1, 1) * shake);
    const q = place.c, s = c.createLinearGradient(0, 0, 0, H * .8); s.addColorStop(0, q[0]); s.addColorStop(1, q[1]); c.fillStyle = s; c.fillRect(-20, -20, W + 40, H + 40);
    if (place.stars) { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t + i)); c.fillRect(i * 241.7 % W, i * 157.3 % (H * .6), i % 4 ? 2 : 3.5, i % 4 ? 2 : 3.5); } c.globalAlpha = 1; }
    c.beginPath(); c.arc(W * .8, H * .2, place.stars ? 40 : 32, 0, 7); c.fillStyle = place.sun; c.fill(); if (place.stars) { c.fillStyle = '#6cc070'; c.beginPath(); c.ellipse(W * .78, H * .19, 14, 9, .5, 0, 7); c.ellipse(W * .82, H * .215, 11, 7, -.4, 0, 7); c.fill(); }
    else { c.fillStyle = '#ffffffcc'; [[.12, .17, 1], [.5, .11, .8], [.92, .3, .9]].forEach(([x, y, z], i) => { const a = ((x * W + t * (5 + wind * .16) * (1 + i * .2)) % (W + 160) + W + 160) % (W + 160) - 80; [[0, 0, 20], [24, -9, 25], [50, 0, 19]].forEach(([d, e, r]) => { c.beginPath(); c.arc(a + d * z, y * H + e * z, r * z, 0, 7); c.fill(); }); }); }
    c.fillStyle = q[2]; [[.15, .7, 190], [.6, .73, 230], [1, .69, 180]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x * W, y * H + 60, r, 130, 0, 0, 7); c.fill(); });
    if (place.snow) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const y = (i * 97 + t * (40 + i % 5 * 12)) % H; c.beginPath(); c.arc(((i * 173 + t * wind * .5 + Math.sin(t + i) * 14) % W + W) % W, y, 2 + i % 3, 0, 7); c.fill(); } }
    if (balloon) { const b = balloon, y = b.y + Math.sin(b.a * 1.6) * 7; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, y); c.lineTo(b.x, y + 34); c.stroke(); c.beginPath(); c.ellipse(b.x, y - 6, 20, 24, 0, 0, 7); c.fillStyle = '#ff7f9f'; c.fill(); c.beginPath(); c.ellipse(b.x - 7, y - 13, 5, 7, .5, 0, 7); c.fillStyle = '#ffffff88'; c.fill(); c.font = '24px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('🥛', b.x, y + 52); }
    // 땅
    const ground = off => { c.beginPath(); c.moveTo(-20, H + 20); c.lineTo(-20, land[0] + off); for (let x = 0; x <= W; x += 3) c.lineTo(x, land[x] + off); c.lineTo(W + 20, land[W] + off); c.lineTo(W + 20, H + 20); c.closePath(); };
    decor.forEach(d => { const y = top(d.x); if (place.stars) { c.fillStyle = q[4]; c.beginPath(); c.ellipse(d.x, y + 20, 22 * d.s, 7 * d.s, 0, 0, 7); c.fill(); return; } c.save(); c.translate(d.x, y + 3); c.scale(d.s, d.s); if (place === PLACES[2]) { c.strokeStyle = '#a8692f'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, -26, 10, -46); c.stroke(); c.fillStyle = '#3f9a5a'; [-2.8, -2, -1.1, -.3].forEach(a => { c.save(); c.translate(10, -47); c.rotate(a); c.beginPath(); c.ellipse(15, 0, 16, 5, 0, 0, 7); c.fill(); c.restore(); }); } else if (place === PLACES[3]) { c.fillStyle = '#4f8a4a'; box(-5, -34, 10, 36, 5, '#4f8a4a'); box(-15, -25, 6, 14, 3, '#4f8a4a'); box(-13, -16, 10, 5, 2, '#4f8a4a'); } else { c.fillStyle = '#8a5a2c'; c.fillRect(-3, -10, 6, 12); c.fillStyle = place.snow ? '#4a8f78' : '#3f8f4c'; [[0, 22], [-11, 17], [-22, 12]].forEach(([o, w]) => { c.beginPath(); c.moveTo(-w, -8 + o); c.lineTo(0, -34 + o); c.lineTo(w, -8 + o); c.fill(); }); if (place.snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-6, -46); c.lineTo(0, -56); c.lineTo(6, -46); c.fill(); } } c.restore(); });
    ground(0); c.fillStyle = q[3]; c.fill(); ground(11); c.fillStyle = q[4]; c.fill(); ground(70); c.fillStyle = q[5]; c.fill(); c.save(); ground(16); c.clip(); c.fillStyle = q[5]; c.globalAlpha = .35; for (let i = 0; i < 34; i++) { c.beginPath(); c.ellipse(i * 71.3 % W, H * .5 + i * 53.7 % (H * .5), 6 + i % 4 * 2, 4 + i % 3, 0, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1;
    // 지난번에 쏜 길
    if ((mode === 'aim') && old[turn]) { c.fillStyle = '#ffffff77'; old[turn].forEach(([x, y], i) => { if (i % 3 === 0) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } }); }
    men.forEach(man);
    if (aim) {  // 겨누는 선
      const m = me(), [x0, y0] = muzzle(m); let x = x0, y = y0, vx = Math.cos(aim.ang) * CANNON.power * aim.pow, vy = -Math.sin(aim.ang) * CANNON.power * aim.pow;
      if (mode === 'aim') for (let i = 0; i < 26; i++) { vx += wind * .022; vy += pull() * .022; x += vx * .022; y += vy * .022; if (i % 2) { c.globalAlpha = 1 - i / 28; c.beginPath(); c.arc(x, y, 5 - i * .12, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#2b3a67'; c.lineWidth = 1.5; c.stroke(); } } c.globalAlpha = 1;
      box(m.x - 38, m.y + 14, 76, 13, 6, '#2b3a67'); box(m.x - 36, m.y + 16, Math.max(8, 72 * aim.pow), 9, 4, aim.pow > .8 ? '#ff6b6b' : aim.pow > .5 ? '#ffd35c' : '#7fe0a0');
    }
    trail.forEach(([x, y], i) => { if (mode !== 'fly') return; c.globalAlpha = Math.max(0, 1 - (trail.length - i) / 16); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = '#fff6cf'; c.fill(); }); c.globalAlpha = 1;
    balls.forEach(b => { if (b.gone) return; if (b.y < 10) { c.beginPath(); c.moveTo(b.x, 96); c.lineTo(b.x - 11, 114); c.lineTo(b.x + 11, 114); c.fillStyle = '#ffd35c'; c.fill(); } star(b.x, b.y, b.kind === 'big' ? 17 : b.kind === 'three' ? 8 : 11, { big: '#ff9ebb', bounce: '#7fe0a0', dig: '#c98f45' }[b.kind] || '#ffd35c'); });
    bits.forEach(b => { c.globalAlpha = clamp(b.life / b.full * 1.5, 0, 1); if (b.ring) { c.beginPath(); c.arc(b.x, b.y, b.ring * (1.25 - b.life / b.full * .7), 0, 7); c.fillStyle = '#fff4c4'; c.fill(); } else { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = b.color; c.fill(); } }); c.globalAlpha = 1;
    hud(k);
  }
  // 글자와 힘 표시 (3D에서도 같이 씀)
  function hud(k) {
    if (rich && aim) { const m = me(), q = World3D.stage.map(m.x, m.y + 34), x = clamp(q[0] * W, 50, W - 50), y = q[1] * H; box(x - 45, y, 90, 15, 7, '#2b3a67'); box(x - 43, y + 2, Math.max(9, 86 * aim.pow), 11, 5, aim.pow > .8 ? '#ff6b6b' : aim.pow > .5 ? '#ffd35c' : '#7fe0a0'); }
    pops.forEach(p => { c.globalAlpha = Math.min(1, p.life * 2); const q = rich && !p.big && World3D.stage.map(p.x, p.y); words(p.w, q ? clamp(q[0] * W, 40, W - 40) : p.x, q ? q[1] * H : p.y, p.big ? 46 : 30, p.color); }); c.globalAlpha = 1; c.setTransform(k, 0, 0, k, 0, 0);
    // 위쪽 표시
    men.forEach((m, i) => { const x = i ? W - 206 : 10, col = i ? (two ? '#e2607a' : '#8a9a78') : '#4f8fe8'; box(x, 12, 196, 46, 16, turn === i && mode !== 'over' ? '#ffffff' : '#ffffffb0'); c.font = '400 19px Jua, sans-serif'; c.textAlign = i ? 'right' : 'left'; c.fillStyle = '#2b3a67'; c.fillText(m.name, i ? x + 182 : x + 14, 33); c.textAlign = i ? 'left' : 'right'; c.fillText(Math.ceil(m.show), i ? x + 14 : x + 182, 33); box(x + 13, 40, 170, 10, 5, '#d5dcef'); const w = 170 * m.show / m.max; if (w > 4) box(i ? x + 183 - w : x + 13, 40, w, 10, 5, m.show < 30 ? '#ff6b6b' : col); });
    const n = Math.round(Math.abs(wind) / 19); words(wind ? (wind < 0 ? '◀'.repeat(n || 1) : '') + ' 바람 ' + (n || 1) + ' ' + (wind > 0 ? '▶'.repeat(n || 1) : '') : '바람 없음', W / 2, 86, 20);
    if (mode === 'aim' && !drag && round < 3) words('손가락으로 당겼다가 놓아봐!', W / 2, 120, 22, '#ffd35c');
    if (mode === 'think') words(men[1].name + '이 생각하는 중...', W / 2, 120, 20);
    if (mode === 'over' && wait > .3) { const i = men.findIndex(m => m.happy); words(two ? men[i].name + ' 승리! 🎉' : i ? '아쉬워! 다시 해보자' : trip ? '통과! ' + '⭐'.repeat(men[0].stars) : '내가 이겼다! 🎉', W / 2, H * .3, 40, '#ffd35c'); }
  }
  function loop(now) { if (!on || rich) return; const dt = Math.min(.034, (now - last) / 1000 || 0); last = now; if (mode !== 'menu') { step(dt); draw(); } id = requestAnimationFrame(loop); }
  function size() { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; if (rich) World3D.fit(); if (mode === 'menu') H = clamp(W * b.height / b.width, 620, 1300); cv.width = Math.round(b.width * d); cv.height = Math.round(b.width * d * H / W); }
  function at(e) { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.width * W]; }
  return {
    init(canvas, f) {
      cv = canvas; c = cv.getContext('2d'); tell = f; let finger = null;
      cv.addEventListener('pointerdown', e => { e.preventDefault(); if (mode !== 'aim' || finger !== null) return; finger = e.pointerId; drag = at(e); aim = null; });
      addEventListener('pointermove', e => { if (e.pointerId !== finger || !drag || mode !== 'aim') return; const [x, y] = at(e), dx = drag[0] - x, dy = y - drag[1], far = Math.hypot(dx, dy); if (far < 14) { aim = null; return; } let a = Math.atan2(dy, dx); if (a < 0) a = a < -Math.PI / 2 ? Math.PI : 0; a = clamp(a, .05, Math.PI - .05); aim = { ang: a, pow: clamp(far / 210, .12, 1) }; me().ang = a; });
      const up = e => { if (e.pointerId !== finger) return; finger = null; drag = null; const a = aim; aim = null; if (a && mode === 'aim' && e.type === 'pointerup') fire(me(), a.ang, a.pow); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', () => { if (on) size(); });
    },
    open() { if (on) return; on = true; mode = 'menu'; size(); last = performance.now(); id = requestAnimationFrame(loop); }, close() { if (rich && World3D.host === w3.host) World3D.close(); rich = false; on = false; walk = 0; cancelAnimationFrame(id); }, get rich() { return rich; },
    start(a, b, no) { if (!w3 && typeof World3D !== 'undefined') { w3 = World3D.wrap(cv, 'cannon-3d', 'cannon', () => { if (w3.use()) enter(); else leave(); }, cv.parentElement); w3.flip.classList.add('up'); } leave(); mode = 'menu'; size(); start(a, b, no); if (w3) enter(); }, walk(n) { walk = n; }, pick(k) { if (mode === 'aim' && me().left[k] > 0) { kind = k; tell(); } }, menu() { mode = 'menu'; tell(); },
    get s() { return { mode, turn, two, trip, level, kind, fuel, wind, men, balls, place, round, left: men[turn] && men[turn].left }; }, _test: { step, draw, plan, fire, set wind(v) { wind = v; }, set place(i) { place = PLACES[i]; }, land: () => land }
  };
})();

// 화면과 버튼
if (FEATURES.cannon) (() => {
  const { screen, tile, on, load } = App;
  screen('cannon', '별사탕 대포', '<div id="cannon-box"><canvas id="cannon" aria-label="별사탕 대포 게임"></canvas><button class="walk" id="walk-l" aria-label="왼쪽으로 가기">◀</button><button class="walk" id="walk-r" aria-label="오른쪽으로 가기">▶</button><div id="cannon-menu" class="page"></div></div><div id="cannon-bar"></div>', null);
  const menu = $('cannon-menu'), bar = $('cannon-bar'); let again = [false, 1];
  function drawMenu(result) {
    menu.innerHTML = ''; menu.hidden = false; bar.style.visibility = 'hidden'; const box = add('div', '', 'box', menu); add('h3', result || '💥 별사탕 대포', '', box); if (!result) { add('p', '손가락으로 당겼다가 놓으면 발사! 멀리 당길수록 세게 날아가.', '', box); add('p', '바람 방향을 잘 보고, 풍선을 맞히면 힘이 나는 우유를 줘.', 'note', box); }
    if (result) add('button', '한 판 더!', 'big', menu).onclick = () => play(...again);
    const done = load('cannon-trip', []).filter(Boolean).length; add('button', '👨‍👦 둘이서 하기', 'big two', menu).onclick = () => play(true, 1);
    add('button', '🗺️ 대포 여행 · ' + done + ' / ' + TRIP.length, 'big trip', menu).onclick = drawTrip; add('p', '컴퓨터와 하기', '', menu);
    [['초보 건빵', 3], ['용감한 건빵', 5], ['대장 건빵', 8]].forEach(([n, prize], i) => { const w = load('cannon-win' + (i + 1), 0); add('button', ['🙂', '😎', '👑'][i] + ' ' + n + ' · 이기면 ⭐' + prize + (w ? ' (' + w + '번 이김)' : ''), 'big soft', menu).onclick = () => play(false, i + 1); });
  }
  function drawTrip() {
    menu.innerHTML = ''; menu.hidden = false; bar.style.visibility = 'hidden'; menu.scrollTop = 0; const l = load('cannon-trip', []), done = l.filter(Boolean).length, box = add('div', '', 'box', menu);
    add('h3', '🗺️ 대포 여행', '', box); add('p', '3곳을 통과하면 🏐 통통사탕, 6곳을 통과하면 ⛏️ 땅파기를 얻어. 힘이 많이 남을수록 별이 많아!', '', box); const grid = add('div', '', 'trip-grid', menu);
    TRIP.forEach(([, name, hp], i) => { const open = i <= done, b = add('button', '', (l[i] ? 'done' : open ? 'next' : '') + (i % 5 === 4 ? ' boss' : ''), grid); add('b', i + 1, '', b); add('span', open ? name : '?', '', b); add('small', l[i] ? '⭐'.repeat(l[i]) + '☆'.repeat(3 - l[i]) : open ? '힘 ' + hp : '🔒', '', b); b.disabled = !open; b.onclick = () => play(false, 1, i + 1); });
    add('button', '뒤로', 'big soft', menu).onclick = () => drawMenu();
  }
  function afterTrip(s, won) {
    menu.innerHTML = ''; menu.hidden = false; bar.style.visibility = 'hidden'; const box = add('div', '', 'box', menu), m = s.men[0], done = load('cannon-trip', []).filter(Boolean).length; add('h3', won ? s.trip + '번째 통과! ' + '⭐'.repeat(m.stars) : '아쉬워! 거의 다 왔어', '', box);
    if (won && m.first && done === 3) add('p', '🏐 통통사탕을 얻었어! 땅에 두 번 튕겨.', '', box); if (won && m.first && done === 6) add('p', '⛏️ 땅파기를 얻었어! 땅을 깊게 파.', '', box); if (won && m.first && done === TRIP.length) add('p', '👑 대포 여행을 모두 마쳤어! 정말 대단해!', '', box); if (!won) add('p', '바람 숫자를 보고, 지난번에 날아간 점선을 보면서 조금씩 고쳐봐.', '', box);
    if (won && s.trip < TRIP.length) add('button', '다음: ' + TRIP[s.trip][1], 'big', menu).onclick = () => play(false, 1, s.trip + 1); add('button', won ? '한 번 더' : '다시 도전', won ? 'big soft' : 'big', menu).onclick = () => play(false, 1, s.trip); add('button', '여행 지도 보기', 'big soft', menu).onclick = drawTrip;
  }
  function play(two, level, no = 0) { again = [two, level, no]; menu.hidden = true; bar.style.visibility = ''; Cannon.start(two, level, no); }
  let over = 0;
  function drawBar() {
    const s = Cannon.s; if (s.mode === 'menu') return; clearTimeout(over);
    if (s.mode === 'over') { const i = s.men.findIndex(m => m.happy); over = setTimeout(() => { if (Cannon.s.mode === 'over' && history.state === 'cannon') s.trip ? afterTrip(s, !i) : drawMenu(s.two ? s.men[i].name + ' 승리! 🎉' : i ? '아쉬워! 다음엔 이길 수 있어' : '이겼다! 🎉'); }, 3200); }
    bar.innerHTML = ''; const my = s.mode === 'aim';
    ['walk-l', 'walk-r'].forEach(id => { $(id).disabled = !my || s.fuel <= 0; });
    Object.entries(CANNON.shots).forEach(([k, [name, icon]]) => { const n = s.left ? s.left[k] : 0; if (k === 'bounce' && load('cannon-trip', []).filter(Boolean).length < 3 || k === 'dig' && load('cannon-trip', []).filter(Boolean).length < 6) return; const b = add('button', '', 'ammo' + (s.kind === k && my ? ' on' : ''), bar); add('i', icon, '', b); add('span', name + (n > 50 ? '' : ' ' + n), '', b); b.disabled = !my || !n; b.onclick = () => Cannon.pick(k); });
  }
  [['walk-l', -1], ['walk-r', 1]].forEach(([id, n]) => { $(id).onpointerdown = e => { e.preventDefault(); Cannon.walk(n); }; $(id).oncontextmenu = e => e.preventDefault(); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => Cannon.walk(0)));
  Cannon.init($('cannon'), drawBar);
  on('show', n => { if (n === 'cannon') { Cannon.open(); drawMenu(); } else { clearTimeout(over); Cannon.close(); } });
  tile('💥', '별사탕 대포', () => go('cannon'), 'play', 1, '둘이서 대결!');
  $('tiles').prepend($('tiles').lastChild);
})();
