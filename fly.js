// 전투기 조종사: 링을 통과하고 별사탕으로 풍선을 터뜨리는 3D 비행 (그림은 fly3d.js)
// ★ 코스: 길이(m), 하늘 빛깔, 처음 말
const FLY_COURSES = [
  { id: 'river', icon: '🏙️', name: '서울 한강', words: '다리와 빌딩 숲 위로!', len: 3600, go: '관제탑: 이륙해도 좋다. 한강을 따라 날아라!' },
  { id: 'peak', icon: '🏔️', name: '설악산 계곡', words: '단풍 든 산 사이로!', len: 3900, go: '관제탑: 계곡 바람이 세다. 조심해서 날아라!' },
  { id: 'dokdo', icon: '🏝️', name: '독도 하늘', words: '동해를 건너 독도까지!', len: 4200, go: '관제탑: 목표는 독도! 갈매기를 조심해라!' }];
if (FEATURES.fly && FEATURES.jets && typeof World3D !== 'undefined' && typeof VIEWS3D !== 'undefined' && VIEWS3D.fly && VIEWS3D.jetshow) (() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.floor(Math.random() * l.length)];
  screen('fly', '✈️ 전투기 조종사', '<div class="w3-box"><div id="fly-3d"></div><div id="fly-hud" hidden><div id="fly-top"><span id="fly-hp"></span><b id="fly-point"></b><span id="fly-speed"></span></div><div id="fly-road"><i></i><u>✈️</u></div></div><div id="fly-big"></div><div id="fly-talk"></div><div id="fly-stick" hidden><i></i></div><div id="fly-menu" class="page"></div></div><div id="fly-btn" hidden></div>', () => menu());
  tile('🛩️', '전투기 조종사', () => go('fly'), 'play', 6, '3D로 하늘을 날아!');
  { const t = $('tiles'), me = t.lastChild, first = [...t.children].find(b => b.dataset.group === 'play'); if (first !== me) t.insertBefore(me, first.nextSibling); }
  let jet = JETS.find(j => j.name === load('fly-jet', 'KF-21 보라매')) || JETS[JETS.length - 1], G = null, course = FLY_COURSES[0], stick = null, keys = {}, hudT = 0;
  const box = $('fly-3d'), hud = $('fly-hud'), btn = $('fly-btn'), medal = ['', '🥉', '🥈', '🥇'];
  on('show', n => { if (n !== 'fly') stop(); });
  function stop() { G = null; stick = null; keys = {}; if (World3D.host === box) World3D.close(); hud.hidden = btn.hidden = $('fly-stick').hidden = true; $('fly-talk').className = $('fly-big').className = ''; }
  const power = j => ({ fast: clamp(.9 + (j.kmh - 500) / 2600 * .24, .88, 1.16), turn: clamp(1.28 - j.len / 48, .84, 1.2) });
  const bars = n => '●'.repeat(n) + '○'.repeat(5 - n);

  function menu() {
    stop(); const m = clear($('fly-menu')), best = load('fly-best', {}), won = load('fly-medal', {}); m.hidden = false; World3D.load().catch(() => {});
    const x = add('div', '', 'box', m); add('h3', '✈️ 내 전투기 고르기', '', x); const r = add('div', '', 'fly-jets', x), info = add('p', '', 'fly-info', x), tell = () => { const p = power(jet); info.textContent = jet.name + ' · 빠르기 ' + bars(Math.round((p.fast - .88) / .07) + 1) + ' · 돌기 ' + bars(Math.round((p.turn - .84) / .09) + 1); };
    [...JETS].sort((a, b) => !!b.rok - !!a.rok || yearOf(b) - yearOf(a)).forEach(j => { const b = add('button', '', j === jet ? 'on' : '', r); b.innerHTML = App.jetArt(j); add('span', j.name + (j.rok ? ' 🇰🇷' : ''), '', b); b.onclick = () => { jet = j; save('fly-jet', j.name); r.querySelectorAll('.on').forEach(e => e.classList.remove('on')); b.classList.add('on'); tell(); }; }); tell(); requestAnimationFrame(() => { const e = r.querySelector('.on'); if (e) r.scrollLeft = e.offsetLeft - r.clientWidth / 2 + e.offsetWidth / 2; });
    const y = add('div', '', 'box', m); add('h3', '🗺️ 어디로 날까?', '', y); FLY_COURSES.forEach(c => { const b = add('button', '', 'foe', y); add('i', c.icon, '', b); const d = add('div', '', '', b); add('b', c.name + ' ' + medal[won[c.id] || 0], '', d); add('small', best[c.id] ? '최고 ' + best[c.id].toLocaleString() + '점' : c.words, '', d); add('span', '출발', '', b); b.onclick = () => begin(c); });
    const z = add('div', '', 'box', m); add('h3', '🎮 이렇게 해', '', z); ['화면을 누른 채 끄는 쪽으로 날아가.', '💛 링을 통과하면 점수! 이어서 통과하면 더 많이.', '⭐ 발사로 풍선을 터뜨리고, 🔥 부스터로 쌩!', '⛈️ 먹구름과 새는 피해. 🌀 회전하는 동안은 안 다쳐.'].forEach(w => add('p', w, '', z));
  }

  // ── 비행 ──
  async function begin(c) {
    course = c; try { await World3D.load(); } catch { say('이 휴대폰에서는 3D를 열 수 없어. 인터넷을 확인하고 다시 해 봐'); return; } if (history.state !== 'fly') return;
    $('fly-menu').hidden = true; hud.hidden = btn.hidden = false; btn.innerHTML = '';
    G = make(c, jet); World3D.open(box, 'fly', G, step); talk(c.go);
    [['🔥', '부스터', 'boost'], ['🌀', '회전', 'roll'], ['⭐', '발사!', 'fire']].forEach(([i, n, k]) => { const b = add('button', '', k, btn); add('i', i, '', b); add('span', n, '', b); b.onpointerdown = e => { e.preventDefault(); b.classList.add('down'); press(k, true); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { b.classList.remove('down'); press(k, false); }; b.onclick = e => { if (!e.detail) { press(k, true); setTimeout(() => press(k, false), 400); } }; });
  }
  function make(c, j) {
    const p = power(j), g = { jet: j, course: c, x: 0, y: 1.1, vx: 0, vy: 0, ax: 0, ay: 0, d: 0, v: 0, t: 0, hp: 3, point: 0, combo: 0, best: 0, rings: 0, all: 0, pops: 0, hits: 0, fuel: .5, boost: 0, want: false, roll: 0, safe: 0, cool: 0, mode: 'start', end: 0, things: [], shots: [], fx: [], fast: p.fast, turn: p.turn, loud: false };
    const a = rnd(0, 6), b = rnd(0, 6), wide = c.id === 'peak' ? 7 : 9, px = d => wide * Math.sin(d / 250 + a) + 2.5 * Math.sin(d / 90 + b), py = d => 11.5 + 4.5 * Math.sin(d / 290 + b) + 1.8 * Math.sin(d / 110 + a); let n = 0;
    for (let d = 460; d < c.len - 120; d += 112 - Math.min(18, d / 220)) {
      const gold = ++n % 6 === 0; g.things.push({ k: 'ring', d, x: px(d), y: py(d), r: gold ? 2.9 : 3.5 - d / c.len * .5, gold }); g.all++;
      for (let i = 1; i < 4; i++) { const e = d + i * 24; g.things.push({ k: 'star', d: e, x: px(e), y: py(e), r: 1.9 }); }
      if (n % 2) g.things.push({ k: 'balloon', d: d + 60, x: clamp(px(d + 60) + pick([-1, 1]) * rnd(4, 8), -13, 13), y: clamp(py(d + 60) + rnd(-3, 4), 4.5, 19), r: 1.7, c: n });
      if (d > 800 && n % 3 === 1) { const q = pick([-1, 1]); g.things.push({ k: 'storm', d: d + 56, x: clamp(px(d + 56) + q * rnd(4.5, 7), -15, 15), y: py(d + 56) + rnd(-2, 3), r: 2.5 }); }
      if (d > 1400 && n % 5 === 2) g.things.push({ k: 'bird', d: d + 40, x: px(d + 40) + rnd(-3, 3), y: py(d + 40) + pick([-1, 1]) * rnd(3.5, 5), r: 1.5, w: rnd(0, 6) });
    } return g;
  }
  function press(k, down) { if (!G || G.mode === 'end') return; if (k === 'boost') G.want = down; if (!down) return; if (k === 'roll' && G.roll <= 0 && G.t > 3) { G.roll = .75; Sfx.play('jump'); } if (k === 'fire') fire(); }
  function fire() { if (G.cool > 0 || G.mode !== 'fly') return; G.cool = .32; const goal = G.things.filter(o => o.k === 'balloon' && !o.done && !o.aim && o.d - G.d > 8 && o.d - G.d < 190 && Math.abs(o.x - G.x) < 14 && Math.abs(o.y - G.y) < 12).sort((a, b) => a.d - b.d)[0]; if (goal) goal.aim = true; G.shots.push({ x: G.x + (G.shots.length % 2 ? 1 : -1), y: G.y - .3, d: G.d + 3, goal, t: 0 }); Sfx.play('fire'); }
  const fx = (n, d) => { const s = World3D.stage; if (s) s.fx(n, d); };
  function step(dt) {
    const g = G; if (!g) return; g.t += dt; ['cool', 'safe'].forEach(k => { g[k] = Math.max(0, g[k] - dt); }); g.roll = Math.max(0, g.roll - dt);
    if (keys.left || keys.right || keys.up || keys.down) { g.ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); g.ay = (keys.up ? 1 : 0) - (keys.down ? 1 : 0); } else if (!stick && !g.auto) g.ax = g.ay = 0;
    const full = 62 * g.fast; if (g.want && g.fuel > 0 && g.mode === 'fly') { g.fuel = Math.max(0, g.fuel - dt * .3); g.boost = Math.min(1, g.boost + dt * 3); } else g.boost = Math.max(0, g.boost - dt * 1.8);
    if (g.boost > .85 && !g.loud && g.mode === 'fly') { g.loud = true; if (g.jet.mach) { fx('boom', g); Sfx.play('boom'); if (!g.told) talk('쾅! 소리보다 빨라졌어! 이 소리가 소닉붐이야'); } else if (!g.told) talk('프로펠러가 힘껏 돌아간다!'); g.told = true; } if (!g.boost) g.loud = false;
    if (g.mode === 'start') { g.v += (full - g.v) * Math.min(1, dt * .9); if (g.v > full * .62) g.y += (9 - g.y) * Math.min(1, dt * 1.3); if (g.d > 300) { g.mode = 'fly'; big('비행 시작!'); } }
    else if (g.mode === 'fly') {
      g.v += (full * (1 + g.boost * .75) - g.v) * Math.min(1, dt * 2.5); const m = 17 * g.turn; g.vx += (g.ax * m - g.vx) * Math.min(1, dt * 5.5); g.vy += (g.ay * m * .85 - g.vy) * Math.min(1, dt * 5.5); g.x += g.vx * dt; g.y += g.vy * dt; if (Math.abs(g.x) > 15) { g.x = clamp(g.x, -15, 15); g.vx = 0; } if (g.y < 3.2 || g.y > 21) { g.y = clamp(g.y, 3.2, 21); g.vy = 0; }
      if (g.d > g.course.len) finish();
    } else { g.end += dt; g.v += (full * 1.1 - g.v) * dt; g.x += (0 - g.x) * dt * 1.5; g.vx *= .96; g.y += (13 + g.end * 1.4 - g.y) * dt * 1.5; if (g.end > 3.4 && g.mode === 'end') { g.mode = 'over'; result(); } }
    g.d += g.v * dt;
    if (g.mode === 'fly') for (const o of g.things) {
      if (o.done || o.d > g.d + 3) continue; const far = Math.hypot(o.x - g.x, o.y - g.y); if (o.k === 'star' && far < o.r + (g.boost > .5 ? 1 : 0) && o.d > g.d - 3) { o.done = true; g.point += 5; g.fuel = Math.min(1, g.fuel + .03); fx('star', o); Sfx.play('coin'); continue; } if (o.d > g.d) continue; o.done = true;
      if (o.k === 'ring') { if (far < o.r + .5) { o.win = true; g.rings++; g.combo++; g.best = Math.max(g.best, g.combo); const s = (o.gold ? 40 : 20) * Math.min(5, 1 + Math.floor(g.combo / 3)); g.point += s; g.fuel = Math.min(1, g.fuel + (o.gold ? .5 : .12)); fx('ring', o); Sfx.play('ding'); if (o.gold) big('황금 링! +' + s); else if (g.combo % 5 === 0) big(g.combo + '번 연속! 🔥'); else if (far < .9) big('한가운데! 👏'); } else { if (g.combo > 4) talk('관제탑: 괜찮다, 다음 링을 봐라!'); g.combo = 0; } }
      else if ((o.k === 'storm' || o.k === 'bird' || o.k === 'balloon') && far < o.r + .75) { if (g.roll > 0 || g.safe > 0) { if (o.k === 'balloon') pop(o); continue; } if (o.k === 'balloon') { pop(o); continue; } hurt(o); }
    }
    g.shots.forEach(s => { s.t += dt; s.d += (g.v + 130) * dt; if (s.goal && !s.goal.done) { const k = Math.min(1, dt * 9); s.x += (s.goal.x - s.x) * k; s.y += (s.goal.y - s.y) * k; if (s.d >= s.goal.d - 2) { pop(s.goal); s.t = 9; } } }); g.shots = g.shots.filter(s => s.t < 1.5);
    hudT -= dt; if (hudT <= 0) { hudT = .1; draw(); }
  }
  function pop(o) { o.done = true; o.gone = true; G.pops++; G.point += 30; fx('pop', o); Sfx.play('hit'); }
  function hurt(o) { const g = G; g.hp--; g.hits++; g.combo = 0; g.safe = 1.8; fx('hurt', o); Sfx.play('hit'); if (navigator.vibrate) navigator.vibrate(70); if (g.hp <= 0) { big('비상 착륙!'); g.mode = 'end'; g.lost = true; g.end = .6; btn.hidden = true; } else talk(o.k === 'storm' ? '앗, 번개다! 먹구름은 피하자' : '새와 부딪힐 뻔했어! 진짜 비행기도 새를 조심해'); }
  function finish() { const g = G; g.mode = 'end'; g.want = false; btn.hidden = true; $('fly-stick').hidden = true; stick = null; if (!g.hits) g.point += 200; fx('party', g); big(g.hits ? '도착!' : '하나도 안 다쳤어! +200'); talk('관제탑: 훌륭한 비행이었다!'); Sfx.play('win'); }
  function draw() { const g = G; if (!g) return; $('fly-hp').textContent = '❤️'.repeat(Math.max(0, g.hp)) + '🤍'.repeat(3 - Math.max(0, g.hp)); $('fly-point').textContent = g.point.toLocaleString() + '점'; $('fly-speed').textContent = Math.round(g.jet.kmh * Math.min(1, g.v / (62 * g.fast * 1.75)) / 10) * 10 + 'km/h'; const k = Math.min(100, g.d / g.course.len * 100); $('fly-road').firstChild.style.width = k + '%'; $('fly-road').lastChild.style.left = k + '%'; const b = btn.querySelector('.boost'); if (b) { b.style.setProperty('--p', g.fuel * 100 + '%'); b.classList.toggle('full', g.fuel > .95); } }
  const show = (id, w) => { const e = $(id); e.textContent = w; e.className = ''; void e.offsetWidth; e.className = 'go'; }, big = w => show('fly-big', w), talk = w => show('fly-talk', '📻 ' + w);
  function result() {
    const g = G, part = g.rings / g.all, rank = g.lost ? 0 : part >= .85 ? 3 : part >= .6 ? 2 : 1, best = load('fly-best', {}), won = load('fly-medal', {}), fresh = g.point > (best[g.course.id] || 0); if (fresh) { best[g.course.id] = g.point; save('fly-best', best); } if (rank > (won[g.course.id] || 0)) { won[g.course.id] = rank; save('fly-medal', won); } const used = load('fly-used', []); if (!g.lost && !used.includes(g.jet.name)) save('fly-used', [...used, g.jet.name]); emit('played', 'fly');
    const c = g.course, j = g.jet, pay = g.lost ? 1 : 2 + rank * 2 + Math.min(4, Math.floor(g.pops / 4)); stop(); const m = clear($('fly-menu')), x = add('div', '', 'box sp-end', m); m.hidden = false; add('div', rank ? medal[rank] : '🪂', 'cup', x); add('h3', g.lost ? '무사히 비상 착륙!' : ['', '비행 성공!', '멋진 비행이야!', '최고의 조종사!'][rank], '', x); add('p', g.point.toLocaleString() + '점' + (fresh ? ' 🎉 새 기록!' : ' · 최고 ' + best[c.id].toLocaleString() + '점'), '', x); add('p', '💛 링 ' + g.rings + ' / ' + g.all + ' · 🎈 풍선 ' + g.pops + ' · 🔥 최고 ' + g.best + '번 연속', '', x); if (rank < 3) add('p', rank ? '링을 더 많이 통과하면 ' + medal[rank + 1] + ' 메달!' : '다치기 전에 🌀 회전을 써 봐!', 'note', x);
    const k = add('div', '', 'box', m); add('h3', '💡 ' + j.name, '', k); add('p', j.fact, '', k); earn(pay, '비행 완료'); if (rank > 1) emit('win'); add('button', '한 번 더', 'big', m).onclick = () => begin(c); add('button', '다른 코스나 전투기 고르기', 'big soft', m).onclick = menu; add('button', '도감에서 ' + j.name + ' 보기', 'big soft', m).onclick = () => go('item:jets:' + JETS.indexOf(j));
  }

  // ── 손가락과 글자판 ──
  const knob = $('fly-stick'), area = $('fly-screen').querySelector('.w3-box');
  area.addEventListener('pointerdown', e => { if (!G || e.target.closest('#fly-menu')) return; e.preventDefault(); const b = area.getBoundingClientRect(); stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; knob.hidden = false; knob.style.left = e.clientX - b.left + 'px'; knob.style.top = e.clientY - b.top + 'px'; knob.firstChild.style.transform = ''; try { area.setPointerCapture(e.pointerId); } catch {} });
  area.addEventListener('pointermove', e => { if (!G || !stick || e.pointerId !== stick.id) return; let x = (e.clientX - stick.x) / 52, y = (e.clientY - stick.y) / 52; const l = Math.hypot(x, y); if (l > 1) { stick.x += (x - x / l) * 52 * .5; stick.y += (y - y / l) * 52 * .5; x /= l; y /= l; } G.ax = x; G.ay = -y; knob.firstChild.style.transform = `translate(${x * 30}px, ${y * 30}px)`; });
  const lift = e => { if (stick && e.pointerId === stick.id) { stick = null; knob.hidden = true; if (G) G.ax = G.ay = 0; } }; area.addEventListener('pointerup', lift); area.addEventListener('pointercancel', lift);
  const K = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }; addEventListener('keydown', e => { if (!G || history.state !== 'fly') return; if (K[e.key]) { keys[K[e.key]] = true; e.preventDefault(); } else if (e.code === 'Space') { press('fire', true); e.preventDefault(); } else if (e.key === 'Shift') press('boost', true); else if (e.key === 'r' || e.key === 'ㄱ') press('roll', true); }); addEventListener('keyup', e => { if (K[e.key]) keys[K[e.key]] = false; if (e.key === 'Shift' && G) press('boost', false); });
  App._fly = { get g() { return G; }, begin, step, press };

  // ── 도감: 3D로 돌려보기 ──
  let show3 = null; on('show', n => { if (n !== 'item' && show3) { if (World3D.host === show3) World3D.close(); show3 = null; } });
  on('itemdrawn', ({ id, item, body }) => {
    if (show3 && World3D.host === show3) World3D.close(); show3 = null; if (id !== 'jets' || !World3D.want()) return; const b = document.createElement('div'); b.className = 'box jet3'; body.children[0].after(b); add('h3', '🧊 손가락으로 돌려 봐!', '', b); const h = add('div', '3D 모형을 꺼내는 중...', 'jet3-view', b), row = add('div', '', 'jet3-row', b), f = add('button', item.type === '프로펠러' ? '🌀 프로펠러 돌리기' : '🔥 엔진 켜기', '', row), t = add('button', '🛩️ 이걸로 날기', '', row), g = { jet: item, ry: 2.5, rx: .2, spin: 0, held: false, fire: false }; show3 = h; add('p', '비슷하게 만든 모형이야. 진짜 모습은 사진으로 봐!', 'note', b);
    f.onclick = () => { g.fire = !g.fire; f.classList.toggle('on', g.fire); Sfx.play(g.fire ? 'fire' : 'tap'); }; t.onclick = () => { jet = item; save('fly-jet', item.name); go('fly'); }; let px = 0, py = 0, pid = null; h.onpointerdown = e => { pid = e.pointerId; px = e.clientX; py = e.clientY; g.held = true; try { h.setPointerCapture(pid); } catch {} }; h.onpointermove = e => { if (e.pointerId !== pid) return; const d = e.clientX - px; g.ry += d * .011; g.spin = d * .5; g.rx = clamp(g.rx + (e.clientY - py) * .006, -.25, 1); px = e.clientX; py = e.clientY; }; h.onpointerup = h.onpointercancel = () => { pid = null; g.held = false; };
    World3D.load().then(() => { if (show3 !== h || !h.isConnected) return; h.textContent = ''; World3D.open(h, 'jetshow', g); }, () => { if (show3 === h) b.remove(); });
  });
})();
