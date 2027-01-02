// 전투기: 도감, 카드 대결, 경주 (자료는 jet-data.js)
if (FEATURES.jets) (() => {
  const { load, save, on, screen, tile, page, clear, earn } = App, pick = l => l[Math.floor(Math.random() * l.length)], num = n => n.toLocaleString('ko-KR');
  const fast = g => (g.mach ? '마하 ' + g.mach + ' (시속 약 ' + num(g.kmh) + 'km)' : '시속 약 ' + num(g.kmh) + 'km');
  const SEOUL_BUSAN = 325, minutes = v => { const m = SEOUL_BUSAN / v * 60; return m >= 60 ? Math.floor(m / 60) + '시간 ' + Math.round(m % 60) + '분' : Math.floor(m) + '분 ' + Math.round(m % 1 * 60) + '초'; };
  // 옆모습 그림: 프로펠러 / 제트기 / 삼각 날개 / 스텔스. 앞이 오른쪽
  const COLOR = { 프로펠러: '#8fae6b', '첫 제트기': '#b9c3d6', 초음속: '#8fb4d9', '4세대': '#7f93b8', 스텔스: '#566079' };
  const plane = g => {
    const c = g.rok ? '#5b86d6' : COLOR[g.type], line = 'stroke="#22305c" stroke-width="2.5" stroke-linejoin="round"';
    if (g.type === '프로펠러') return `<path d="M-44 -5L-52 -22H-42L-28 -7Q4 -16 34 -8Q42 -4 42 0Q42 7 30 9Q-10 13 -44 1Z" fill="${c}" ${line}/><path d="M-6 -11Q2 -23 16 -10Z" fill="#cfeaff" ${line}/><path d="M-12 2H18L10 8H-8Z" fill="#00000030"/><ellipse class="prop" cx="45" cy="0" rx="2.5" ry="20" fill="#22305c88"/><circle cx="42" cy="0" r="4" fill="#ffd35c" ${line}/>`;
    const tail = g.type === '스텔스' ? 'M-46 -5L-54 -21H-40L-22 -8' : 'M-46 -5L-52 -28H-40L-20 -9';
    return `<path class="flame" d="M-48 -5L-70 1L-48 7Z" fill="#ffb13c"/><path d="${tail}Q8 -14 30 -7L58 1L30 7Q-10 11 -46 7Z" fill="${c}" ${line}/><path d="M8 -11Q18 -21 32 -7Z" fill="#cfeaff" ${line}/><path d="M-30 3H16L-24 13Z" fill="#00000038"/>${g.rok ? '<circle cx="-12" cy="-2" r="4.5" fill="#fff"/><path d="M-16.5 -2a4.5 4.5 0 0 1 9 0Z" fill="#e0342f"/><path d="M-16.5 -2a4.5 4.5 0 0 0 9 0Z" fill="#2f5fc4"/>' : ''}`;
  };
  const art = g => `<svg viewBox="-74 -34 140 56" aria-hidden="true">${plane(g)}</svg>`; App.jetArt = art;

  // ── 도감 ──
  BOOKS.jets = { title: '전투기 도감', thing: '전투기', items: JETS, stories: JET_STORIES, tags: { '🇰🇷 우리 공군': g => !!g.rok },
    safe: '진짜 전투기는 서울 용산 전쟁기념관, 경남 사천 항공우주박물관에서 볼 수 있어! 총이나 포탄처럼 생긴 것을 발견하면 만지지 말고 112에 신고해줘.',
    sub: g => (g.country.length > 9 ? '여러 나라' : g.country) + ' · ' + yearOf(g) + ' · ' + (g.mach ? '마하 ' + g.mach : '시속 ' + num(g.kmh) + 'km') + (g.rok ? ' 🇰🇷' : ''),
    rows: g => [['최고 속도', fast(g)], ['쓰는 군대', g.unit], ['우리 공군', g.rok], ['무기', g.weapon], ['타는 사람', g.crew], ['크기', '길이 ' + g.len + 'm · 날개 ' + g.span + 'm'], ['올라가는 높이', g.high ? '약 ' + num(g.high) + 'm' + (g.high >= 8849 ? ' (에베레스트산의 ' + (g.high / 8849).toFixed(1) + '배)' : '') : ''], ['엔진', g.engines + '개'], ['이름 뜻', g.mean]],
    quiz: items => mix(items).slice(0, 10).map((g, i) => {
      const why = g.name + ': ' + g.country + ', ' + fast(g) + '. ' + g.fact, names = l => mix([...new Set(l.map(o => o.name))]).slice(0, 3);
      const slower = items.filter(o => o.kmh < g.kmh * .85), rok = items.filter(o => o.rok), not = items.filter(o => !o.rok && !/우리 공군/.test(o.unit)), mean = items.filter(o => o.mean && o !== g);
      if (i % 5 === 0 && slower.length >= 3) return ['이 중에서 가장 빠른 전투기는?', [g.name, ...names(slower)], why];
      if (i % 5 === 1) { const r = pick(rok); return ['우리 공군이 쓰는(썼던) 전투기는?', [r.name, ...names(not)], r.name + ': ' + r.rok + '. ' + r.fact]; }
      if (i % 5 === 2 && g.mean) return ['"' + g.name + '"의 이름 뜻은?', [g.mean, ...mix([...new Set(mean.map(o => o.mean).filter(m => m !== g.mean))]).slice(0, 3)], why];
      if (i % 5 === 3 && !g.country.includes('·')) return ['"' + g.name + '"을(를) 만든 나라는?', [g.country, ...mix([...new Set(items.map(o => o.country).filter(c => c !== g.country && !c.includes('·') && !(/소련|러시아/.test(c) && /소련|러시아/.test(g.country))))]).slice(0, 3)], why];
      return ['"' + g.name + '"은(는) 어떤 전투기일까?', [g.type, ...mix(Object.keys(COLOR).filter(t => t !== g.type)).slice(0, 3)], why];
    }) };
  tile('✈️', '전투기 도감', () => go('book:jets'), 'book', 6, JETS.length + '대의 속도와 이야기'); $('tiles').insertBefore($('tiles').lastChild, [...$('tiles').children].find(b => b.dataset.group === 'book'));
  // 자세히 보기에 속도와 크기 막대 붙이기
  on('itemdrawn', ({ id, item: g, body }) => {
    if (id !== 'jets') return; const box = document.createElement('div'); box.className = 'box'; body.children[1].after(box); add('h3', '💨 얼마나 빠를까?', '', box);
    const top = Math.max(g.kmh, 1062), bar = (n, v, me) => { const h = add('div', '', 'hbar jet' + (me ? ' me' : ''), box); add('span', n, '', h); add('i', '', '', h).style.width = v / top * 100 + '%'; add('span', num(v) + 'km', '', h); };
    bar(g.name.split(' ')[0], g.kmh, true); if (g.kmh > 1062) bar('소리', 1062); bar('여객기', 900); bar('KTX', 300); bar('자동차', 100);
    add('p', '이 빠르기로 쭉 날면 서울에서 부산까지 ' + minutes(g.kmh) + '! 1등부터 세면 ' + (JETS.filter(o => o.kmh > g.kmh).length + 1) + '번째로 빨라.', '', box).className = 'jet-say';
    add('h3', '📏 학교 버스랑 비교', '', box); const w = 300 / Math.max(g.len, 12.5), s = add('div', '', 'jet-size', box); s.innerHTML = `<svg viewBox="0 0 310 ${Math.round(g.len * w * .4 + 18 + 3.3 * w)}"><g transform="translate(${g.len * w * .53} ${g.len * w * .25}) scale(${g.len * w / 128})">${plane(g)}</g><g transform="translate(2 ${g.len * w * .4 + 14})"><rect width="${9 * w}" height="${2.7 * w}" rx="5" fill="#ffd35c" stroke="#22305c" stroke-width="2.5"/>${[.6, 2.4, 4.2, 6].map(x => `<rect x="${x * w}" y="${.5 * w}" width="${1.4 * w}" height="${.9 * w}" rx="2" fill="#cfeaff"/>`).join('')}<circle cx="${2 * w}" cy="${2.7 * w}" r="${.5 * w}" fill="#22305c"/><circle cx="${7 * w}" cy="${2.7 * w}" r="${.5 * w}" fill="#22305c"/><text x="${9 * w + 8}" y="${1.8 * w}" font-size="13" fill="#5b678c">버스 9m</text></g></svg>`;
  });

  // ── 카드 대결: 한 가지를 골라 더 센 쪽이 이김 ──
  const STATS = [['속도', '💨', g => g.kmh, g => '시속 ' + num(g.kmh) + 'km'], ['높이', '☁️', g => g.high, g => num(g.high) + 'm'], ['길이', '📏', g => g.len, g => g.len + 'm'], ['날개', '🪽', g => g.span, g => g.span + 'm'], ['최신', '📅', g => yearOf(g), g => yearOf(g) + '년']];
  const ROUNDS = 7; let mine = null, foe = null, round = 0, win = 0, lose = 0, deck = [];
  screen('jetcard', '전투기 카드 대결', '<div id="jetcard-page" class="page"></div>', () => { const b = clear(page('jetcard')), x = add('div', '', 'box', b); if (App.cover) App.cover(b, 'jetcard'); add('h3', '🃏 내 카드로 이겨라!', '', x); add('p', '내 전투기에서 자신 있는 것 하나를 골라. 상대 카드보다 크면 이겨! 모두 ' + ROUNDS + '판이야.', '', x); const best = load('jet-win', 0); if (best) add('p', '지금까지 ' + best + '번 이겼어', 'note', x); add('button', '시작!', 'big', b).onclick = () => { deck = mix(JETS.filter(g => g.high)); round = win = lose = 0; deal(); }; });
  tile('🎴', '전투기 카드 대결', () => go('jetcard'), 'play', 4, '속도, 높이로 승부');
  const face = (g, hide) => { const d = document.createElement('div'); d.className = 'jet-card' + (hide ? ' hide' : ''); if (hide) { d.innerHTML = '<b>?</b>'; return d; } d.innerHTML = art(g); add('b', g.name, '', d); add('small', (g.country.length > 9 ? '여러 나라' : g.country) + (g.rok ? ' 🇰🇷' : ''), '', d); return d; };
  let sky3 = null, S3 = null; on('show', n => { if (n !== 'jetcard' && sky3) sky3.close(); });
  function deal() {
    if (!sky3 && typeof World3D !== 'undefined' && World3D.panel) sky3 = World3D.panel('clash', 'clash3');
    mine = deck.pop(); foe = deck.pop(); round++; const b = clear(page('jetcard')); add('p', round + ' / ' + ROUNDS + '판 · 이김 ' + win + ' · 짐 ' + lose, 'jet-score', b); const top = add('div', '', 'jet-foe', b); add('small', '상대', '', top); top.append(face(foe, true)); const me = add('div', '', 'box jet-me', b); me.append(face(mine)); const g = add('div', '', 'jet-stats', me);
    STATS.forEach(([n, icon, val, say], i) => { const x = add('button', '', '', g); add('i', icon, '', x); add('span', n, '', x); add('b', say(mine), '', x); x.onclick = () => fight(i, top, g); });
    b.classList.remove('clashing'); if (sky3 && sky3.use()) { sky3.close(); S3 = { me: mine, foe, res: null }; b.children[0].after(sky3.el); sky3.show(S3, () => b.classList.add('clashing')); }
  }
  function fight(i, top, g) {
    const [n, , val, say] = STATS[i], a = val(mine), z = val(foe), r = a === z ? 0 : a > z ? 1 : -1; [...g.children].forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add(r > 0 ? 'good' : r < 0 ? 'bad' : 'same'); else b.hidden = true; }); if (S3) S3.res = r;
    top.innerHTML = ''; add('small', '상대', '', top); const c = face(foe); add('strong', n + ' ' + say(foe), '', c); top.append(c); if (r > 0) win++; else if (r < 0) lose++; emit(r > 0 ? 'ding' : r < 0 ? 'wrong' : 'same');
    const b = page('jetcard'); add('p', r > 0 ? '이겼다! 🎉' : r < 0 ? '아쉬워! 상대가 더 셌어' : '똑같네! 비겼어', 'jet-say big-say', b); add('p', '💡 ' + foe.name + ': ' + foe.fact, 'jet-tip', b);
    const next = add('button', round < ROUNDS ? '다음 카드' : '결과 보기', 'big', b); next.onclick = round < ROUNDS ? deal : finish; if (sky3 && sky3.on) { sky3.el.after(next); b.scrollTop = 0; } else next.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }
  function finish() {
    const b = clear(page('jetcard')), x = add('div', '', 'box', b), ok = win > lose; b.classList.remove('clashing'); if (App.cover) App.cover(b, 'jetcard'); add('h3', ok ? '🏆 ' + win + ' 대 ' + lose + ' 승리!' : win === lose ? '비겼어! ' + win + ' 대 ' + lose : win + ' 대 ' + lose + ', 다음엔 이기자!', '', x); add('p', ok ? '좋은 카드를 잘 골랐어!' : '옛날 비행기는 속도 말고 날개를 골라봐. 작은 비행기는 최신인지 보고!', '', x);
    emit('played', 'jetcard'); if (ok) { save('jet-win', load('jet-win', 0) + 1); emit('win'); } earn(win, '카드 대결'); add('button', '한 번 더', 'big', b).onclick = () => { deck = mix(JETS.filter(g => g.high)); round = win = lose = 0; deal(); };
  }

  // ── 서울→부산 경주: 1등 맞히기 ──
  let run = 0; let race3 = null; on('show', n => { if (n !== 'jetrace' && race3) race3.close(); }); screen('jetrace', '전투기 경주', '<div id="jetrace-page" class="page"></div>', () => line()); tile('🏁', '전투기 경주', () => go('jetrace'), 'play', 2, '누가 1등일까?'); on('show', n => { if (n !== 'jetrace') cancelAnimationFrame(run); });
  function line() {
    if (!race3 && typeof World3D !== 'undefined' && World3D.panel) race3 = World3D.panel('race', 'race3');
    cancelAnimationFrame(run); let four; do four = mix(JETS).slice(0, 4).sort((a, b) => b.kmh - a.kmh); while (four[0].kmh < four[1].kmh * 1.06 || four[0].kmh < 1000); const first = four[0]; four = mix(four);
    const b = clear(page('jetrace')), head = add('p', '서울에서 부산까지! 1등을 골라봐', 'jet-score', b), lanes = [], R3 = { four, first, mode: 'wait', k: 0, me: null }; if (race3 && race3.use()) { race3.close(); race3.el.hidden = false; b.append(race3.el); b.classList.add('racing'); race3.show(R3); }
    [...four, { ktx: 1, name: 'KTX', kmh: 300 }].forEach(g => { const l = add(g.ktx ? 'div' : 'button', '', 'lane', b); add('b', g.name, '', l); const t = add('div', '', 'track', l), p = add('div', '', 'racer', t); p.innerHTML = g.ktx ? '<span>🚄</span>' : art(g); const s = add('small', g.ktx ? '시속 300km' : '?', '', l); lanes.push({ g, l, p, s }); if (!g.ktx) l.onclick = () => start(g); });
    add('p', '진짜 빠르기 그대로 달려. 가장 빠른 속도로 쭉 간다고 쳤을 때야.', 'jet-tip', b);
    function start(me) {
      lanes.forEach(x => { if (!x.g.ktx) x.l.disabled = true; x.l.classList.toggle('mine', x.g === me); }); head.textContent = '출발!! 🚀'; R3.me = me; R3.mode = 'go'; b.scrollTop = 0; Sfx.play('fire'); const t0 = performance.now(), LONG = race3 && race3.on ? 7000 : 4200; let shown = false;
      (function step(now) {
        const k = Math.max(0, now - t0) / LONG; R3.k = Math.min(1, k); lanes.forEach(x => { const d = Math.min(1, k * x.g.kmh / first.kmh); x.p.style.left = 'calc((100% - 74px) * ' + d + ')'; });
        if (k >= 1 && !shown) { shown = true; done(me); } if (k < 1.0) run = requestAnimationFrame(step);
      })(t0);
    }
    function done(me) {
      const ok = me === first; R3.mode = 'end'; head.textContent = ok ? '🏆 딩동댕! 1등은 ' + first.name : '1등은 ' + first.name + '! 아쉬워'; lanes.forEach(x => { x.s.textContent = '시속 ' + num(x.g.kmh) + 'km · ' + minutes(x.g.kmh); if (x.g === first) x.l.classList.add('first'); }); emit(ok ? 'ding' : 'wrong'); emit('played', 'jetrace'); if (ok) { save('race-win', load('race-win', 0) + 1); earn(2, '전투기 경주'); }
      const n = add('button', '다음 경주', 'big', b); n.onclick = line; if (race3 && race3.on) { race3.el.after(n); b.scrollTop = 0; } else n.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
  }
  App.retab();
})();
