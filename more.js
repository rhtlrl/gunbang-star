// 계산 로켓, 오늘의 미션, 기록 지키기, 눈 쉬기
(() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App, pick = l => l[Math.floor(Math.random() * l.length)], rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // ── 계산 로켓 ──
  const GOAL = 15;  // ★ 몇 문제를 맞히면 달에 도착할까
  let mode = 'mul', table = load('calc-table', 0), sum = null, typed = '', done = 0, miss = [], began = 0, wait = false, last = '';
  const weak = load('calc-weak', {});  // 자주 틀리는 문제: 더 자주 나옴
  const MODES = { mul: ['✖️ 구구단', '곱셈'], div: ['➗ 나눗셈', '나눗셈'], add: ['➕ 덧셈과 뺄셈', '덧셈과 뺄셈'] };
  if (FEATURES.calc) { screen('calc', '계산 로켓', '<div id="calc-page" class="page"></div>', chooseCalc); tile('🧮', '계산 로켓', () => go('calc'), 'play', 5, '구구단으로 달까지!'); }
  function chooseCalc() {
    sum = null; const b = clear(page('calc')), box = add('div', '', 'box', b); if (App.cover) App.cover(b, 'calc'); add('h3', '🚀 맞히면 로켓이 올라가!', '', box); add('p', GOAL + '문제를 맞히면 달에 도착해. 틀린 문제는 외울 때까지 다시 나와.', '', box);
    Object.entries(MODES).forEach(([k, [name]]) => { const best = load('calc-best-' + k, 0); add('button', name + (best ? ' (가장 빨리 ' + best + '초)' : ''), 'big', b).onclick = () => { mode = k; startCalc(); }; });
    const t = add('div', '', 'box', b); add('h3', '구구단 고르기', '', t); const g = add('div', '', 'picks', t); [0, 2, 3, 4, 5, 6, 7, 8, 9].forEach(n => { add('button', n ? n + '단' : '모두', n === table ? 'on' : '', g).onclick = e => { table = n; save('calc-table', n); [...g.children].forEach(x => x.classList.toggle('on', x === e.currentTarget)); }; });
    const hard = Object.entries(weak).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6); if (hard.length) { add('p', '자주 헷갈리는 문제', 'note', t); const w = add('div', '', 'weak', t); hard.forEach(([k]) => add('span', k + ' = ' + answer(k), '', w)); }
  }
  const answer = q => { const [a, o, b] = q.split(' '); return o === '×' ? a * b : o === '÷' ? a / b : o === '+' ? +a + +b : a - b; };
  function newSum() {
    const mine = Object.keys(weak).filter(k => weak[k] > 0 && k !== last && ({ mul: '×', div: '÷' }[mode] ? k.includes({ mul: '×', div: '÷' }[mode]) && (!table || (mode === 'mul' ? k.startsWith(table + ' ') : k.includes('÷ ' + table))) : /[+-]/.test(k)));
    if (mine.length && Math.random() < .35) return pick(mine);
    let q; do {
      if (mode === 'mul') q = (table || rnd(2, 9)) + ' × ' + rnd(1, 9);
      else if (mode === 'div') { const b = table || rnd(2, 9); q = b * rnd(1, 9) + ' ÷ ' + b; }
      else { const a = rnd(12, done > 7 ? 899 : 89), b = rnd(11, done > 7 ? 99 : 60); q = Math.random() < .5 ? a + ' + ' + b : Math.max(a, b) + ' - ' + Math.min(a, b); }
    } while (q === last); return q;
  }
  const ship3 = typeof World3D !== 'undefined' && World3D.panel ? World3D.panel('calc', 'calc3') : null, C3 = { done: 0, goal: GOAL, mode: 'fly', news: '' }; on('show', n => { if (n !== 'calc' && ship3) ship3.close(); });
  function startCalc() {
    done = 0; miss = []; began = performance.now(); last = ''; const b = clear(page('calc'));
    b.innerHTML = `<div id="calc-sky"><svg viewBox="0 0 340 170" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cs" x1="0" x2="1"><stop offset="0" stop-color="#7cc4f2"/><stop offset=".45" stop-color="#3f56a8"/><stop offset="1" stop-color="#111a44"/></linearGradient></defs><rect width="340" height="170" fill="url(#cs)"/>${Array.from({ length: 24 }, (_, i) => `<circle class="${i % 3 ? '' : 'twinkle'}" cx="${130 + i * 47 % 210}" cy="${i * 61 % 160 + 5}" r="${i % 4 ? 1 : 1.8}" fill="#fff"/>`).join('')}<path d="M0 170Q24 120 0 78Z" fill="#6cc070"/><circle cx="304" cy="52" r="28" fill="#fff3c0"/><circle cx="295" cy="46" r="5" fill="#e6d596"/><circle cx="313" cy="60" r="7" fill="#e6d596"/><circle cx="309" cy="40" r="3" fill="#e6d596"/><path d="M26 128Q160 150 290 66" fill="none" stroke="#ffffff66" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>
      <g id="calc-ship"><g class="bob"><path d="M-20 -8l-22 8 22 8Z" fill="#ffb13c" class="flame"/><path d="M-22 -15h28q26 5 34 15q-8 10-34 15h-28Z" fill="#fff" stroke="#2b3a67" stroke-width="2.5" stroke-linejoin="round"/><path d="M-20 -15l-11 -10 22 10ZM-20 15l-11 10 22 -10Z" fill="#ff6b6b" stroke="#2b3a67" stroke-width="2.5" stroke-linejoin="round"/><g transform="translate(6 0) scale(.6)" id="calc-buddy"></g></g></g></svg></div>
      <div class="box" id="calc-q" aria-live="polite"></div><div id="calc-pad"></div>`;
    App.drawBuddy($('calc-buddy'), App.wearing, false); [1, 2, 3, 4, 5, 6, 7, 8, 9, '지우기', 0, '모르겠어'].forEach(k => { add('button', k, typeof k === 'number' ? '' : 'word', $('calc-pad')).onclick = () => press(k); }); if (ship3 && ship3.use()) { ship3.close(); C3.mode = 'fly'; C3.done = 0; ship3.el.classList.remove('land'); $('calc-sky').append(ship3.el); ship3.show(C3, () => { const s = $('calc-sky'); if (s) s.classList.add('in3d'); }); } fly(); next();
  }
  const fly = () => { C3.done = done; const k = done / GOAL, x = 26 + (274 - 26) * k, y = 128 + 40 * k * (1 - k) - 58 * k * k; $('calc-ship').style.transform = `translate(${x}px, ${y}px) rotate(${-4 - k * 22}deg) scale(.72)`; };
  function next() { sum = newSum(); last = sum; typed = ''; wait = false; drawQ(); }
  function drawQ(extra = '', kind = '') { const b = $('calc-q'); if (!b) return; b.className = 'box ' + kind; b.innerHTML = ''; add('p', '🌙 달까지 ' + (GOAL - done) + '문제', 'note', b); add('b', sum + ' = ' + (typed || '?'), '', b); add('p', extra || ' ', 'why', b); }
  function press(k) {
    if (wait || !sum) return; const right = String(answer(sum)); if (k === '지우기') { typed = typed.slice(0, -1); return drawQ(); } if (k === '모르겠어') return check(false, right); typed = (typed + k).slice(0, right.length); drawQ(); if (typed.length === right.length) check(typed === right, right);
  }
  function check(ok, right) {
    wait = true; const now = sum;
    C3.news = ok ? 'ok' : 'no'; if (ok) { done++; emit('ding'); emit('calcright'); if (weak[now]) { weak[now]--; if (!weak[now]) delete weak[now]; } typed = right; drawQ(pick(['딩동댕!', '좋았어!', '슝~ 올라간다!', '완벽해!']), 'ok'); fly(); }
    else { emit('wrong'); weak[now] = Math.min(4, (weak[now] || 0) + 2); if (!miss.includes(now)) miss.push(now); typed = right; const [a, o, b] = now.split(' '); drawQ(o === '×' && b > 1 ? `${a}을(를) ${b}번 더하면 ${right}!`.replace('을(를)', '136780'.includes(a) ? '을' : '를') : o === '÷' ? `${b} × ${right} = ${a} 이니까!` : '정답은 ' + right + '이야', 'no'); }
    const keys = Object.keys(weak); if (keys.length > 40) delete weak[keys[0]]; save('calc-weak', weak);
    setTimeout(() => { if (sum !== now || !$('calc-q')) return; done >= GOAL ? land() : next(); }, ok ? 650 : 2300);
  }
  function land() {
    const sec = Math.round((performance.now() - began) / 1000), key = 'calc-best-' + mode, best = load(key, 0), fresh = !best || sec < best; sum = null; if (fresh) save(key, sec); save('calc-moon', load('calc-moon', 0) + 1); emit('played', 'calc');
    const b = clear(page('calc')), box = add('div', '', 'box', b); if (ship3 && ship3.on) { C3.mode = 'land'; ship3.el.classList.add('land'); b.prepend(ship3.el); World3D.fit(); } add('h3', '🌙 달에 도착했어!', '', box); add('p', MODES[mode][1] + ' ' + GOAL + '문제를 ' + sec + '초에 맞혔어' + (fresh ? ' · 🎉 새 기록!' : ' · 최고 ' + best + '초'), '', box);
    if (miss.length) { const m = add('div', '', 'box', b); add('h3', '한 번 더 외워볼까?', '', m); const w = add('div', '', 'weak', m); miss.forEach(q => add('span', q + ' = ' + answer(q), '', w)); } else add('p', '하나도 안 틀렸어! 최고야!', '', box);
    earn(miss.length ? 5 : 8, '계산 로켓'); emit('win'); add('button', '한 번 더', 'big', b).onclick = startCalc; add('button', '다른 계산 고르기', 'big soft', b).onclick = chooseCalc;
  }
  addEventListener('keydown', e => { if (!sum || history.state !== 'calc') return; if (/^\d$/.test(e.key)) press(+e.key); if (e.key === 'Backspace') press('지우기'); });
  on('show', n => { if (n !== 'calc') sum = null; });

  // ── 오늘의 미션: 날마다 3가지 ──
  // ★ [이름, 그림, 무슨 일이 생기면, 몇 번, 하러 가는 곳, 필요한 기능]
  const MISSIONS = {
    school: ['학교 3곳 구경하기', '🏫', 3, 'korea'], right: ['퀴즈 5문제 맞히기', '🧠', 5, 'quiz'], calc: ['계산 10문제 맞히기', '🧮', 10, 'calc', 'calc'], book: ['도감에서 3가지 살펴보기', '📚', 3, 'book:guns'],
    game: ['우주게임 한 판', '🚀', 1, 'game'], cannon: ['별사탕 대포 한 판', '💥', 1, 'cannon', 'cannon'], run: ['건빵 달리기 한 판', '🏃', 1, 'run', 'run'], match: ['짝 맞추기 한 판', '🃏', 1, 'match', 'match'], snack: ['건빵에게 간식 주기', '🍬', 1, 'room', 'room'],
    jetcard: ['전투기 카드 대결 한 판', '🎴', 1, 'jetcard', 'jets'], jetrace: ['전투기 경주 3번', '🏁', 3, 'jetrace', 'jets'],
    fly: ['전투기로 한 번 날기', '🛩️', 1, 'fly', 'fly'],
    chess: ['체스 한 판이나 체스 문제', '♟️', 1, 'chess', 'chess'],
    sport: ['스포츠 게임 한 판', '🏟️', 1, 'sport:soccer', 'sport']
  };
  let plan = null; const box = document.createElement('div'); box.id = 'mission-card'; if (FEATURES.mission) $('tiles').before(box);
  function ready() {
    if (plan && plan.day === today()) return; plan = load('mission', null); if (plan && plan.day === today()) return;
    const can = l => mix(l.filter(k => !MISSIONS[k][4] || FEATURES[MISSIONS[k][4]])); const study = can(['school', 'right', 'calc', 'book']), play = can(['game', 'cannon', 'run', 'match', 'snack', 'jetcard', 'jetrace', 'fly', 'chess', 'sport']); plan = { day: today(), list: [...study.slice(0, 2), play[0]].map(k => [k, 0]), all: false, seen: [] }; save('mission', plan);
  }
  function bump(k, id) {
    if (!FEATURES.mission) return; ready(); const m = plan.list.find(x => x[0] === k); if (!m || m[1] >= MISSIONS[k][2]) return; if (id) { if (plan.seen.includes(id)) return; plan.seen.push(id); }
    m[1]++; const full = plan.list.every(([k, n]) => n >= MISSIONS[k][2]), got = m[1] >= MISSIONS[k][2]; if (full && !plan.all) { plan.all = true; save('mission-all', load('mission-all', 0) + 1); } save('mission', plan);
    if (got) setTimeout(() => { earn(full ? 7 : 2, full ? '오늘의 미션 모두 끝!' : '미션 끝! ' + MISSIONS[k][0]); if (full) emit('win'); }, 2000); drawMission();
  }
  function drawMission() {
    ready(); box.innerHTML = ''; const h = add('div', '', 'top', box); add('b', plan.all ? '🎉 오늘의 미션 끝!' : '📋 오늘의 미션', '', h); add('small', '다 한 날 ' + load('mission-all', 0) + '일', '', h);
    plan.list.forEach(([k, n]) => { const [name, icon, all, to] = MISSIONS[k], ok = n >= all, b = add('button', '', ok ? 'ok' : '', box); add('i', ok ? '✅' : icon, '', b); add('span', name, '', b); add('em', ok ? '끝!' : n + ' / ' + all, '', b); b.onclick = () => { if (to === 'quiz') $('quiz-start').click(); else go(to); }; });
  }
  if (FEATURES.mission) {
    on('tab', id => { box.hidden = id !== 'play'; if (id === 'play') drawMission(); }); on('show', n => { if (n === 'home') drawMission(); if (n === 'item') bump('book', history.state); });
    on('person', n => bump('book', 'person' + n)); on('school', s => bump('school', s.gu + s.name)); on('right', () => bump('right')); on('calcright', () => bump('calc')); on('game', () => bump('game')); on('played', k => bump(k)); on('snack', () => bump('snack')); drawMission();
  }

  // ── 기록 지키기: 파일로 저장하고 다른 휴대폰에서 불러오기 ──
  const SKIP = ['thumbs', 'thumbs15', 'calendar', 'card15', 'mine-card'];  // 다시 받으면 되는 것은 빼기
  function backup() {
    const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!SKIP.includes(k)) data[k] = localStorage.getItem(k); }
    const name = '건빵과별사탕-기록-' + today() + '.json', file = new File([JSON.stringify({ app: 'gunbang-star', made: today(), data })], name, { type: 'application/json' });
    const down = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say('💾 기록 파일을 저장했어'); };
    if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') down(); }); else down();
  }
  async function restore(file) {
    try {
      const j = JSON.parse(await file.text()); if (j.app !== 'gunbang-star' || typeof j.data !== 'object') throw 0; const n = JSON.parse(j.data['stars-total'] || '0');
      if (!confirm(j.made + '에 저장한 기록(모은 별사탕 ' + n + '개)을 불러올까? 지금 이 휴대폰의 기록은 없어져.')) return;
      Object.keys(localStorage).forEach(k => localStorage.removeItem(k)); Object.entries(j.data).forEach(([k, v]) => { if (typeof v === 'string') localStorage.setItem(k, v); }); location.reload();
    } catch { say('이 파일은 건빵과 별사탕 기록이 아니야'); }
  }
  on('mecard', card => {
    const row = add('div', '', 'save-row', card), a = add('button', '💾 기록 저장', '', row), b = add('button', '📂 기록 불러오기', '', row), f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true; row.append(f); a.onclick = backup; b.onclick = () => f.click(); f.onchange = () => { if (f.files[0]) restore(f.files[0]); f.value = ''; };
  });

  // ── 눈 쉬기: 30분 넘게 놀면 화면을 옮길 때 20초 쉬기 ──
  let played = 0, away = 0; const LONG = 30 * 60;  // ★ 몇 초마다 쉴까
  setInterval(() => { if (document.hidden) { away += 10; if (away >= 300) played = 0; } else { played += 10; away = 0; } }, 10000);
  function rest() {
    played = 0; const w = document.createElement('div'); w.id = 'rest'; w.setAttribute('role', 'dialog'); w.innerHTML = '<svg viewBox="-50 -46 100 80"><g id="rest-buddy"></g></svg>'; add('b', '눈이 쉬는 시간이야 👀', '', w); add('p', '창밖의 아주 먼 곳을 보면서 20초만 쉬자. 기지개도 쭉!', '', w); const n = add('strong', '20', '', w), b = add('button', '다 쉬었어!', 'big', w); b.style.visibility = 'hidden'; document.body.append(w); App.drawBuddy($('rest-buddy'), App.wearing, false);
    let k = 20; const id = setInterval(() => { n.textContent = --k; if (k <= 0) { clearInterval(id); n.textContent = '😊'; b.style.visibility = ''; Sfx.play('ding'); } }, 1000); b.onclick = () => w.remove();
  }
  if (FEATURES.rest) on('show', n => { if (played >= LONG && n === 'home' && load('rest', true) && !$('rest')) rest(); }); App._rest = { set played(v) { played = v; } };
})();
