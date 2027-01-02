// 인물 도감: 연도별·분야별로 보기, 자세히 보기, 놀이 3가지 (자료는 people-data.js)
if (FEATURES.people) (() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App, L = PEOPLE, F = PEOPLE_FIELDS, E = PEOPLE_ERAS, pick = l => l[Math.floor(Math.random() * l.length)];
  const born = p => p.b ?? p.s, yr = y => (y < 0 ? '기원전 ' + -y : y) + '년', dates = p => p.when || yr(p.b) + '~' + yr(p.d), era = p => E.filter(e => born(p) >= e[0]).length - 1, sorted = [...L].sort((a, b) => born(a) - born(b));
  const flat = s => s.toLowerCase().replace(/[\s·-]/g, ''), cards = () => load('people-cards', []), met = () => load('people-met', []), open = p => go('person:' + L.indexOf(p));

  // ── 사진: 위키백과에서 한꺼번에 찾아서 주소를 적어 둠 ──
  const pics = load('people-pics', {}), asking = {};
  async function ask(keys) {
    const by = {}; keys.forEach(k => { if (k && !(k in pics)) { const i = k.indexOf(':'); (by[k.slice(0, i)] ||= new Set()).add(k.slice(i + 1)); } });
    for (const l in by) { const all = [...by[l]]; for (let i = 0; i < all.length; i += 50) {
      const names = all.slice(i, i + 50), id = l + names.join('|');
      await (asking[id] ||= (async () => {
        const res = await fetch('https://' + l + '.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', redirects: 1, prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: 330, pilimit: 50, pilicense: 'free', titles: names.join('|') })), q = (await res.json()).query, to = {}, got = {};
        [...(q.normalized || []), ...(q.redirects || [])].forEach(r => { to[r.from] = r.to; }); q.pages.forEach(p => { got[p.title] = p.thumbnail ? [p.thumbnail.source, p.pageimage] : 0; });
        names.forEach(n => { let x = n; for (let k = 0; k < 3 && to[x]; k++) x = to[x]; pics[l + ':' + n] = got[x] || 0; }); save('people-pics', pics);
      })().finally(() => { delete asking[id]; }));
    } }
  }
  const face = (box, e, key, alt) => { box.dataset.key = key || ''; box.dataset.alt = alt || ''; box.textContent = e; paint(box); return box; };
  // 사진은 보이는 것만, 한 번에 3장씩 받기 (한꺼번에 부르면 위키백과가 몇 장을 거절해요). 실패하면 조금 쉬었다가 다시
  const line = [], eye = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); line.push([e.target, 0]); next(); } }), { rootMargin: '250px' }) : null; let busyPics = 0;
  function paint(box) { if (!pics[box.dataset.key] || box.dataset.pic) return; box.dataset.pic = '1'; if (eye) eye.observe(box); else { line.push([box, 0]); next(); } }
  function next() {
    while (busyPics < 3 && line.length) {
      const [box, n] = line.shift(), g = pics[box.dataset.key]; if (!box.isConnected || !g) continue;
      const i = new Image(), done = () => { busyPics--; next(); }; busyPics++; i.alt = box.dataset.alt;
      i.onload = () => { box.textContent = ''; box.append(i); done(); }; i.onerror = () => { if (n < 4) setTimeout(() => { line.push([box, n + 1]); next(); }, 1200 * 2 ** n + Math.random() * 600); done(); }; i.src = g[0];
    }
  }
  const paintAll = b => b.querySelectorAll('[data-key]').forEach(paint), fill = (b, keys) => ask(keys).then(() => paintAll(b), () => {});
  const source = key => { const g = pics[key]; return g ? 'https://' + key.slice(0, 2) + '.wikipedia.org/wiki/File:' + encodeURIComponent(g[1]) : ''; };
  function zoom(src, alt) { const old = $('zoom-photo'); if (old) old.remove(); const z = document.createElement('div'), i = new Image(); z.id = 'zoom-photo'; i.src = src; i.alt = alt; z.append(i); z.onclick = () => z.remove(); document.body.append(z); }

  // ── 첫 화면: 연도별 / 분야별 ──
  let view = load('people-view', 'era'), word = '', only = '', keep = 0;
  screen('people', '🌟 인물 도감', '<div id="people-page" class="page"></div>', () => { draw(); page('people').scrollTop = keep; });
  tile('🌟', '인물 도감', () => { keep = 0; go('people'); }, 'book', 2, L.length + '명의 진짜 이야기');
  { const t = $('tiles'), me = t.lastChild, first = [...t.children].find(b => b.dataset.group === 'book'); if (first !== me) t.insertBefore(me, first); }
  function draw() {
    const b = clear(page('people')), have = cards(), top = add('div', '', 'box pp-top', b); add('b', '⭐ 모은 인물 카드 ' + have.length + ' / ' + L.length, '', top); add('i', '', '', add('div', '', 'bar', top)).style.width = have.length / L.length * 100 + '%'; add('small', '인물을 누르고 아래 문제를 맞히면 카드를 모을 수 있어!', '', top);
    { const n = new Date(), p = L[(Math.floor((n - n.getTimezoneOffset() * 60000) / 864e5) * 23 + 7) % L.length], x = add('button', '', 'pp-today', b); face(add('i', '', '', x), p.e, p.wiki, p.name); const d = add('div', '', '', x); add('small', '📅 오늘의 인물' + (met().includes(p.name) ? ' · 만났어!' : ''), '', d); add('b', p.name, '', d); add('span', p.one, '', d); x.onclick = () => { keep = 0; open(p); }; }
    const m = add('div', '', 'pp-play', b); [['🕵️', '누구일까?', () => go('guess')], ['📦', '물건 주인', things], ['⏳', '시간 줄', () => go('timeline')], ['❓', '퀴즈', quiz]].forEach(([i, n, f]) => { const x = add('button', '', '', m); add('i', i, '', x); add('span', n, '', x); x.onclick = f; });
    const v = add('div', '', 'pp-view', b); [['era', '⏳ 연도별'], ['field', '🎒 분야별']].forEach(([k, n]) => { const x = add('button', n, k === view ? 'on' : '', v); x.setAttribute('aria-pressed', k === view); x.onclick = () => { view = k; save('people-view', k); draw(); }; });
    const s = add('div', '', 'pp-find', b), q = add('input', '', '', s); q.type = 'search'; q.placeholder = '이름이나 물건으로 찾기'; q.setAttribute('aria-label', '인물 찾기'); q.value = word; [['', '모두'], ['kr', '🇰🇷'], ['world', '🌍']].forEach(([k, n]) => { const x = add('button', n, k === only ? 'on' : '', s); x.setAttribute('aria-label', { '': '모두 보기', kr: '우리나라 인물', world: '세계 인물' }[k]); x.onclick = () => { only = k; s.querySelectorAll('.on').forEach(e => e.classList.remove('on')); x.classList.add('on'); list(); }; });
    const jump = add('div', '', 'pp-jump', b), box = add('div', '', 'pp-list', b); q.oninput = () => { word = q.value; list(); };
    function list() {
      const w = flat(word), hit = sorted.filter(p => (!only || (only === 'kr') === !!p.kr) && flat(p.name + p.c + p.one + F[p.f][1] + p.things.map(t => t[1]).join('')).includes(w)); box.innerHTML = jump.innerHTML = '';
      const groups = view === 'era' ? E.map((e, i) => [e[2], e[1], e[3], hit.filter(p => era(p) === i), i ? yr(e[0]) + '부터' : '']) : Object.keys(F).map(k => [F[k][0], F[k][1], '', hit.filter(p => p.f === k), '']);
      groups.forEach(([i, n, words, people, from]) => {
        if (!people.length) return; const g = add('section', '', 'pp-group', box), h = add('h3', i + ' ' + n + ' ', '', g); add('small', from || people.length + '명', '', h); if (words) add('p', words, '', g);
        add('button', i + ' ' + n, '', jump).onclick = () => { const P = page('people'); P.scrollTo({ top: P.scrollTop + g.getBoundingClientRect().top - P.getBoundingClientRect().top - 60, behavior: 'smooth' }); };
        const line = add('div', '', 'pp-line', g); people.forEach(p => { const x = add('button', '', 'pp-row', line); face(add('i', '', '', x), p.e, p.wiki, p.name); const d = add('div', '', '', x); add('em', p.b ? yr(p.b) + (p.when && /쯤/.test(p.when) ? '쯤' : '') : p.when.replace(/ ?\(.*/, ''), '', d); add('b', p.name + ' ', '', d); add('span', p.one, '', d); add('u', have.includes(p.name) ? '⭐' : p.kr ? '🇰🇷' : '', '', x); x.onclick = () => { keep = page('people').scrollTop; open(p); }; });
      });
      if (!hit.length) add('p', '찾는 사람이 없어. 다른 이름으로 찾아봐', 'pp-none', box);
    }
    list(); fill(b, L.map(p => p.wiki));
  }

  // ── 자세히 보기 ──
  const talk = window.speechSynthesis; let talking = false; const hush = () => { if (talking) { talking = false; talk.cancel(); } }; on('show', hush); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  const sc = screen('person', '인물', '<div id="person-page" class="page"></div>', id => detail(L[id] || L[0]));
  function detail(p) {
    const b = clear(page('person')); b.scrollTop = 0; sc.querySelector('h2').textContent = p.name; if (!met().includes(p.name)) save('people-met', [...met(), p.name]); emit('person', p.name);
    const hero = add('div', '', 'box pp-hero f-' + p.f, b), ph = face(add('div', '', 'pp-face', hero), p.e, p.wiki, p.name + ' 사진'), w = add('div', '', '', hero); ph.onclick = () => { const i = ph.querySelector('img'); if (i) zoom(i.src, i.alt); };
    add('small', F[p.f].join(' '), '', w); add('h3', p.name, '', w); add('p', p.one, '', w); const tags = add('div', '', 'pp-tags', w); add('span', '📅 ' + dates(p), '', tags); add('span', '📍 ' + p.c, '', tags);
    const cap = add('p', p.cap || '', 'pp-cap', hero), from = a => { const u = source(p.wiki || ''); if (!u) return; const x = add('a', '사진 정보', '', cap); x.href = u; x.target = '_blank'; x.rel = 'noopener'; }; cap.append(' ');
    if (talk) { const t = add('button', '🔊 읽어주기', 'pp-talk', b), done = () => { talking = false; t.textContent = '🔊 읽어주기'; }; t.onclick = () => { if (talking) { hush(); return done(); } const u = new SpeechSynthesisUtterance([p.name + '. ' + p.one + '.', ...p.life.map(x => x[2]), '물건으로 알아보기.', ...p.things.map(x => x[1] + '. ' + x[2]), '정말 신기해!', p.wow].join(' ').replace(/[→"]/g, ' ')); u.lang = 'ko-KR'; u.rate = .95; u.onend = u.onerror = done; talk.cancel(); talking = true; t.textContent = '⏹️ 그만 읽기'; talk.speak(u); }; }

    const life = add('div', '', 'box pp-life', b); add('h3', '👣 걸어온 길', '', life); p.life.forEach(([y, i, words, about]) => { const r = add('div', '', '', life); add('i', i, '', r); const d = add('div', '', '', r), h = add('b', yr(y) + (about ? '쯤' : ''), '', d), age = y - p.b; if (!about && p.b && !p.two && !/쯤/.test(p.when || '') && age > 0 && y <= (p.d || 9999)) add('em', age + '살', '', h); add('p', words, '', d); });
    const th = add('div', '', 'box pp-things', b); add('h3', '📦 물건으로 알아보기', '', th); p.things.forEach(([i, n, words, key]) => { const r = add('div', '', '', th), f = face(add('div', '', 'pic', r), i, key, n), d = add('div', '', '', r); add('b', n, '', d); add('p', words, '', d); f.onclick = () => { const im = f.querySelector('img'); if (im) zoom(im.src, n); }; if (key) f.dataset.src = key; });
    const wow = add('div', '', 'box pp-wow', b); add('h3', '😲 정말 신기해!', '', wow); add('p', p.wow, '', wow); const le = add('div', '', 'box pp-learn', b); add('h3', '🌱 나도 해 볼까?', '', le); add('p', p.learn, '', le);

    // 같은 때에 살던 사람: 함께 살아 있던 해가 긴 순서
    const both = o => Math.min(o.d || 2026, p.d || 2026) - Math.max(o.b, p.b), pals = p.b && !/쯤/.test(p.when || '') ? L.filter(o => o !== p && o.b && !/쯤/.test(o.when || '') && (o.d || o.name === '김연아') && (p.d || p.name === '김연아') && both(o) >= 8).sort((a, c) => !!c.kr === !p.kr ? 1 : -1).reduce((a, o) => a.length < 4 && a.filter(k => !k.kr === !o.kr).length < 2 ? [...a, o] : a, []) : [];
    if (pals.length) { const x = add('div', '', 'box pp-pals', b); add('h3', '🤝 같은 때에 살던 사람', '', x); const g = add('div', '', '', x); pals.forEach(o => { const k = add('button', '', '', g); face(add('i', '', '', k), o.e, o.wiki, o.name); add('span', o.name, '', k); k.onclick = () => open(o); }); }

    const q = add('div', '', 'box pp-q', b), got = cards().includes(p.name); add('h3', got ? '⭐ 모은 카드야! 다시 풀어볼까?' : '🎁 맞히면 인물 카드를 줄게!', '', q); add('p', p.q[0], '', q); const btns = mix(p.q.slice(1)).map(a => { const k = add('button', a, 'answer', q); k.onclick = () => {
      const ok = a === p.q[1]; if (!ok) { k.disabled = true; k.classList.add('bad'); emit('wrong'); say('다시 생각해 봐! 위에 답이 있어'); return; }
      btns.forEach(o => { o.disabled = true; }); k.classList.add('good'); if (!cards().includes(p.name)) { save('people-cards', [...cards(), p.name]); q.querySelector('h3').textContent = '⭐ ' + p.name + ' 카드를 모았어! (' + cards().length + ' / ' + L.length + ')'; earn(2, p.name + ' 카드'); emit('win'); } else emit('ding');
    }; return k; });
    const nav = add('div', '', 'pp-nav', b), at = sorted.indexOf(p); [[sorted[at - 1], '← ', ''], [sorted[at + 1], '', ' →']].forEach(([o, l, r]) => { const k = add('button', o ? l + o.name + r : '', 'big soft', nav); if (o) k.onclick = () => open(o); else k.style.visibility = 'hidden'; });
    const wiki = add('a', '자료: 위키백과', 'pp-src', b), kw = p.wiki || 'ko:' + p.name; wiki.href = 'https://' + kw.slice(0, 2) + '.wikipedia.org/wiki/' + encodeURIComponent(kw.slice(3).replace(/ /g, '_')); wiki.target = '_blank'; wiki.rel = 'noopener';
    const keys = [p.wiki, ...p.things.map(t => t[3]), ...pals.map(o => o.wiki)]; ask(keys).catch(() => {}).then(() => { if (!hero.isConnected) return; paintAll(b); from(); th.querySelectorAll('[data-src]').forEach(f => { const u = source(f.dataset.src); if (u) { const a = add('a', '사진 정보', '', f.nextSibling); a.href = u; a.target = '_blank'; a.rel = 'noopener'; } }); });
  }

  // ── 놀이 ──
  const hide = (p, s) => p.name.split(' ').concat(p.name === '세종대왕' ? ['세종'] : []).filter(x => x.length > 1).reduce((a, n) => a.split(n).join('○○'), s);
  const four = (p, no = () => false) => { const near = mix(L.filter(o => o !== p && !no(o) && o.f === p.f)), far = mix(L.filter(o => o !== p && !no(o) && o.f !== p.f)); return [p, ...[...near.slice(0, 2), ...far].slice(0, 3)]; };
  function quiz() {
    go('quiz'); startQuiz(() => { const faces = mix(L.filter(p => pics[p.wiki] && !p.cap)).slice(0, 3), rest = mix(L.filter(p => !faces.includes(p))).slice(0, 10 - faces.length); return mix([...faces.map(p => ['이 사람은 누구일까?', four(p).map(o => o.name), p.name + ': ' + p.one + '. ' + p.wow, pics[p.wiki][0]]), ...rest.map(p => [p.q[0], p.q.slice(1), p.name + ': ' + p.one + '. ' + p.wow])]); }, '인물 퀴즈', 'people-quiz-best');
  }
  let busy = false;
  async function things() {
    if (busy) return; busy = true; const list = mix(L).slice(0, 10).map(p => [p, pick(p.things)]); say('물건을 꺼내는 중이야...'); await Promise.race([ask(list.map(x => x[1][3])).catch(() => {}), new Promise(ok => setTimeout(ok, 5000))]); busy = false; if (history.state !== 'people') return;
    go('quiz'); let first = list; startQuiz(() => { const l = first || mix(L).slice(0, 10).map(p => [p, pick(p.things)]); first = null; return l.map(([p, t]) => [t[0] + ' "' + hide(p, t[1]) + '" 하면 떠오르는 사람은?', four(p, o => o.things.some(k => t[3] && k[3] === t[3] || k[1] === t[1])).map(o => o.name), p.name + ': ' + t[2], pics[t[3]] ? pics[t[3]][0] : '']); }, '물건 주인 찾기', 'people-things-best');
  }

  // 누구일까? 힌트가 적을수록 별이 많아요
  let round = 0, point = 0, deck = []; const ROUNDS = 5;
  const intro = (id, icon, title, words, start) => { const b = clear(page(id)), x = add('div', '', 'box pp-intro', b); add('div', icon, 'big-icon', x); add('h3', title, '', x); words.forEach(w => add('p', w, '', x)); const best = load('people-' + id, 0); if (best) add('p', '최고 기록 ' + best + '점', 'note', x); add('button', '시작!', 'big', b).onclick = start; };
  const finish = (id, max, start) => { const b = clear(page(id)), x = add('div', '', 'box pp-intro', b), best = load('people-' + id, 0), good = point >= max * .7; add('div', good ? '🏆' : '👏', 'big-icon', x); add('h3', max + '점 중에 ' + point + '점!', '', x); add('p', point > best ? '🎉 새 최고 기록!' : good ? '정말 잘 아는구나!' : '도감을 읽고 다시 해 보자!', '', x); if (point > best) save('people-' + id, point); earn(Math.ceil(point / 2), '인물 놀이'); if (good) emit('win'); add('button', '한 번 더', 'big', b).onclick = start; add('button', '인물 도감으로', 'big soft', b).onclick = () => history.back(); };
  const startGuess = () => { deck = mix(L).slice(0, ROUNDS); round = point = 0; guess(); };
  screen('guess', '🕵️ 누구일까?', '<div id="guess-page" class="page"></div>', () => intro('guess', '🕵️', '힌트를 보고 누구인지 맞혀봐!', ['힌트는 네 개까지 볼 수 있어.', '힌트를 적게 볼수록 점수가 높아! 모두 5명이야.'], startGuess));
  function guess() {
    const p = deck[round], b = clear(page('guess')); let seen = 0, over = false; add('p', (round + 1) + ' / ' + ROUNDS + ' · ' + point + '점', 'jet-score', b); const x = add('div', '', 'box pp-hints', b), more = add('button', '', 'big soft', b), g = add('div', '', 'pp-four', b);
    const H = [['⏳', (p.b ? yr(p.b) + (/쯤/.test(p.when || '') ? '쯤' : '') : yr(p.s) + '쯤') + '에 ' + (p.kr ? '우리나라' : p.c.split('·')[0]) + '에서 태어났어. 분야는 "' + F[p.f][1] + '"!'], ['📦', '떠오르는 물건: ' + p.things.map(t => t[0] + ' ' + hide(p, t[1])).join(', ')], ['👣', hide(p, p.life[Math.min(2, p.life.length - 1)][2])], ['💬', hide(p, p.one)]];
    const show = () => { const [i, w] = H[seen++], r = add('div', '', '', x); add('i', i, '', r); add('p', w, '', r); more.hidden = seen >= 4; more.textContent = '힌트 더 보기 (지금 맞히면 ' + (5 - seen) + '점)'; }; more.onclick = () => { emit('tap'); show(); }; show();
    const names = mix(four(p)).map(o => { const k = add('button', '', '', g); face(add('i', '', '', k), '👤', o.cap ? '' : o.wiki, o.name); add('span', o.name, '', k); k.onclick = () => {
      if (over) return; const ok = o === p; if (!ok) { k.disabled = true; k.classList.add('bad'); emit('wrong'); if (seen < 4) show(); else end(false); return; } k.classList.add('good'); end(true);
    }; return k; }); fill(g, L.map(o => o.wiki));
    function end(ok) { over = true; const s = ok ? 5 - seen : 0; point += s; if (ok) emit('ding'); names.forEach(k => { k.disabled = true; if (k.textContent.includes(p.name)) k.classList.add('good'); }); more.hidden = true; const d = add('div', '', 'box', b); add('h3', (ok ? '딩동댕! +' + s + '점 ' : '정답은 ') + p.name, '', d); add('p', p.wow, '', d); const n = add('button', ++round < ROUNDS ? '다음 사람' : '결과 보기', 'big', b); n.onclick = round < ROUNDS ? guess : () => finish('guess', ROUNDS * 4, startGuess); n.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
  }

  // 시간 줄 서기: 먼저 태어난 사람부터 누르기
  const startLine = () => { round = point = 0; queue(); };
  screen('timeline', '⏳ 시간 줄 서기', '<div id="timeline-page" class="page"></div>', () => intro('timeline', '⏳', '먼저 태어난 사람부터 차례로 눌러!', ['네 사람을 옛날부터 순서대로 세워 줘.', '한 번도 안 틀리면 3점! 모두 5번이야.'], startLine));
  function queue() {
    const four = []; for (const p of mix(L)) if (four.length < 4 && four.every(o => Math.abs(born(o) - born(p)) >= (round < 2 ? 120 : 45))) four.push(p); const order = [...four].sort((a, b) => born(a) - born(b)); let n = 0, miss = 0;
    const b = clear(page('timeline')); add('p', (round + 1) + ' / ' + ROUNDS + ' · ' + point + '점', 'jet-score', b); const tip = add('p', '가장 먼저 태어난 사람은?', 'pp-ask', b), g = add('div', '', 'pp-four', b), l = add('div', '', 'box pp-order', b); add('p', '옛날 ➡️ 지금', '', l);
    four.forEach(p => { const k = add('button', '', '', g); face(add('i', '', '', k), p.e, p.wiki, p.name); add('span', p.name, '', k); k.onclick = () => {
      if (p !== order[n]) { miss++; emit('wrong'); k.classList.remove('shake'); void k.offsetWidth; k.classList.add('shake'); tip.textContent = '더 먼저 태어난 사람이 있어!'; return; }
      n++; k.disabled = true; k.classList.add('good'); emit('ding'); const r = add('div', '', '', l); add('b', (p.b ? yr(p.b) + (/쯤/.test(p.when || '') ? '쯤' : '') : yr(p.s) + '쯤'), '', r); add('span', p.e + ' ' + p.name, '', r); tip.textContent = n < 4 ? '그다음은?' : miss ? '다 세웠어! 👍' : '완벽해! 🎉';
      if (n === 4) { point += Math.max(1, 3 - miss); const x = add('button', ++round < ROUNDS ? '다음 줄' : '결과 보기', 'big', b); x.onclick = round < ROUNDS ? queue : () => finish('timeline', ROUNDS * 3, startLine); x.scrollIntoView({ block: 'end', behavior: 'smooth' }); }
    }; }); fill(g, L.map(o => o.wiki));
  }
})();
