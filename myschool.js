// 우리 학교: 급식, 시간표, 방학까지 며칠. 고른 학교와 반은 이 휴대폰에만 저장돼요
(() => {
  const { load, save, on, screen, page, clear, say } = App;
  const now = () => new Date(), two = n => String(n).padStart(2, '0');
  const ymd = d => '' + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()), toDate = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
  const plusDay = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), today = () => plusDay(now(), 0);
  const DAY = '일월화수목금토', dayWords = d => (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DAY[d.getDay()] + ')';
  const between = (a, b) => Math.round((b - a) / 864e5), schoolYear = d => d.getFullYear() - (d.getMonth() < 2 ? 1 : 0);  // 3월에 새 학년
  const forNeis = s => ({ name: s.name, gu: GU_SCHOOLS[s.gu].name.replace('세종시', '세종'), office: GU_SCHOOLS[s.gu].office });
  const rowOf = s => GU_SCHOOLS[s.gu].schools.find(x => x[0] === s.name), short = n => n.replace('초등학교', '초');
  const SUBJECTS = ['국어', '수학', '사회', '과학', '영어', '음악', '미술', '체육', '도덕', '실과', '바른 생활', '슬기로운 생활', '즐거운 생활', '창체'];
  const ICON = [['국어', '📖'], ['수학', '🔢'], ['영어', '🔤'], ['사회', '🗺️'], ['과학', '🔬'], ['음악', '🎵'], ['미술', '🎨'], ['체육', '⚽'], ['도덕', '🤝'], ['실과', '🔧'], ['즐거운', '🎈'], ['슬기로운', '💡'], ['바른', '🌱'], ['자율', '🙋'], ['동아리', '🎭']];
  const COLOR = { 국어: '#ffd9e2', 수학: '#d6e8ff', 사회: '#ffe9b8', 과학: '#d3f3dd', 영어: '#e4dbff', 체육: '#ffdcc2', 음악: '#fde0f3', 미술: '#fff3b8' };
  const icon = s => (ICON.find(([k]) => s.includes(k)) || [0, '✨'])[1], color = s => COLOR[Object.keys(COLOR).find(k => s.includes(k))] || '#eef1fa';

  const brief = w => w.replace(/^자율.*활동$/, '자율').replace(/\s*(생활|활동)$/, '');  // 좁은 칸에는 짧게

  // ── 나이스에서 가져오기 (받은 것은 기억해 두고 다시 안 물어봄) ──
  const kept = {};
  const once = (key, get) => kept[key] ||= get().catch(e => { delete kept[key]; throw e; });
  const ask = async (s, what, q) => { const n = forNeis(s), code = await schoolCode(n); return code ? neis(what, { SD_SCHUL_CODE: code, ...q }, n.office) : []; };
  // 하루 시간표 → { list: [[1, '국어'], ...], blank: 칸만 있고 과목이 비었나 }
  const lessons = (s, d, grade, cls) => once(['시간', s.gu, s.name, ymd(d), grade, cls].join(), async () => {
    const q = { ALL_TI_YMD: ymd(d), GRADE: grade, CLASS_NM: cls }; let rows = await ask(s, 'elsTimetable', q);
    if (rows.total > rows.length) {  // 한 번에 5개까지만 줘서 나머지는 교시를 정해서 따로
      const from = Math.max(...rows.map(r => +r.PERIO)) + 1, more = []; for (let p = from; p <= Math.min(10, from + rows.total - rows.length); p++) more.push(p);
      rows = rows.concat(...await Promise.all(more.map(p => ask(s, 'elsTimetable', { ...q, PERIO: p }))));
    }
    const by = {}; rows.forEach(r => { const what = (r.ITRT_CNTNT || '').replace(/^[-*\s]+/, '').trim(); if (!by[+r.PERIO]) by[+r.PERIO] = what; });
    const list = Object.entries(by).sort((a, b) => a[0] - b[0]); while (list.length && !list[list.length - 1][1]) list.pop();
    return { list: list.map(([n, w]) => [n, w || '(비어 있음)']), blank: !list.length && rows.length > 0 };
  });
  const lunches = (s, d) => once(['밥', s.gu, s.name, ymd(d)].join(), async () => (await ask(s, 'mealServiceDietInfo', { MLSV_YMD: ymd(d) })).filter(r => r.MMEAL_SC_NM === '중식'));
  const dishes = r => r.DDISH_NM.split(/<br\s*\/?>/i).map(l => l.trim().match(/^(.*?)\s*(\([\d.\s]+\))?$/)).filter(m => m && m[1]);
  // 학사일정: 앞으로 10주. 한 번에 5개까지라 월~금씩 끊어서 물어봄
  const GRADE = ['ONE', 'TW', 'THREE', 'FR', 'FIV', 'SIX'];
  const calendar = s => once(['달력', s.gu, s.name, ymd(now())].join(), async () => {
    const key = [s.gu, s.name, ymd(now())].join(), old = load('calendar', {}); if (old.key === key) return old.list;
    const t = today(), mon = plusDay(t, -((t.getDay() + 6) % 7)), weeks = Array.from({ length: 10 }, (_, i) => plusDay(mon, i * 7));
    const list = (await Promise.all(weeks.map(w => ask(s, 'SchoolSchedule', { AA_FROM_YMD: ymd(w), AA_TO_YMD: ymd(plusDay(w, 4)) })))).flat()
      .map(r => [r.AA_YMD, (r.EVENT_NM || '').trim(), /휴업일|공휴일/.test(r.SBTR_DD_SC_NM || '') ? 1 : 0, GRADE.map(g => r[g + '_GRADE_EVENT_YN'] === 'N' ? 0 : 1)]).filter(e => e[1]);
    save('calendar', { key, list }); return list;
  });
  const forGrade = (list, g) => list.filter(e => e[3][g - 1]);
  const RED = ['0101', '0301', '0505', '0606', '0815', '1003', '1009', '1225'];  // 해마다 같은 공휴일
  const isOff = (list, d) => d.getDay() % 6 === 0 || RED.includes(ymd(d).slice(4)) || list.some(e => e[2] && e[0] === ymd(d));
  function schoolDay(list, d) { for (let i = 0; i < 70; i++, d = plusDay(d, 1)) if (!isOff(list, d)) return d; return null; }
  function countdown(list) {  // 방학까지, 또는 개학까지
    const t = today(), key = ymd(t), rest = list.filter(e => /방학/.test(e[1]) && !/방학식/.test(e[1]));
    if (rest.some(e => e[0] === key) || (isOff(list, t) && rest.some(e => between(t, toDate(e[0])) >= 0 && between(t, toDate(e[0])) < 3))) { const back = schoolDay(list, t); return back && between(t, back) < 63 ? ['개학까지', between(t, back)] : null; }
    const e = rest.find(e => e[0] > key) || list.find(e => /방학식|종업식/.test(e[1]) && e[0] > key);
    return e ? [/방학/.test(e[1]) ? e[1].replace(/^(.*방학).*$/, '$1') + '까지' : '종업식까지', between(t, toDate(e[0]))] : null;
  }

  // ── 우리 반 ──
  let mine = FEATURES.mine ? load('mine', null) : null, day = null, picked = null;
  const keep = () => { save('mine', mine); };
  const ready = () => mine && mine.sure === schoolYear(now());  // 학년과 반을 직접 골랐고, 새 학년이 되지 않았나
  const ownDay = d => mine.own && mine.own[d.getDay()] && mine.own[d.getDay()].some(Boolean) ? mine.own[d.getDay()].map((w, i) => [i + 1, w]).filter(x => x[1]) : null;
  async function myLessons(d) {  // 내가 고친 시간표가 있으면 그것 먼저
    const own = ownDay(d); if (own) return { list: own, own: true };
    return lessons(mine, d, mine.grade, mine.cls);
  }
  const firstDay = async () => { const from = plusDay(now(), now().getHours() >= 15 ? 1 : 0); let list = []; try { list = forGrade(await calendar(mine), mine.grade); } catch {} return schoolDay(list, from) || from; };  // 오후 3시가 지나면 다음 날
  const klass = () => mine.grade + '학년 ' + mine.cls + '반';

  if (FEATURES.mine) {
    screen('mine', '우리 학교', '<div id="mine-page" class="page"></div>', drawMine, 'sido');
    screen('editmine', '우리 반 시간표 고치기', '<div id="editmine-page" class="page"></div>', drawEdit, 'sido');
    screen('pickmine', '우리 학교 고르기', '<div id="pickmine-page" class="page"></div>', () => { const b = clear(page('pickmine')); add('p', '학교 이름을 써봐. 고른 학교는 이 휴대폰에만 저장돼.', '', b).style.textAlign = 'center'; App.searchBox(b, s => { picked = { gu: s.gu, name: s.name }; askGrade(b); }); }, 'sido');
    screen('pickclass', '몇 학년 몇 반이야?', '<div id="pickclass-page" class="page"></div>', () => { if (!picked && mine) picked = { gu: mine.gu, name: mine.name, grade: mine.sure ? mine.grade : 0 }; if (picked) askGrade(page('pickclass')); }, 'sido');
  }
  // 학년 고르기 → 반 고르기
  function askGrade(body) {
    const p = picked, row = rowOf(p), counts = row[8] || [1, 1, 1, 1, 1, 1]; clear(body);
    const a = add('div', '', 'box pick-big', body); add('h3', p.name, '', a); add('p', '몇 학년이야?', '', a); const g = add('div', '', 'picks', a), b = add('div', '', 'box pick-big', body); b.hidden = true;
    [1, 2, 3, 4, 5, 6].forEach(k => { if (counts[k - 1] || !row[8]) add('button', k + '학년', '', g).onclick = async e => {
      [...g.children].forEach(x => x.classList.toggle('on', x === e.currentTarget)); clear(b).hidden = false; add('p', '몇 반이야?', '', b); const c = add('div', '', 'picks', b); p.grade = k;
      let names = Array.from({ length: counts[k - 1] || 1 }, (_, i) => i + 1); draw();
      try { const rows = await ask(p, 'classInfo', { AY: schoolYear(now()), GRADE: k }), real = rows.map(r => r.CLASS_NM).filter(Boolean); if (p.grade !== k) return;  // 반 이름이 숫자가 아닌 학교도 있음
        if (real.some(n => !/^\d+$/.test(n))) names = real; else if (rows.total > names.length) names = Array.from({ length: rows.total }, (_, i) => i + 1); draw(); } catch {}
      function draw() { c.innerHTML = ''; names.forEach(n => { add('button', n + '반', '', c).onclick = () => { const same = mine && mine.gu === p.gu && mine.name === p.name && mine.grade === k && String(mine.cls) === String(n); mine = { gu: p.gu, name: p.name, grade: k, cls: n, sure: schoolYear(now()), own: same ? mine.own : undefined }; keep(); picked = null; day = null; say('⭐ ' + short(mine.name) + ' ' + klass() + '!'); history.back(); }; }); }
    }; });
  }

  function drawList(box, r, empty) { const ul = add('ul', '', 'times', box); r.list.forEach(([no, what]) => { const li = add('li', '', '', ul); add('em', no + '교시', '', li); add('i', icon(what), '', li); add('span', what, '', li); }); if (!r.list.length) add('p', r.blank ? '학교가 아직 과목을 안 적었어.' : empty, 'note', box); }

  async function drawMine() {
    if (!mine) return; if (!ready()) { const b = clear(page('mine')), x = add('div', '', 'box', b); add('h3', mine.name, '', x); add('p', '몇 학년 몇 반인지 알려주면 시간표가 맞게 나와!', '', x); add('button', '학년과 반 고르기', 'big', b).onclick = () => go('pickclass'); return; }
    const me = mine, body = clear(page('mine')), alive = () => mine === me && history.state === 'mine';
    const top = add('div', '', 'box', body); add('h3', short(mine.name) + ' ' + klass(), '', top); const dd = add('p', '', 'dday', top), nav = add('div', '', 'day', top);
    const prev = add('button', '◀', '', nav), label = add('span', '...', '', nav), next = add('button', '▶', '', nav); prev.setAttribute('aria-label', '하루 전'); next.setAttribute('aria-label', '다음 날');
    const food = add('div', '', 'food', top), times = add('div', '', 'box', body), week = add('div', '', 'box', body), cal = add('div', '', 'box', body);
    add('button', '✏️ 우리 반 시간표 고치기', 'big', body).onclick = () => go('editmine');
    add('button', '학년·반 바꾸기', 'big soft', body).onclick = () => { picked = null; go('pickclass'); };
    add('button', '🏫 학교 화면 보기', 'big soft', body).onclick = () => go('school:' + mine.gu + ':' + GU_SCHOOLS[mine.gu].schools.findIndex(x => x[0] === mine.name));
    add('button', '다른 학교로 바꾸기', 'big soft', body).onclick = () => go('pickmine');
    add('button', '우리 학교 지우기', 'big soft', body).onclick = () => { mine = null; keep(); history.back(); };
    drawCalendar(cal, dd, alive);
    if (!day) { day = await firstDay(); if (!alive()) return; }
    let weekOf = '';
    const draw = async () => {
      const d = day, mon = plusDay(d, -((d.getDay() + 6) % 7)); label.textContent = dayWords(d);
      food.innerHTML = ''; add('h3', '급식 🍚', '', food); const f = add('p', '가져오는 중...', '', food);
      lunches(me, d).then(([r]) => { if (d !== day || !alive()) return; f.textContent = r ? '' : '이날은 급식 정보가 없어'; if (r) { dishes(r).forEach(m => { const p = add('div', m[1] + ' ', '', f); if (m[2]) add('small', m[2], '', p); }); add('small', (r.CAL_INFO || '') + ' · 괄호 숫자는 알레르기 번호야', 'note', food); } }).catch(() => { if (d === day) f.textContent = '지금은 급식표를 못 가져왔어. 인터넷을 확인해줘'; });
      times.innerHTML = ''; add('h3', '시간표 📚', '', times); const p = add('p', '가져오는 중...', 'note', times);
      let off = false; try { off = isOff(forGrade(await calendar(me), me.grade), d); } catch {} if (d !== day || !alive()) return;
      if (off) p.textContent = '학교 쉬는 날이야! 🎉';
      else try { const r = await myLessons(d); if (d !== day || !alive()) return; p.textContent = r.own ? '✏️ 내가 고친 시간표야' : '학교가 나이스에 올린 시간표야. 선생님이 바꾸면 다를 수 있어'; drawList(times, r, '이날은 시간표가 없어.'); }
      catch { if (d === day) p.textContent = '지금은 시간표를 못 가져왔어. 인터넷을 확인해줘'; }
      if (weekOf !== ymd(mon)) { weekOf = ymd(mon); drawWeek(week, mon, alive, () => weekOf === ymd(mon)); } mark();
    };
    const mark = () => week.querySelectorAll('[data-day]').forEach(e => e.classList.toggle('now', +e.dataset.day === day.getDay()));
    prev.onclick = () => { day = plusDay(day, -1); draw(); }; next.onclick = () => { day = plusDay(day, 1); draw(); }; draw();
    async function drawWeek(box, mon, alive, still) {
      box.innerHTML = ''; add('h3', '한 주 시간표 🗓️', '', box); const note = add('p', '가져오는 중...', 'note', box), days = [0, 1, 2, 3, 4].map(i => plusDay(mon, i)); let list = []; try { list = forGrade(await calendar(me), me.grade); } catch {}
      const all = await Promise.all(days.map(d => isOff(list, d) ? { off: true, list: [] } : myLessons(d).catch(() => ({ list: [] })))); if (!alive() || !still()) return;
      const most = Math.max(...all.map(r => r.list.length ? +r.list[r.list.length - 1][0] : 0)); note.textContent = (mon.getMonth() + 1) + '월 ' + mon.getDate() + '일부터 한 주'; if (!most) { note.textContent = all.every(r => r.off) ? '이번 주는 모두 쉬는 날이야! 🎉' : '이 주에는 시간표가 없어.'; return; }
      const t = add('div', '', 'week', box); add('b', '', '', t); days.forEach(d => { const b = add('b', DAY[d.getDay()], '', t); b.dataset.day = d.getDay(); });
      for (let k = 1; k <= most; k++) { add('em', k, '', t); all.forEach((r, i) => { const hit = r.list.find(x => +x[0] === k), c = add('span', r.off ? (k === 1 ? '쉬는 날' : '') : hit ? brief(hit[1]) : '', '', t); c.dataset.day = i + 1; if (hit) c.style.background = color(hit[1]); }); } mark();
    }
    async function drawCalendar(box, dd, alive) {
      add('h3', '학교 달력 📅', '', box); const p = add('p', '가져오는 중...', 'note', box); try {
        const list = forGrade(await calendar(me), me.grade), c = countdown(list), t = ymd(now()); if (!alive()) return; if (c) dd.textContent = '🎉 ' + c[0] + ' ' + (c[1] ? c[1] + '일 남았어!' : '바로 오늘!');
        const group = []; list.filter(e => e[0] >= t && !/토요휴업/.test(e[1])).sort((a, b) => a[0] - b[0]).forEach(e => { const g = group.find(x => x.name === e[1] && between(toDate(x.to), toDate(e[0])) < 5); if (g) g.to = e[0]; else group.push({ name: e[1], from: e[0], to: e[0] }); });
        p.textContent = group.length ? '' : '앞으로 10주 동안 적힌 일정이 없어'; group.slice(0, 8).forEach(g => { const r = add('div', '', 'event', box), n = between(today(), toDate(g.from)); add('em', dayWords(toDate(g.from)).replace(/ \(.*/, '') + (g.to !== g.from ? '~' : ''), '', r); add('span', g.name, '', r); add('b', n > 0 ? 'D-' + n : '오늘', '', r); });
      } catch { p.textContent = '지금은 달력을 못 가져왔어'; }
    }
  }

  // ── 시간표 직접 고치기 ──
  let editDay = 1;
  async function drawEdit() {
    const me = mine, body = clear(page('editmine')); if (!ready()) return; mine.own ||= {};
    const box = add('div', '', 'box', body); add('h3', klass() + ' 시간표', '', box); add('p', '진짜 시간표와 다르면 여기서 고쳐줘. 한 번 고치면 매주 그대로 나와.', 'note', box);
    const tabs = add('div', '', 'picks', box); [1, 2, 3, 4, 5].forEach(k => { add('button', DAY[k] + (mine.own[k] ? ' ✏️' : ''), k === editDay ? 'on' : '', tabs).onclick = () => { editDay = k; drawEdit(); }; });
    const form = add('div', '', 'edit', box), msg = add('p', '', 'note', form); let row = mine.own[editDay];
    if (!row) { msg.textContent = '학교 시간표를 가져오는 중...'; row = []; const k = editDay, t = today(), base = plusDay(t, k - (t.getDay() || 7));
      for (const back of [0, 7, -7, 14]) { try { const r = await lessons(me, plusDay(base, -back), me.grade, me.cls); if (r.list.length) { r.list.forEach(([n, w]) => { row[n - 1] = w === '(비어 있음)' ? '' : w; }); break; } } catch { break; } }
      if (k !== editDay || mine !== me || history.state !== 'editmine') return; msg.textContent = ''; }
    row = Array.from({ length: 7 }, (_, i) => row[i] || ''); const from = JSON.stringify(row);
    row.forEach((w, i) => {
      const l = add('label', '', '', form); add('em', (i + 1) + '교시', '', l); const s = document.createElement('select'); l.append(s);
      ['', ...SUBJECTS, ...(w && !SUBJECTS.includes(w) ? [w] : []), '직접 쓰기…'].forEach(x => { const o = add('option', x || '없음', '', s); o.value = x; }); s.value = w;
      s.onchange = () => { if (s.value === '직접 쓰기…') { const inp = document.createElement('input'); inp.maxLength = 12; inp.placeholder = '과목 이름'; s.replaceWith(inp); inp.oninput = () => { row[i] = inp.value.trim(); }; row[i] = ''; inp.focus(); } else row[i] = s.value; };
    });
    add('button', '💾 ' + DAY[editDay] + '요일 저장', 'big', body).onclick = () => { if (!row.some(Boolean)) return say('과목을 하나는 골라줘'); mine.own[editDay] = row; keep(); say('✏️ ' + DAY[editDay] + '요일 시간표를 저장했어!'); if (editDay < 5) editDay++; drawEdit(); };
    if (mine.own[editDay]) add('button', '학교가 올린 시간표로 되돌리기', 'big soft', body).onclick = () => { delete mine.own[editDay]; keep(); drawEdit(); };
  }

  // ── 학교 화면: 아무 학교나 학년과 반을 골라 보기 ──
  let cur = null, turn = 0; const sel = { grade: 3, cls: 1 }, isMine = s => mine && s && mine.gu === s.gu && mine.name === s.name;
  function mark() { const b = $('set-mine'); b.hidden = !FEATURES.mine; b.classList.toggle('on', !!isMine(cur)); b.textContent = isMine(cur) ? '⭐ 우리 학교' : '☆ 우리 학교로 정하기'; }
  $('set-mine').onclick = () => { if (isMine(cur)) return go('mine'); picked = { gu: cur.gu, name: cur.name }; go('pickclass'); };
  on('school', s => { cur = s; const c = rowOf(s)[8]; if (isMine(s) && ready()) { sel.grade = mine.grade; sel.cls = mine.cls; } else { if (c && !c[sel.grade - 1]) sel.grade = c.findIndex(n => n) + 1; if (!(sel.cls <= (c ? c[sel.grade - 1] : 1))) sel.cls = 1; } mark(); });
  function drawTimes(d) {
    const box = $('school-times'), s = cur, no = ++turn, row = rowOf(s), counts = row[8] || [1, 1, 1, 1, 1, 1], again = () => drawTimes(d); clear(box); add('h3', '시간표 📚', '', box);
    const g = add('div', '', 'picks', box); for (let k = 1; k <= 6; k++) if (counts[k - 1] || !row[8]) add('button', k + '학년', k === sel.grade ? 'on' : '', g).onclick = () => { sel.grade = k; sel.cls = 1; again(); };
    const n = counts[sel.grade - 1] || 1; if (n > 1) { const c = add('div', '', 'picks', box); for (let k = 1; k <= n; k++) add('button', k + '반', String(k) === String(sel.cls) ? 'on' : '', c).onclick = () => { sel.cls = k; again(); }; }
    const p = add('p', dayWords(d) + ' 시간표를 가져오는 중...', 'note', box);
    lessons(s, d, sel.grade, sel.cls).then(r => { if (no !== turn) return; p.textContent = dayWords(d) + ' ' + sel.grade + '학년 ' + sel.cls + '반 · 학교가 나이스에 올린 시간표야'; drawList(box, r, '이날은 시간표가 없어. 쉬는 날이거나 학교가 아직 안 올렸을 수 있어.'); })
      .catch(() => { if (no === turn) p.textContent = '지금은 시간표를 못 가져왔어. 인터넷을 확인해줘'; });
  }
  if (FEATURES.mine) on('mealday', drawTimes); else $('school-times').hidden = true;

  // ── 첫 화면 카드 ──
  async function drawCard() {
    const box = $('mine-card'); if (!FEATURES.mine) return;
    const show = (c, to = 'mine') => { box.innerHTML = ''; const b = add('button', '', '', box); b.onclick = () => go(to); if (c.dday) add('span', c.dday, 'dday-chip', b); add('b', c.title, '', b); if (c.food) add('p', '🍚 ' + c.food, '', b); if (c.time && c.time.length) { const l = add('div', '', 'lessons', b); c.time.forEach(([n, w]) => { add('span', n + ' ' + brief(w), '', l).style.background = color(w); }); } if (c.words) add('p', c.words, '', b); };
    if (!mine) return show({ title: '🏫 우리 학교를 정해줘', words: '급식과 시간표가 여기에 바로 나와!' }, 'pickmine');
    const name = '🏫 ' + short(mine.name) + ' '; if (!ready()) return show({ title: name + '몇 학년 몇 반이야?', words: '눌러서 고르면 시간표가 우리 반에 맞게 나와!' }, 'pickclass');
    const me = mine, key = [me.gu, me.name, me.grade, me.cls, ymd(now()), now().getHours() >= 15, JSON.stringify(me.own || 0)].join(), old = load('card15', {}), title = name + me.grade + '-' + me.cls;
    const rest = (n, d) => ({ key, title, words: '지금은 쉬는 중! ' + (n < 63 ? dayWords(d) + '에 학교에서 만나 👋' : '신나게 놀자!') });
    show(old.key === key ? old : { title, words: '급식과 시간표를 가져오는 중...' });
    try {
      const d = await firstDay(); if (mine !== me) return; if (between(today(), d) > 6) { const list = forGrade(await calendar(me).catch(() => []), me.grade), c = countdown(list), v = { ...rest(between(today(), d), d), dday: c ? c[0] + ' D-' + c[1] : '' }; show(v); save('card15', v); return; }
      const [lunch, r, list] = await Promise.all([lunches(me, d), myLessons(d), calendar(me).catch(() => [])]); if (mine !== me) return; const c = countdown(forGrade(list, me.grade));
      const n = between(today(), d), when = n === 0 ? '오늘' : n === 1 ? '내일' : dayWords(d), v = { key, title: title + ' · ' + when, food: lunch[0] ? dishes(lunch[0]).map(m => m[1]).join(' · ') : '', time: r.list, words: r.list.length ? '' : r.blank ? '학교가 아직 시간표를 안 적었어' : lunch[0] ? '' : '급식과 시간표가 아직 없어', dday: c && c[1] > 0 && c[1] < 60 ? c[0] + ' D-' + c[1] : '' };
      show(v); save('card15', v);
    } catch { if (mine === me && old.key !== key) show({ title, words: '인터넷이 되면 급식과 시간표가 나와' }); }
  }
  on('show', name => { if (name === 'home') drawCard(); if (name !== 'mine' && name !== 'editmine' && name !== 'pickclass') picked = name === 'pickmine' ? picked : null; if (name === 'school') mark(); });
  drawCard();
})();
