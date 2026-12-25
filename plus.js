// 첫 화면 꾸미기와 새 기능 (켜고 끄는 스위치는 extra.js 맨 위에 있어요)

// ── 소리 ──
const Sfx = (() => {
  let ctx = null, on = true;
  const tone = (from, to, at, long, kind = 'sine', loud = .07) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + at;
    o.type = kind; o.frequency.setValueAtTime(from, n); o.frequency.exponentialRampToValueAtTime(to, n + long);
    g.gain.setValueAtTime(loud, n); g.gain.exponentialRampToValueAtTime(.0001, n + long);
    o.connect(g).connect(ctx.destination); o.start(n); o.stop(n + long + .02);
  };
  const LIST = {
    tap: () => tone(520, 680, 0, .07, 'sine', .035), ding: () => { tone(660, 660, 0, .12, 'triangle'); tone(990, 990, .1, .25, 'triangle'); },
    wrong: () => tone(260, 170, 0, .28, 'triangle', .08), coin: () => { tone(980, 980, 0, .07, 'square', .025); tone(1310, 1310, .07, .16, 'square', .025); },
    jump: () => tone(330, 720, 0, .16, 'triangle', .06), land: () => tone(180, 120, 0, .07, 'sine', .06), hit: () => tone(300, 70, 0, .4, 'sawtooth', .05),
    flip: () => tone(420, 560, 0, .06, 'triangle', .05), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * .11, .28, 'triangle', .07))
  };
  return {
    set on(v) { on = v; }, get on() { return on; },
    play(name) { if (!on) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); LIST[name](); } catch {} }
  };
})();

(() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App;
  const pick = l => l[Math.floor(Math.random() * l.length)];
  Sfx.on = load('sfx', true);
  document.addEventListener('click', e => { if (e.target.closest('button')) Sfx.play('tap'); }, true);
  on('right', () => Sfx.play('ding')); on('ding', () => Sfx.play('ding')); on('wrong', () => Sfx.play('wrong')); on('earn', () => setTimeout(() => Sfx.play('coin'), 180));

  // ── 꽃가루 ──
  function confetti() {
    Sfx.play('win'); if (matchMedia('(prefers-reduced-motion: reduce)').matches || $('confetti')) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'), start = performance.now(); c.id = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.append(c);
    const bits = Array.from({ length: 90 }, () => ({ x: innerWidth * Math.random(), y: -20 - Math.random() * innerHeight * .4, vx: Math.random() * 80 - 40, vy: 180 + Math.random() * 220, a: Math.random() * 6, s: 6 + Math.random() * 7, color: pick(['#ffd35c', '#ff9ebb', '#7fd8a0', '#6fa8ff', '#fff']) }));
    let last = start; (function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; x.clearRect(0, 0, c.width, c.height);
      bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.color; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore(); });
      if (now - start < 2600) requestAnimationFrame(loop); else c.remove();
    })(start);
  }
  on('win', confetti); on('quizscore', q => { if (q.score / q.all >= .8) confetti(); });

  // ── 아래 메뉴 ──
  const TABS = [['go', '🗺️', '탐험'], ['play', '🎮', '놀이'], ['book', '📚', '도감'], ['me', '🏅', '내 건빵']], tabs = document.createElement('nav');
  tabs.id = 'tabs'; $('home').append(tabs);
  let tab = 'go';
  function showTab(id) {
    tab = id; [...tabs.children].forEach((b, i) => { const me = TABS[i][0] === id; b.classList.toggle('on', me); b.setAttribute('aria-pressed', me); });
    [...$('tiles').children, $('start')].forEach(b => { b.hidden = b.dataset.group !== id; });
    $('mine-card').style.display = id === 'go' ? '' : 'none'; $('me-card').hidden = id !== 'me'; if (id === 'me') drawMe();
    $('home-in').scrollTop = 0;
  }
  TABS.forEach(([id, icon, name]) => { const b = add('button', '', 'tab', tabs); add('i', icon, '', b); b.append(name); b.onclick = () => showTab(id); });

  // ── 살아 있는 첫 화면: 시간과 계절에 따라 바뀜 ──
  const now = () => new Date();
  function drawScene() {
    const d = now(), h = d.getHours(), m = d.getMonth() + 1, day = d.getDate(), night = h >= 19 || h < 6, dusk = !night && (h >= 17 || h < 8);
    const season = m === 12 || m < 3 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'fall', xmas = m === 12 && day >= 18 && day <= 26;
    const [a, b] = night ? ['#1d2757', '#5a62a8'] : dusk ? ['#f79a6b', '#ffe3b0'] : ['#5fb4f0', '#d3f0fd'];
    $('sky-top').setAttribute('stop-color', a); $('sky-low').setAttribute('stop-color', b);
    const [far, near] = { winter: ['#e8f2fb', '#ffffff'], spring: ['#a8dd9a', '#83cc76'], summer: ['#79c774', '#55ab55'], fall: ['#e0b463', '#c98f45'] }[season];
    $('hill-far').setAttribute('fill', far); $('hill-near').setAttribute('fill', near);
    const cloud = (x, y, s, slow) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="animation-duration:${slow}s;animation-delay:-${slow * x / 390}s" fill="#fff" opacity="${night ? .25 : .9}"><circle r="13"/><circle cx="16" cy="-7" r="16"/><circle cx="34" r="13"/><rect x="0" y="0" width="34" height="13" rx="6"/></g></g>`;
    $('sky-things').innerHTML = (night ? Array.from({ length: 26 }, (_, i) => `<circle class="${i % 3 ? '' : 'twinkle'}" cx="${(i * 83 + 17) % 390}" cy="${(i * 47 + 9) % 130}" r="${i % 4 ? 1.1 : 1.9}" fill="#fff"/>`).join('') + '<circle cx="250" cy="42" r="17" fill="#fff3c0"/><circle cx="257" cy="37" r="14" fill="#1d2757" opacity=".85"/>'
      : `<circle cx="250" cy="${dusk ? 96 : 44}" r="19" fill="${dusk ? '#fff0b8' : '#ffe27a'}"/>`) + cloud(0, 62, .9, 95) + cloud(0, 100, .6, 70);
    $('house-art').querySelector('g').setAttribute('fill', night ? '#ffe27a' : '#9ad4f5');
    let extra = '';
    if (season === 'winter') extra += '<g transform="translate(12 74) scale(.76)"><path d="M150 7L268 81Q262 92 250 84Q240 92 228 84L150 34L72 84Q60 92 50 84Q38 92 32 81Z" fill="#fff" stroke="#b9cbe0" stroke-width="2"/></g><g transform="translate(283 200) scale(.9)"><circle r="13" fill="#fff" stroke="#b9cbe0"/><circle cy="-18" r="9" fill="#fff" stroke="#b9cbe0"/><circle cx="-3" cy="-20" r="1.3"/><circle cx="3" cy="-20" r="1.3"/><path d="M0 -18l8 2-8 1Z" fill="#ff9d3c"/><path d="M-9 -10q9 5 18 0" stroke="#e0342f" stroke-width="3" fill="none"/></g>';
    if (season === 'spring') extra += [18, 226, 248, 270, 372].map((x, i) => `<g transform="translate(${x} ${204 + i % 3 * 5})"><path d="M0 0v9" stroke="#4d9a55" stroke-width="2"/><circle r="4.5" fill="${['#ff9ebb', '#ffd35c', '#fff'][i % 3]}"/><circle r="1.7" fill="#e08a2c"/></g>`).join('');
    if (season === 'summer' || season === 'fall') extra += `<g transform="translate(250 172)"><path d="M-3 26V0h6v26Z" fill="#8a5a2c"/><circle cy="-10" r="17" fill="${season === 'fall' ? '#e8743b' : '#3f9a4a'}"/><circle cx="-11" cy="0" r="11" fill="${season === 'fall' ? '#f0a03c' : '#4dab57'}"/><circle cx="11" cy="0" r="11" fill="${season === 'fall' ? '#d9553c' : '#4dab57'}"/></g>`;
    if (xmas) {
      const bulbs = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const k = i / 8, x = 41 + k * 170, y = k < .5 ? 136 - k * 106 : 83 + (k - .5) * 106; return `<circle class="twinkle" style="animation-delay:-${i * .3}s" cx="${x}" cy="${y + 5}" r="3.6" fill="${['#e0342f', '#ffd35c', '#4fc47a', '#6fa8ff'][i % 4]}"/>`; }).join('');
      extra += bulbs + '<g transform="translate(240 190)"><path d="M-3 8h6v8h-6Z" fill="#8a5a2c"/><path d="M0 -44L17 -16H9L21 9H-21L-9 -16H-17Z" fill="#2f8f4e" stroke="#1d6135" stroke-width="1.5"/><path d="M0 -53l2.5 5 5.5.6-4 3.7 1 5.5-5-2.8-5 2.8 1-5.5-4-3.7 5.5-.6Z" fill="#ffd35c"/><g class="twinkle"><circle cx="-7" cy="0" r="2.6" fill="#e0342f"/><circle cx="6" cy="-14" r="2.6" fill="#ffd35c"/><circle cx="8" cy="3" r="2.6" fill="#6fa8ff"/><circle cx="-3" cy="-24" r="2.4" fill="#ff9ebb"/></g></g>';
    }
    $('scene-extra').innerHTML = extra;
    const fall = { winter: '<circle r="2.6" fill="#fff"/>', spring: '<ellipse rx="3.5" ry="2.2" fill="#ffb7cd"/>', fall: '<path d="M-5 0Q0 -5 5 0Q0 5 -5 0Z" fill="#e8743b"/>' }[season];
    $('weather').innerHTML = fall ? Array.from({ length: season === 'winter' ? 26 : 9 }, (_, i) => `<g transform="translate(${(i * 61) % 390 - 10} 0)"><g class="fall" style="animation-duration:${6 + i % 5}s;animation-delay:-${i * .9}s">${fall}</g></g>`).join('') : '';
  }
  function lines() {
    const d = now(), h = d.getHours(), m = d.getMonth() + 1, day = d.getDate(), n = Object.keys(App.been).length;
    const list = [h < 6 ? '벌써 자야 할 시간이야. 잘 자!' : h < 11 ? '좋은 아침! 오늘은 어디로 갈까?' : h < 17 ? '오늘도 별사탕 모으러 가자!' : h < 21 ? '저녁 먹었어? 퀴즈 한 판!' : '이제 슬슬 잘 준비하자. 하암~',
      n ? '지금까지 ' + n + '곳을 정복했어!' : '학교에 들어가면 지도가 초록색으로 변해', '나를 누르면 폴짝 뛰어!', '서울에서 학생이 가장 많은 학교는 어딜까?', '별사탕은 침이 나오게 해서 건빵이 술술 넘어가', '놀이에서 건빵 달리기 해봤어?', '도감에서 아는 것에 별을 붙여봐', '눈이 아프면 20초 동안 먼 산 보기!'];
    if (!App.days.includes(d.getFullYear() + '-' + m + '-' + day) && FEATURES.daily) list.push('오늘의 도전, 아직 안 했지?');
    if (m === 12 && day >= 24 && day <= 25) list.unshift('메리 크리스마스! 🎄'); if (m === 1 && day <= 3) list.unshift('새해 복 많이 받아! 🌅'); if (m === 5 && day === 5) list.unshift('오늘은 어린이날! 🎈'); if (m === 10 && day === 9) list.unshift('한글날이야. 고마워요 세종대왕님!');
    return list;
  }
  let line = 0;
  const talk = () => { const l = lines(); $('bubble').textContent = l[line++ % l.length]; };
  const hop = () => { const g = $('buddy-move'); g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop'); Sfx.play('jump'); talk(); };
  $('home-buddy').addEventListener('click', hop); $('bubble').onclick = hop;

  // ── 우리 학교: 급식과 시간표 (고른 학교는 이 폰에만 저장) ──
  let mine = FEATURES.mine ? load('mine', null) : null, cur = null, mineDay = null;
  const two = n => String(n).padStart(2, '0'), ymd = d => '' + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate());
  const toDate = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)), plusDay = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dayWords = d => (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + '일월화수목금토'[d.getDay()] + ')';
  const forNeis = s => ({ name: s.name, gu: GU_SCHOOLS[s.gu].name.replace('세종시', '세종'), office: GU_SCHOOLS[s.gu].office });
  const rowOf = s => GU_SCHOOLS[s.gu].schools.find(x => x[0] === s.name);
  const ICON = [['국어', '📖'], ['수학', '🔢'], ['영어', '🔤'], ['사회', '🗺️'], ['과학', '🔬'], ['음악', '🎵'], ['미술', '🎨'], ['체육', '⚽'], ['도덕', '🤝'], ['실과', '🔧'], ['즐거운', '🎈'], ['슬기로운', '💡'], ['바른', '🌱']];
  const icon = s => (ICON.find(([k]) => s.includes(k)) || [0, '✨'])[1];
  const kept = {};
  async function once(key, get) { if (kept[key]) return kept[key]; const v = await get(); return kept[key] = v; }
  const lessons = (s, d, grade, cls) => once([s.gu, s.name, ymd(d), grade, cls].join(), async () => {
    const n = forNeis(s), code = await schoolCode(n); if (!code) return [];
    const q = { SD_SCHUL_CODE: code, ALL_TI_YMD: ymd(d), GRADE: grade, CLASS_NM: cls };
    let rows = await neis('elsTimetable', q, n.office);
    if (rows.length >= 5) rows = rows.concat(...await Promise.all([6, 7].map(p => neis('elsTimetable', { ...q, PERIO: p }, n.office))));  // 한 번에 5교시까지만 줘서 나머지는 따로
    const by = {}; rows.forEach(r => { by[+r.PERIO] ||= (r.ITRT_CNTNT || '').replace(/^[-*\s]+/, '').trim() || '수업'; });
    return Object.entries(by).sort((a, b) => a[0] - b[0]);
  });
  const lunches = (s, from, to) => once(['밥', s.gu, s.name, ymd(from), ymd(to)].join(), async () => {
    const n = forNeis(s), code = await schoolCode(n); if (!code) return [];
    return (await neis('mealServiceDietInfo', { SD_SCHUL_CODE: code, MLSV_FROM_YMD: ymd(from), MLSV_TO_YMD: ymd(to) }, n.office)).filter(r => r.MMEAL_SC_NM === '중식');
  });
  const dishes = r => r.DDISH_NM.split(/<br\s*\/?>/i).map(l => l.trim().match(/^(.*?)\s*(\([\d.\s]+\))?$/)).filter(m => m && m[1]);
  const sel = { grade: 3, cls: 1 }; let timeTurn = 0;
  function drawTimes(box, s, d, change) {
    const turn = ++timeTurn, row = rowOf(s), counts = row[8] || [1, 1, 1, 1, 1, 1]; clear(box);
    add('h3', '시간표 📚', '', box);
    const g = add('div', '', 'picks', box); for (let k = 1; k <= 6; k++) if (counts[k - 1] || !row[8]) add('button', k + '학년', k === sel.grade ? 'on' : '', g).onclick = () => { sel.grade = k; sel.cls = 1; change(); };
    const n = counts[sel.grade - 1] || 1; if (n > 1) { const c = add('div', '', 'picks', box); for (let k = 1; k <= n; k++) add('button', k + '반', k === sel.cls ? 'on' : '', c).onclick = () => { sel.cls = k; change(); }; }
    const p = add('p', dayWords(d) + ' 시간표를 가져오는 중...', 'note', box);
    lessons(s, d, sel.grade, sel.cls).then(list => {
      if (turn !== timeTurn) return; p.textContent = dayWords(d) + ' ' + sel.grade + '학년 ' + sel.cls + '반';
      const ul = add('ul', '', 'times', box); list.forEach(([no, what]) => { const li = add('li', '', '', ul); add('em', no + '교시', '', li); add('i', icon(what), '', li); add('span', what, '', li); });
      if (!list.length) add('p', '이날은 시간표가 없어. 쉬는 날이거나 학교가 아직 안 올렸을 수 있어.', 'note', box);
    }).catch(() => { if (turn === timeTurn) p.textContent = '지금은 시간표를 못 가져왔어. 인터넷을 확인해줘'; });
  }
  const isMine = s => mine && s && mine.gu === s.gu && mine.name === s.name;
  function markMine() { const b = $('set-mine'); b.hidden = !FEATURES.mine; b.classList.toggle('on', !!isMine(cur)); b.textContent = isMine(cur) ? '⭐ 우리 학교' : '☆ 우리 학교로 정하기'; }
  on('school', s => { cur = s; if (isMine(s) && mine.grade) { sel.grade = mine.grade; sel.cls = mine.cls; } else { const c = rowOf(s)[8]; if (c && !c[sel.grade - 1]) sel.grade = c.findIndex(n => n) + 1; if (c && sel.cls > c[sel.grade - 1]) sel.cls = 1; } markMine(); });
  if (FEATURES.mine) on('mealday', d => { const again = () => drawTimes($('school-times'), cur, d, again); again(); }); else $('school-times').hidden = true;
  $('set-mine').onclick = () => { if (isMine(cur)) return go('mine'); mine = { gu: cur.gu, name: cur.name, grade: sel.grade, cls: sel.cls }; save('mine', mine); markMine(); mineDay = null; say('⭐ 우리 학교로 정했어!'); };
  const short = n => n.replace('초등학교', '초');
  const firstDay = () => plusDay(now(), now().getHours() >= 15 ? 1 : 0);  // 오후 3시가 지나면 내일부터
  async function nextLunch() { const a = firstDay(), rows = await lunches(mine, a, plusDay(a, 12)); return rows[0]; }
  if (FEATURES.mine) {
    screen('mine', '우리 학교', '<div id="mine-page" class="page"></div>', drawMine, 'sido');
    screen('pickmine', '우리 학교 고르기', '<div id="pickmine-page" class="page"></div>', () => { const b = clear(page('pickmine')); add('p', '학교 이름을 써봐. 고른 학교는 이 휴대폰에만 저장돼.', '', b).style.textAlign = 'center'; App.searchBox(b, s => { mine = { gu: s.gu, name: s.name, grade: 3, cls: 1 }; save('mine', mine); mineDay = null; history.back(); drawCard(); }); }, 'sido');
  }
  async function drawMine() {
    if (!mine) return; const me = mine, body = clear(page('mine')); Object.assign(sel, { grade: mine.grade || 3, cls: mine.cls || 1 });
    const top = add('div', '', 'box', body); add('h3', mine.name, '', top); const nav = add('div', '', 'day', top);
    const prev = add('button', '◀', '', nav), label = add('span', '...', '', nav), next = add('button', '▶', '', nav); prev.setAttribute('aria-label', '하루 전'); next.setAttribute('aria-label', '다음 날');
    add('h3', '급식 🍚', '', top); const food = add('div', '가져오는 중...', '', top); food.style.lineHeight = 1.8; const note = add('p', '', 'note', top), times = add('div', '', 'box', body); times.style.textAlign = 'left';
    add('button', '🏫 학교 화면 보기', 'big', body).onclick = () => go('school:' + mine.gu + ':' + GU_SCHOOLS[mine.gu].schools.findIndex(x => x[0] === mine.name));
    add('button', '다른 학교로 바꾸기', 'big soft', body).onclick = () => go('pickmine');
    add('button', '우리 학교 지우기', 'big soft', body).onclick = () => { mine = null; save('mine', null); history.back(); drawCard(); };
    if (!mineDay) { mineDay = firstDay(); try { const r = await nextLunch(); if (r) mineDay = toDate(r.MLSV_YMD); } catch {} if (mine !== me || history.state !== 'mine') return; }
    const again = () => { mine.grade = sel.grade; mine.cls = sel.cls; save('mine', mine); drawTimes(times, mine, mineDay, again); };
    const day = async () => {
      const d = mineDay; label.textContent = dayWords(d); food.textContent = '가져오는 중...'; note.textContent = ''; again();
      try { const [r] = await lunches(mine, d, d); if (d !== mineDay) return; food.textContent = ''; if (!r) food.textContent = '이날은 급식 정보가 없어'; else { dishes(r).forEach(m => { const p = add('div', m[1] + ' ', '', food); if (m[2]) add('small', m[2], '', p); }); note.textContent = (r.CAL_INFO || '') + ' · 괄호 숫자는 알레르기 번호야'; } }
      catch { if (d === mineDay) food.textContent = '지금은 급식표를 못 가져왔어. 인터넷을 확인해줘'; }
    };
    prev.onclick = () => { mineDay = plusDay(mineDay, -1); day(); }; next.onclick = () => { mineDay = plusDay(mineDay, 1); day(); }; day();
  }
  async function drawCard() {
    const box = $('mine-card'); if (!FEATURES.mine) return;
    const show = c => { box.innerHTML = ''; const b = add('button', '', '', box); b.onclick = () => go(mine ? 'mine' : 'pickmine'); add('b', c.title, '', b); if (c.food) add('p', '🍚 ' + c.food, '', b); if (c.time && c.time.length) { const l = add('div', '', 'lessons', b); c.time.forEach(([n, w]) => add('span', n + ' ' + w.slice(0, 6), '', l)); } if (c.words) add('p', c.words, '', b); };
    if (!mine) return show({ title: '🏫 우리 학교를 정해줘', words: '급식과 시간표가 여기에 바로 나와!' });
    const me = mine, key = [me.gu, me.name, me.grade, me.cls, ymd(firstDay())].join(), old = load('mine-card', {});
    show(old.key === key ? old : { title: '🏫 ' + short(me.name), words: '급식과 시간표를 가져오는 중...' });
    try {
      const r = await nextLunch(), d = r ? toDate(r.MLSV_YMD) : null, list = d ? await lessons(me, d, me.grade, me.cls) : [];
      if (mine !== me) return; const same = d && ymd(d) === ymd(now()), c = { key, title: '🏫 ' + short(me.name) + ' · ' + (d ? (same ? '오늘' : dayWords(d)) : ''), food: r ? dishes(r).map(m => m[1]).join(' · ') : '', time: list, words: r ? '' : '당분간 급식이 없어. 방학인가 봐!' };
      show(c); save('mine-card', c);
    } catch { if (mine === me && old.key !== key) show({ title: '🏫 ' + short(me.name), words: '인터넷이 되면 급식과 시간표가 나와' }); }
  }

  // ── 도감 목록에 작은 사진 붙이기 ──
  const thumbs = load('thumbs', {}); let asking = false;
  function paintThumbs() { document.querySelectorAll('#guns-list .thumb[data-wiki]').forEach(e => { const u = thumbs[e.dataset.wiki]; e.classList.toggle('fit', bookId === 'guns'); if (u) e.style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")'; }); }
  on('book', async id => {
    paintThumbs(); if (asking || BOOKS[id].items[0].flag) return; asking = true;
    const by = {}; BOOKS[id].items.forEach(g => { const [l, t] = g.pic || g.wiki; if (!(l + '|' + t in thumbs)) (by[l] ||= new Set()).add(t); });
    try {
      for (const l in by) { const all = [...by[l]]; for (let i = 0; i < all.length; i += 50) {
        const names = all.slice(i, i + 50), res = await fetch('https://' + l + '.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', redirects: 1, prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 250, pilimit: 50, pilicense: 'free', titles: names.join('|') })), q = (await res.json()).query;
        const to = {}; [...(q.normalized || []), ...(q.redirects || [])].forEach(r => { to[r.from] = r.to; }); const pic = {}; q.pages.forEach(p => { pic[p.title] = p.thumbnail ? p.thumbnail.source : ''; });
        names.forEach(n => { let t = n; for (let k = 0; k < 3 && to[t]; k++) t = to[t]; thumbs[l + '|' + n] = pic[t] || ''; });
      } }
      save('thumbs', thumbs); paintThumbs();
    } catch {} asking = false;
  });
  $('gun-body').addEventListener('click', e => { if (!e.target.matches('#gun-photo img')) return; const z = document.createElement('div'), i = new Image(); z.id = 'zoom-photo'; i.src = e.target.src; i.alt = e.target.alt; z.append(i); z.onclick = () => z.remove(); document.body.append(z); });
  on('show', () => { const z = $('zoom-photo'); if (z) z.remove(); });

  // ── 세계 나라 도감 ──
  const LANDS = ['아시아', '유럽', '북아메리카', '남아메리카', '아프리카', '오세아니아'];
  BOOKS.world = { title: '세계 나라 도감', thing: '나라', items: WORLD, stories: WORLD_STORIES, head: true, safe: '말과 문화가 달라도 모두 지구에 같이 사는 친구야!',
    order: (a, b) => LANDS.indexOf(a.type) - LANDS.indexOf(b.type) || (a.name === '대한민국' ? -1 : b.name === '대한민국' ? 1 : a.name.localeCompare(b.name, 'ko')), sub: g => '수도 ' + g.capital,
    rows: g => [['수도', g.capital], ['대륙', g.type], ['쓰는 말', g.lang], ['인사말', '"' + g.hello + '"']],
    quiz: items => mix(items).slice(0, 10).map((g, i) => {
      const others = f => mix([...new Set(items.filter(o => o !== g).map(f))]).filter(v => v !== f(g)).slice(0, 3), why = g.flag + ' ' + g.name + ': 수도는 ' + g.capital + '. ' + g.fact;
      if (i % 3 === 1 && g.capital !== g.name) return [g.flag + ' ' + g.name + '의 수도는?', [g.capital, ...others(o => o.capital)], why];
      if (i % 3 === 2) return [g.flag + ' ' + g.name + '은(는) 어느 대륙에 있을까?', [g.type, ...mix(LANDS.filter(l => l !== g.type)).slice(0, 3)], why];
      return [g.flag + ' 이 국기는 어느 나라일까?', [g.name, ...others(o => o.name)], why];
    }) };
  if (FEATURES.world) tile('🌍', '세계 나라', () => go('book:world'), 'book', 4, WORLD.length + '개 나라와 국기');

  // ── 건빵 달리기 ──
  if (FEATURES.run) {
    screen('run', '건빵 달리기', '<canvas id="run" aria-label="건빵이 장애물을 뛰어넘는 게임"></canvas>', null); Run.init($('run'));
    on('show', n => n === 'run' ? Run.open() : Run.close()); tile('🏃', '건빵 달리기', () => go('run'), 'play', 4, '폴짝! 이단 점프');
  }

  // ── 짝 맞추기 ──
  if (FEATURES.match) { screen('match', '짝 맞추기', '<div id="match-page" class="page"></div>', chooseMatch); tile('🃏', '짝 맞추기', () => go('match'), 'play', 3, '기억력 놀이'); }
  function chooseMatch() {
    const body = clear(page('match')), box = add('div', '', 'box', body); add('h3', '같은 그림 두 장을 찾아봐!', '', box); add('p', '몇 번 만에 다 찾을 수 있을까?', '', box);
    [['쉬움', 6, 3, 2], ['보통', 8, 4, 4], ['어려움', 12, 4, 6]].forEach(([name, n, cols, prize]) => { const best = load('match-' + n, 0); add('button', name + ' · 카드 ' + n * 2 + '장' + (best ? ' (최고 ' + best + '번)' : ''), 'big', body).onclick = () => playMatch(name, n, cols, prize); });
  }
  function playMatch(name, n, cols, prize) {
    const sets = [['동물', '🐶🐱🐰🦊🐻🐼🐯🦁🐸🐵🐧🦉🦄🐝'], ['음식', '🍎🍌🍇🍓🍉🍕🍔🍜🍩🍦🍙🥕🌽🥐'], ['탈것', '🚗🚌🚒🚑🚓🚜🚲🚂🚀🚁🚢🚤🛴🚚'], ['학교', '📚✏️🎒📏🎨🔬⚽🎵🏫🔔🧮📐🧪🎻']], [theme, chars] = pick(sets);
    const faces = mix([...new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(chars)].map(s => s.segment)).slice(0, n), cards = mix([...faces, ...faces]), body = clear(page('match'));
    const info = add('p', '', '', body), grid = add('div', '', '', body); info.style.textAlign = 'center'; grid.id = 'match-grid'; grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    let open = [], tries = 0, found = 0, busy = false; const tell = () => { info.textContent = theme + ' · ' + tries + '번 뒤집음 · 찾은 짝 ' + found + ' / ' + n; }; tell();
    cards.forEach((f, i) => { const b = add('button', '', '', grid); b.setAttribute('aria-label', '카드 ' + (i + 1)); b.onclick = () => {
      if (busy || b.classList.contains('up')) return; b.classList.add('up'); b.textContent = f; b.setAttribute('aria-label', f); Sfx.play('flip'); open.push(b); if (open.length < 2) return;
      tries++; const [x, y] = open; open = [];
      if (x.textContent === y.textContent) { found++; x.classList.add('done'); y.classList.add('done'); Sfx.play('ding'); tell(); if (found === n) setTimeout(end, 500); }
      else { busy = true; tell(); setTimeout(() => { [x, y].forEach(c => { c.classList.remove('up'); c.textContent = ''; c.setAttribute('aria-label', '카드'); }); busy = false; }, 850); }
    }; });
    function end() { if (!grid.isConnected) return; const best = load('match-' + n, 0), fresh = !best || tries < best; if (fresh) save('match-' + n, tries); save('match-wins', load('match-wins', 0) + 1); const b = clear(body), box = add('div', '', 'box', b); add('h3', '다 찾았어! ' + tries + '번 만이야', '', box); add('p', fresh ? '🎉 새 최고 기록!' : '최고 기록은 ' + best + '번이야', '', box); earn(prize, '짝 맞추기'); confetti(); add('button', '한 번 더', 'big', b).onclick = () => playMatch(name, n, cols, prize); add('button', '다른 단계 고르기', 'big soft', b).onclick = chooseMatch; }
  }

  // ── 더 많은 학교는? ──
  let left = null, right = null, run = 0;
  if (FEATURES.more) { screen('more', '더 많을까, 적을까?', '<div id="more-page" class="page"></div>', () => { run = 0; left = pick(pool()); askMore(); }); tile('📊', '더 많을까?', () => go('more'), 'play', 2, '학생 수 맞히기'); }
  function pool() { return App.schools().filter(s => s.students > 20); }
  function askMore() {
    const l = pool(); do right = pick(l); while (right.name === left.name || Math.abs(right.students - left.students) < Math.max(20, left.students * .12));
    const body = clear(page('more')); add('p', '🔥 ' + run + '번 이어서 맞힘 · 최고 ' + load('more-best', 0) + '번', '', body).style.textAlign = 'center';
    const duo = add('div', '', 'duo', body), a = add('div', '', 'box', duo), b = add('div', '', 'box', duo); add('h3', left.name, '', a); add('p', left.where, 'note', a); add('b', '학생 ' + left.students.toLocaleString() + '명', 'n', a);
    add('h3', right.name, '', b); add('p', right.where, 'note', b); const n = add('b', '학생은?', 'n', b), two = add('div', '', 'pair', b);
    [['⬆ 더 많아', 1], ['⬇ 더 적어', 0]].forEach(([w, up]) => { add('button', w, 'big ' + (up ? 'up' : 'down'), two).onclick = () => {
      const ok = (right.students > left.students) === !!up; two.remove(); n.textContent = '학생 ' + right.students.toLocaleString() + '명'; add('p', ok ? '딩동댕!' : '아쉬워! ' + run + '번 이어서 맞혔어', '', b); Sfx.play(ok ? 'ding' : 'wrong');
      if (ok) { run++; if (run > load('more-best', 0)) save('more-best', run); add('button', '다음 학교', 'big', b).onclick = () => { left = right; askMore(); }; }
      else { earn(Math.min(10, run), '더 많은 학교는?'); if (run >= 7) confetti(); add('button', '다시 하기', 'big', b).onclick = () => { run = 0; left = pick(pool()); askMore(); }; }
      b.lastChild.style.margin = '12px 0 0'; b.scrollIntoView({ block: 'end' });
    }; });
  }

  // ── 전국 기록실 ──
  if (FEATURES.record) { screen('record', '전국 기록실', '<div id="record-page" class="page"></div>', drawRecord, 'sido'); tile('🏆', '전국 기록실', () => go('record'), 'go', 3, '가장 크고 오래된 학교'); }
  let recordDone = false;
  function drawRecord() {
    if (recordDone) return; recordDone = true;
    const body = clear(page('record')), all = App.schools(), have = all.filter(s => s.students !== null);
    const top = (title, list, word) => { const box = add('div', '', 'box', body); add('h3', title, '', box); list.forEach((s, i) => { const b = add('button', '', 'rank', box); add('em', ['🥇', '🥈', '🥉'][i] || i + 1, '', b); const d = add('div', s.name, '', b); add('small', s.where, '', d); add('b', word(s), '', b); b.onclick = () => go('school:' + s.gu + ':' + s.i); }); };
    const cls = s => GU_SCHOOLS[s.gu].schools[s.i][9] || 0;
    top('🧒 학생이 가장 많은 학교', [...have].sort((a, b) => b.students - a.students).slice(0, 10), s => s.students.toLocaleString() + '명');
    top('👴 가장 오래된 학교', [...all].sort((a, b) => a.year - b.year).slice(0, 10), s => s.year + '년');
    top('🚪 반이 가장 많은 학교', [...have].sort((a, b) => cls(b) - cls(a)).slice(0, 5), s => cls(s) + '개');
    const sum = {}; REGIONS.forEach(r => { sum[r.short] = 0; }); have.forEach(s => { sum[App.sidoShort(GU_SCHOOLS[s.gu].sido)] += s.students; });
    const box = add('div', '', 'box', body); add('h3', '📊 지역별 초등학생 수', '', box); const list = Object.entries(sum).sort((a, b) => b[1] - a[1]); list.forEach(([n, v]) => { const h = add('div', '', 'hbar', box); add('span', n, '', h); add('i', '', '', h).style.width = v / list[0][1] * 100 + '%'; add('span', v.toLocaleString() + '명', '', h); });
    const names = {}; all.forEach(s => { names[s.name] = (names[s.name] || 0) + 1; }); const same = Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 5), fun = add('div', '', 'box', body); add('h3', '🔎 재미있는 사실', '', fun);
    ['가장 흔한 이름은 ' + same.map(([n, c]) => short(n) + ' ' + c + '곳').join(', ') + '이야.', '학생이 60명도 안 되는 작은 학교는 ' + have.filter(s => s.students < 60).length.toLocaleString() + '곳이나 돼.', '1,000명이 넘는 큰 학교는 ' + have.filter(s => s.students >= 1000).length + '곳이야.', '100살이 넘은 학교는 ' + all.filter(s => now().getFullYear() - s.year >= 100).length + '곳이야.', '이름이 가장 긴 학교는 ' + [...all].sort((a, b) => b.name.length - a.name.length)[0].name + '야.'].forEach(w => add('p', w, '', fun));
  }

  // ── 배지와 레벨 ──
  const num = k => Number(load(k, 0)) || 0, count = k => load(k, []).length, visits = () => Object.values(App.been).reduce((a, b) => a + b.length, 0);
  const MEDALS = [['🥾', '첫 발걸음', '학교 1곳 구경', () => visits() >= 1], ['🎒', '학교 박사', '학교 50곳 구경', () => visits() >= 50], ['🗺️', '지도 정복자', '30개 지역 정복', () => Object.keys(App.been).length >= 30], ['⭐', '별사탕 부자', '모두 200개 모으기', () => App.total >= 200], ['🌟', '별사탕 왕', '모두 1,000개 모으기', () => App.total >= 1000], ['🧠', '퀴즈왕', '상식퀴즈 10점 만점', () => num('quiz-best') >= 10], ['🎖️', '총 박사', '아는 총 50가지', () => count('guns-known') >= 50], ['🪖', '탈것 박사', '아는 탈것 30가지', () => count('army-known') >= 30], ['🌍', '세계 여행가', '아는 나라 30곳', () => count('world-known') >= 30], ['🚩', '국기왕', '나라 퀴즈 9점', () => num('world-quiz-best') >= 9], ['🚀', '우주 영웅', '우주게임 10,000점', () => num('game-best') >= 10000], ['🏃', '바람돌이 건빵', '달리기 500m', () => num('run-best') >= 500], ['🃏', '기억력 천재', '짝 맞추기 어려움을 20번 안에', () => num('match-12') && num('match-12') <= 20], ['🔥', '감이 좋아', '더 많은 학교 7번 연속', () => num('more-best') >= 7], ['📅', '꾸준함', '오늘의 도전 7일', () => App.days.length >= 7], ['👑', '멋쟁이', '꾸미기 물건 6개', () => App.owned.length >= 6]];
  let medals = load('badges', []);
  function checkMedals() { if (!FEATURES.badge) return; const fresh = MEDALS.filter(m => !medals.includes(m[1]) && m[3]()); if (!fresh.length) return; medals.push(...fresh.map(m => m[1])); save('badges', medals); setTimeout(() => { say('🏅 새 배지! ' + fresh.map(m => m[1]).join(', ')); confetti(); }, 1900); }
  if (FEATURES.badge) { screen('badge', '내 배지', '<div id="badge-page" class="page"></div>', () => { const b = clear(page('badge')); add('p', medals.length + ' / ' + MEDALS.length + '개 모았어!', '', b).style.textAlign = 'center'; const g = add('div', '', 'medals', b); MEDALS.forEach(([i, n, how]) => { const got = medals.includes(n), m = add('div', '', got ? 'on' : '', g); add('i', i, '', m); add('b', n, '', m); m.append(how); }); }); tile('🏅', '내 배지', () => go('badge'), 'me', 3, MEDALS.length + '개 모으기'); }
  const card = document.createElement('div'); card.id = 'me-card'; card.hidden = true; $('tiles').before(card);
  const LV = ['꼬마 건빵', '씩씩한 건빵', '똑똑한 건빵', '용감한 건빵', '탐험가 건빵', '대장 건빵', '전설의 건빵'];
  function drawMe() {
    const lv = 1 + Math.floor(Math.sqrt(App.total / 10)), from = (lv - 1) ** 2 * 10, to = lv ** 2 * 10; card.innerHTML = '';
    add('b', 'Lv.' + lv + ' ' + LV[Math.min(LV.length - 1, Math.floor((lv - 1) / 3))], '', card); add('i', '', '', add('div', '', 'bar', card)).style.width = (App.total - from) / (to - from) * 100 + '%';
    add('p', '다음 레벨까지 별사탕 ' + (to - App.total) + '개 · 지금까지 모은 별사탕 ' + App.total.toLocaleString() + '개', '', card);
    const l = add('label', '🔊 버튼 소리', '', card), c = document.createElement('input'); c.type = 'checkbox'; c.checked = Sfx.on; c.onchange = () => { Sfx.on = c.checked; save('sfx', c.checked); Sfx.play('ding'); }; l.append(c);
  }

  on('earn', checkMedals); on('show', name => { if (name === 'home') { drawScene(); talk(); drawCard(); showTab(tab); checkMedals(); } });
  drawScene(); talk(); showTab('go'); drawCard(); checkMedals();
})();
