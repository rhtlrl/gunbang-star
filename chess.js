// 체스: 컴퓨터와 대결, 둘이 두기, 말 배우기, 한 수 체크메이트 (규칙은 chess-rules.js)
// ★ 한 수 체크메이트 문제: [판 모양(FEN), 답]. 모두 흰색 차례이고 답은 하나뿐이에요
const MATES = [
  ['8/k7/8/8/1Q6/7K/8/5R2 w - -', 'f1a1'],
  ['5R2/8/8/8/8/6R1/2K5/4k3 w - -', 'g3e3'],
  ['8/8/8/1Q6/8/4PK2/8/4k3 w - -', 'b5e2'],
  ['k7/2Q5/8/1p6/8/1B6/7p/4K3 w - -', 'b3d5'],
  ['2k5/7Q/6p1/1N6/8/5p2/7K/8 w - -', 'h7c7'],
  ['k7/2K5/4p3/8/2R5/1p6/B7/8 w - -', 'c4a4'],
  ['8/6R1/8/3p4/p2N4/2K5/8/3k4 w - -', 'g7g1'],
  ['k7/2K5/BB6/8/8/N5p1/8/8 w - -', 'a6b7'],
  ['2K4k/4r2P/1p4R1/8/5p2/8/7R/8 w - -', 'g6g8'],
  ['2K1Q3/8/7k/5P2/8/4p3/3rp3/8 w - -', 'e8g6'],
  ['6Q1/7p/4pB1k/8/8/K3p3/8/1r6 w - -', 'g8g5'],
  ['8/8/2Nr4/5K1k/5p2/2P1R3/3p4/8 w - -', 'e3h3'],
  ['r1bk1NQ1/pp1pp3/8/8/3p4/5PPK/Pq5P/RN6 w - -', 'f8e6'],
  ['r1bk3r/p1p1pQ1p/3p4/n2N4/8/7q/PRP1PP2/4K1R1 w - -', 'f7e7'],
  ['4kb1r/4pppp/1p4n1/3Q4/8/2N5/RPP1PPP1/2B1KBq1 w - -', 'a2a8'],
  ['N1b4r/pp1pp2p/2n1k3/8/P4Q2/8/1K1P1PPP/1RBq1BR1 w - -', 'a8c7'],
  ['r1b5/ppp3q1/1k2n3/3Q4/2P4r/1P6/P2PPPPb/2R1KB1R w K -', 'd5b5'],
  ['Q2nkbn1/p3pppr/2q5/1B6/8/1b2P1N1/P2P2PP/1R2K2R w K -', 'b5c6'],
  ['r1bkq1Q1/pppp3R/6p1/8/8/3P4/PPK1PnP1/RNB2BN1 w - -', 'c1g5'],
  ['2b1k2r/p1ppbppp/6q1/4Q3/8/B2P1B2/PP2KP1P/R2N3R w k -', 'e5e7'],
  ['3nkbnr/pp1ppppp/8/3N4/8/3QPN2/1P1P1KPP/5B1R w - -', 'd5c7'],
  ['1rb1k3/p2pp2N/1pr4p/4b3/8/3Q1R2/P1PPPPPP/4KB1R w K -', 'f3f8'],
  ['r4b2/ppp1pNpQ/3p4/2q5/1n4k1/1B2P3/PP1PK1PP/R1B4R w - -', 'h7h3'],
  ['r1bqk2b/ppppp3/3r4/8/4nN2/1B6/PPPPP3/R1BQK1R1 w q -', 'g1g8']
];
// ★ 말 배우기: [말, 이름, 설명, 연습판들]. 연습판에서 흰 말(P N B R Q K)이 별(p)을 모두 먹으면 성공
const LESSONS = [
  ['R', '룩', '성처럼 생긴 말이야. 앞, 뒤, 옆으로 쭉쭉 곧게 가. 다른 말을 뛰어넘지는 못해.', ['8/8/8/2p2p2/8/8/8/2R5', 'p6p/8/8/3p4/8/8/3R4/p7']],
  ['B', '비숍', '대각선으로만 쭉 가. 그래서 처음에 선 칸의 색에서 평생 못 벗어나!', ['8/8/5p2/8/3p4/8/5p2/6B1', '8/2p5/8/p3p3/8/8/3p4/2B5']],
  ['Q', '퀸', '가장 센 말이야! 룩처럼 곧게도 가고, 비숍처럼 대각선으로도 가.', ['8/3p4/8/8/6p1/8/3p4/3Q4', 'p6p/8/8/3p4/8/1p6/8/3Q3p']],
  ['K', '킹', '왕이야. 사방으로 딱 한 칸씩만 가. 왕이 잡히면 지니까 꼭 지켜야 해!', ['8/8/8/8/3p4/4p3/5p2/4K3', '8/8/2p1p3/3p4/2p5/3p4/4K3/8']],
  ['N', '나이트', '말(馬)이야. ㄱ자로 뛰어! 두 칸 가고 옆으로 한 칸. 다른 말을 뛰어넘을 수 있는 건 나이트뿐이야.', ['8/8/8/4p3/2p5/5p2/8/6N1', '8/8/3p4/1p3p2/8/2p1p3/8/3N4']],
  ['P', '폰', '앞으로 한 칸씩, 처음에는 두 칸도 가. 그런데 잡을 때는 대각선 앞으로! 끝까지 가면 퀸으로 변신해.', ['8/8/8/8/5p2/4p3/3P4/8', '8/3p4/2p5/8/2p5/1p6/P7/8']]
];

if (FEATURES.chess) (() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App, C = CHESS, NAME = { P: '폰', N: '나이트', B: '비숍', R: '룩', Q: '퀸', K: '킹' };
  const FOES = [0, ['🐣', '병아리', '이제 막 배웠어', 2], ['🍪', '꼬마 건빵', '한 수 앞을 봐', 4], ['🪖', '건빵 군인', '잡는 싸움을 잘해', 7], ['🎖️', '별 장군', '아주 세! 어른도 조심', 12]];
  // 말 그림 (45×45). 글자 말은 휴대폰마다 달라 보여서 직접 그림
  const base = '<path d="M9 40V36Q9 33.500 12 33.500H33Q36 33.500 36 36V40Z"/>', SHAPE = {
    P: '<path d="M15 33.500Q19 29 19.300 22H25.700Q26 29 30 33.500Z"/><path d="M16.500 22.500Q16.500 19.500 19 19.500H26Q28.500 19.500 28.500 22.500Z"/><circle cx="22.500" cy="14" r="6"/>',
    R: '<path d="M14 33.500L16 18H29L31 33.500Z"/><path d="M12 18V8H17V11.500H20V8H25V11.500H28V8H33V18Z"/>',
    N: '<path d="M14 33.500Q13.500 26 21 21.500Q17 22.500 15 25.500Q11.500 27 9.500 23.500Q9.500 20 13 16.500Q14 11 18 9L18.500 5L22.500 8.500Q34 11 33 33.500Z"/><circle cx="17.800" cy="14.500" r="1.500" class="eye"/><path d="M26 12Q30.500 19 29.500 30" class="line"/>',
    B: '<path d="M15 33.500Q19.500 31 19.500 27H25.500Q25.500 31 30 33.500Z"/><path d="M22.500 8.500Q32 16 29.500 24Q28.500 27.500 22.500 27.500Q16.500 27.500 15.500 24Q13 16 22.500 8.500Z"/><circle cx="22.500" cy="6.500" r="2.800"/><path d="M22.500 14V22M19 17.500H26" class="line"/>',
    Q: '<path d="M14 33.500L8 14L15.500 22L17 9.500L22.500 20.500L28 9.500L29.500 22L37 14L31 33.500Z"/><circle cx="7.500" cy="12" r="2.600"/><circle cx="16.500" cy="7.500" r="2.600"/><circle cx="28.500" cy="7.500" r="2.600"/><circle cx="37.500" cy="12" r="2.600"/>',
    K: '<path d="M14 33.500Q6 24 11.500 18.500Q17 14.500 22.500 21Q28 14.500 33.500 18.500Q39 24 31 33.500Z"/><path d="M22.500 21Q17.500 15.500 22.500 11Q27.500 15.500 22.500 21Z"/><path d="M22.500 11V3.500M19 6.500H26" class="line thick"/>'
  };
  const pic = p => `<svg class="pc ${C.white(p) ? 'w' : 'k'}" viewBox="0 0 45 45" aria-hidden="true">${SHAPE[p.toUpperCase()]}${base}</svg>`;
  const label = p => (C.white(p) ? '흰 ' : '검은 ') + NAME[p.toUpperCase()], josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
  const slide = (b, from, to) => { const a = b.children[from], z = b.children[to], s = z.querySelector('.pc'); if (!s || !s.animate) return; const p = a.getBoundingClientRect(), q = z.getBoundingClientRect(), d = b.classList.contains('face') && s.classList.contains('k') ? -1 : 1; s.animate([{ transform: `translate(${(p.x - q.x) * d}px,${(p.y - q.y) * d}px)` }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }); };
  // ── 3D 판 (chess3d.js). 불러오지 못하면 평면 판을 그대로 씀 ──
  let V3 = null, loading = null, redraw = null; const want3 = () => load('chess-3d', true), use3 = () => !!V3 && want3(), after = f => use3() ? V3.after(f) : f(), thump = m => { if (!use3()) Sfx.play(m.took ? 'hit' : 'land'); };
  function load3() {
    if (V3 || loading || !want3()) return; loading = new Promise((ok, no) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = 'three.min.js?v=160'; s.onload = ok; s.onerror = no; document.head.append(s); });
    loading.then(() => { V3 = makeChess3D(load('chess-theme', 'wood')); V3.sound = n => Sfx.play(n); V3.words = (w, big) => shout(w, big ? 'big-word' : ''); if (redraw) redraw(); }).catch(() => { V3 = null; if (window.THREE && window.makeChess3D) save('chess-3d', false); say('3D를 쓸 수 없어서 평면 판으로 보여줄게'); loading = null; if (redraw) redraw(); });
  }
  function shout(w, cls) { const h = document.querySelector('.chess-3d'); if (!h) return; h.querySelectorAll('.chess-word').forEach(x => x.remove()); const e = add('b', w, 'chess-word ' + cls, h); setTimeout(() => e.remove(), cls ? 2600 : 1100); }
  const rest = () => { if (V3) V3.stop(); };
  function stage(parent, s, { flip, mark = {}, star, face, tap, move, over, draw }) {
    const h = add('div', '', 'chess-3d skin-' + load('chess-theme', 'wood'), parent), side = s.w ? 'w' : 'k', check = !star && C.check(s); V3.mount(h); V3.show({ b: s.b, marks: mark, star, flip: !!flip || !!(face && !s.w), tap, move, check: check ? side : '', mate: move && over === 'mate' ? side : '', over: over === 'mate', draw: move && draw });
    const c = add('div', '', 'chess-tools', h), k = (i, n, f) => { const b = add('button', i, '', c); b.setAttribute('aria-label', n); b.title = n; b.onclick = f; }; k('🎥', '처음 시점으로', () => V3.home()); k('🎨', '체스판 꾸미기', skins); k('2D', '평면 판으로', () => { save('chess-3d', false); rest(); if (redraw) redraw(); }); h.three = true; return h;
  }
  function skins() {
    document.querySelectorAll('.chess-skins').forEach(x => x.remove()); const o = add('div', '', 'chess-up chess-skins', $('chess-screen')), x = add('div', '', 'box', o); add('h3', '🎨 체스판 꾸미기', '', x); const r = add('div', '', 'skins', x), draw = () => { r.innerHTML = ''; const mine = load('chess-themes', ['wood']), now = load('chess-theme', 'wood'); Object.entries(CHESS_THEMES).forEach(([id, t]) => { const has = mine.includes(id), b = add('button', '', id === now ? 'on' : '', r); add('i', t[1], '', b); add('b', t[0], '', b); add('small', id === now ? '쓰는 중' : has ? '고르기' : '⭐' + t[2], '', b); const d = add('span', '', '', b); [3, 4, 6, 7].forEach(n => { add('u', '', '', d).style.background = t[n]; }); b.onclick = () => { if (!has) { if (!App.spend(t[2])) return; mine.push(id); save('chess-themes', mine); } save('chess-theme', id); V3.dress(id); const h = document.querySelector('.chess-3d'); if (h) h.className = 'chess-3d skin-' + id; draw(); }; }); }; draw(); add('button', '닫기', 'big', x).onclick = () => o.remove(); o.onclick = e => { if (e.target === o) o.remove(); };
  }
  // 컴퓨터 생각은 뒤에서 따로 (생각하는 동안에도 화면이 안 멈추게)
  let mind = null, asks = new Map(), askNo = 0;
  function brain(what, s, level, keys, done) {
    const here = () => done(what === 'hint' ? C.hint(s, keys) : C.think(s, level, keys)); try { if (mind === null) { mind = new Worker('chess-rules.js?v=' + VERSION); mind.onmessage = e => { const f = asks.get(e.data[0]); asks.delete(e.data[0]); if (f) f[0](e.data[1]); }; mind.onerror = () => { mind = false; const l = [...asks.values()]; asks.clear(); l.forEach(f => f[1]()); }; } } catch { mind = false; }
    if (!mind) return setTimeout(here, 30); const n = ++askNo; asks.set(n, [done, here]); mind.postMessage([n, what, s, level, keys]);
  }
  // 체스판 그리기. mark = { 칸: 'sel go eat last check hint star danger' }
  function board(parent, s, o) {
    if (use3()) { try { return stage(parent, s, o); } catch (e) { console.error(e); V3 = null; save('chess-3d', false); } } const { flip, mark = {}, star, face, tap } = o;
    const b = add('div', '', 'chess-board' + (flip ? ' flip' : '') + (face ? ' face' : ''), parent);
    for (let i = 0; i < 64; i++) {
      const x = i % 8, y = i >> 3, q = add('button', '', ((x + y) % 2 ? 'dark ' : 'light ') + (mark[i] || ''), b), p = s.b[i]; q.setAttribute('aria-label', C.name(i) + (p ? ' ' + (star && p === 'p' ? '별' : label(p)) : ' 빈칸'));
      q.innerHTML = (p ? star && p === 'p' ? '<em>⭐</em>' : pic(p) : '') + (y === (flip ? 0 : 7) ? `<u>${'abcdefgh'[x]}</u>` : '') + (x === (flip ? 7 : 0) ? `<s>${8 - y}</s>` : ''); q.onclick = () => tap(i);
    } return b;
  }
  const put = (m, i, c) => { m[i] = (m[i] ? m[i] + ' ' : '') + c; };

  let turn = 0;  // 화면이 바뀌면 숫자가 커져서, 늦게 온 컴퓨터의 수는 버려짐
  screen('chess', '체스', '<div id="chess-page" class="page"></div>', menu); on('show', n => { if (n !== 'chess') { turn++; leave(); rest(); redraw = null; } });
  tile('♟️', '체스', () => go('chess'), 'play', 6, '대결하고 배우기');

  // ── 첫 화면 ──
  function menu() {
    turn++; leave(); rest(); redraw = null; load3(); document.querySelectorAll('.chess-skins').forEach(x => x.remove()); const b = clear(page('chess')), old = load('chess-game', null), wins = load('chess-wins', {});
    if (old && old.list.length) { add('button', '▶️ 두던 판 이어하기', 'big', b).onclick = () => begin(old); }
    const done = load('chess-learn', {}), know = LESSONS.filter(l => done[l[0]] >= 2).length, study = cls => { add('button', '🎓 말 배우기 (' + know + ' / 6)', cls, b).onclick = learn; }; if (know < 6) study('big');  // 다 배우기 전에는 맨 위에
    const x = add('div', '', 'box chess-foes', b); add('h3', '🤖 컴퓨터와 대결', '', x); let black = load('chess-black', false); const side = add('div', '', 'chess-side', x), draw = () => { side.innerHTML = ''; [[false, '흰 말 (먼저)'], [true, '검은 말 (나중에)']].forEach(([v, n]) => { const k = add('button', '', v === black ? 'on' : '', side); k.innerHTML = pic(v ? 'n' : 'N'); k.append(n); k.onclick = () => { black = v; save('chess-black', v); draw(); }; }); }; draw();
    FOES.forEach((f, lv) => { if (!lv) return; const k = add('button', '', 'foe', x); add('i', f[0], '', k); const t = add('div', '', '', k); add('b', f[1], '', t); add('small', f[2] + (wins[lv] ? ' · ' + wins[lv] + '번 이김' : ''), '', t); add('span', '⭐' + f[3], '', k); k.onclick = () => begin({ mode: lv, black, list: [] }); });
    const room = load('chess-net', null); add('button', '📱📱 휴대폰 두 대로 둘이 두기', 'big', b).onclick = lobby; if (room && room.peer) add('button', '▶️ ' + room.code + '번 방 다시 들어가기', 'big', b).onclick = () => enter(room);
    add('button', '👨‍👦 휴대폰 하나로 둘이 두기', 'big', b).onclick = () => begin({ mode: 0, black: false, list: [] });
    const mate = load('chess-mate', []); if (know >= 6) study('big soft');
    add('button', '🧩 한 수 체크메이트 (' + mate.length + ' / ' + MATES.length + ')', 'big soft', b).onclick = puzzles; add('button', '📜 체스 규칙', 'big soft', b).onclick = rules;
  }
  const back = (b, f, t = '← 체스 메뉴') => { add('button', t, 'big soft', b).onclick = f; };

  // ── 대결 ──
  let g = null;
  function begin(o) {
    g = { net: o.net || null, mode: o.mode, black: o.black, face: load('chess-face', false), list: [], past: [C.read(C.START)], keys: [], sel: -1, hint: null, end: '', busy: false }; g.keys = [C.key(g.past[0])];
    for (const n of o.list) { const m = C.moves(now()).find(m => code(m) === n); if (!m) break; push(m); } look(); if (!g.list.length) talk('hi'); if (g.mode && !g.end && foeTurn()) foe();
  }
  const now = () => g.past[g.past.length - 1], code = m => C.name(m.from) + C.name(m.to) + (m.up || '').toLowerCase(), foeTurn = () => (g.mode > 0 || !!g.net) && now().w === g.black;
  function push(m) { const s = C.play(now(), m); g.past.push(s); g.list.push(m); g.keys.push(C.key(s)); g.sel = -1; g.hint = null; g.end = C.over(s, g.keys); }
  const keep = () => g.net ? keepNet() : save('chess-game', g.end ? null : { mode: g.mode, black: g.black, list: g.list.map(code) });
  function gone(whiteSide) { const l = g.list.filter(m => m.took && C.white(m.took) === whiteSide).map(m => m.took); return l.sort((a, z) => C.WORTH[z.toUpperCase()] - C.WORTH[a.toUpperCase()]); }
  function look(moved) {
    redraw = () => look(); const me = g, hold = g.hold = use3() && !!(moved && g.end || g.hold && V3.busy);
    const b = page('chess'), top = b.scrollTop; clear(b); const s = now(), last = g.list[g.list.length - 1], mark = {}, mine = !g.end && !g.busy && !foeTurn();
    if (last) { put(mark, last.from, 'last'); put(mark, last.to, 'last'); } if (C.check(s)) put(mark, s.b.indexOf(s.w ? 'K' : 'k'), 'check'); if (g.hint) { put(mark, g.hint.from, 'hint'); put(mark, g.hint.to, 'hint'); }
    if (g.sel >= 0) { put(mark, g.sel, 'sel'); const seen = new Set(); C.moves(s).filter(m => m.from === g.sel && !seen.has(m.to) && seen.add(m.to)).forEach(m => put(mark, m.to, m.took ? 'eat' : 'go')); }
    if (load('chess-eye', false) && !g.end && (!g.mode && !g.net || mine)) s.b.forEach((p, i) => { if (p && C.white(p) === s.w && p.toUpperCase() !== 'K' && risky(s, i)) put(mark, i, 'danger'); });
    const head = add('p', '', 'chess-say', b), who = g.mode ? FOES[g.mode] : g.net ? ['📱', '상대'] : null, low = who && g.black;
    head.textContent = hold ? '⚔️ 마지막 한 수!' : g.end ? ending() : g.net && !g.net.here ? '📡 상대를 기다리는 중...' : g.busy || foeTurn() ? who[0] + ' ' + who[1] + (g.net ? ' 차례야' : ' 생각 중...') : (C.check(s) ? '체크! 왕을 지켜! ' : '') + (who ? '네 차례야' : (s.w ? '흰 말' : '검은 말') + ' 차례');
    const row = (w, n) => { const r = add('div', '', 'chess-gone', b); add('small', n, '', r); const t = add('div', '', '', r); t.innerHTML = gone(w).map(pic).join(''); };
    row(!low, who ? who[0] + ' ' + who[1] : '검은 말'); const e = board(b, s, { flip: low, mark, face: !g.mode && !g.net && g.face, tap, move: moved && last, over: g.end, draw: g.end && g.end !== 'mate' }); row(!!low, who ? '🍪 나' : '흰 말');
    if (moved && g.end && hold) V3.after(() => { me.hold = false; if (g === me && history.state === 'chess') look(); });
    if (moved && last && !e.three) { slide(e, last.from, last.to); if (last.rook) slide(e, last.rook[0], last.rook[1]); }
    const bar = add('div', '', 'chess-bar', b), k = (t, f, off, sel) => { const x = add('button', t, sel ? 'on' : '', bar); x.onclick = f; x.disabled = !!off; };
    if (hold) { bar.style.minHeight = '120px'; } else if (g.end) { bar.remove(); const hero = heroOf(); if (hero) { const h = add('p', '', 'chess-hero', b); h.innerHTML = pic(hero[0]); h.append('이 판의 영웅: ' + label(hero[0]) + '! ' + hero[1] + '개를 잡았어'); } if (e.three && g.list.length > 1) { const k = add('button', '🎬 명장면 다시 보기', 'big soft', b); k.onclick = () => { if (!V3.busy) film(e, low); }; } add('button', g.net ? '한 판 더 (색 바꾸기)' : '한 판 더', 'big', b).onclick = () => g.net ? again() : begin({ mode: g.mode, black: g.black, list: [] }); }
    else {
      if (g.net) { const own = last && foeTurn(); k(g.net.ask ? '⏳ 물어보는 중' : '🙏 무르기 부탁', () => { g.net.ask = g.net.rev; tell(); look(); }, !own || g.net.ask || !g.net.here); } else { k('↩️ 무르기', undo, g.busy || g.list.length < (g.mode ? 1 + g.black + 0 : 1)); k('💡 도움', tip, !mine && g.mode); }
      k('👀 위험', () => { save('chess-eye', !load('chess-eye', false)); look(); say(load('chess-eye', false) ? '위험한 내 말이 주황색으로 보여' : '위험 표시를 껐어'); }, false, load('chess-eye', false));
      if (!e.three) k('🧊 3D', () => { save('chess-3d', true); load3(); look(); }); if (!who) k(e.three ? '🔄 돌려 앉기' : '🔄 마주 앉기', () => { g.face = !g.face; save('chess-face', g.face); look(); }, false, g.face);
    }
    if (g.net) { const r = add('div', '', 'chess-face', b); FACES.forEach((f, i) => { add('button', f, '', r).onclick = () => { g.net.face = [(g.net.face[0] || 0) + 1, i]; tell(); pop(f, true); }; }); add('p', g.net.code + '번 방' + (g.net.line ? '' : ' · 인터넷에 연결하는 중...'), 'chess-room', b); }
    back(b, menu); b.scrollTop = top;
  }
  // 상대가 잡을 수 있는데 지켜주는 말이 없거나, 더 값싼 말에게 잡힐 때
  function risky(s, i) { const w = s.w, eat = C.rough({ ...s, w: !w, ep: -1 }, true).filter(m => m.to === i && !C.check(C.play({ ...s, w: !w }, m), !w)); if (!eat.length) return false; if (eat.some(m => C.WORTH[s.b[m.from].toUpperCase()] < C.WORTH[s.b[i].toUpperCase()] && s.b[m.from].toUpperCase() !== 'K')) return true; return !C.hit(s.b, i, w); }
  function ending() { const w = now().w; return g.end === 'mate' ? '체크메이트! ' + (g.mode || g.net ? w === g.black ? '🏆 네가 이겼어!' : '이번엔 졌어. 다시 해보자!' : '🏆 ' + (w ? '검은' : '흰') + ' 말이 이겼어!') : '비겼어! ' + { stale: '움직일 수 있는 말이 없어 (스테일메이트)', bare: '남은 말로는 아무도 못 이겨', fifty: '50번씩 두는 동안 잡은 말이 없어', three: '똑같은 모양이 세 번 나왔어' }[g.end]; }
  function tap(i) {
    if (g.end || g.busy || foeTurn()) return; const s = now(), l = C.moves(s).filter(m => m.from === g.sel && m.to === i);
    if (l.length > 1) return choose(s.w, up => act(l.find(m => m.up.toUpperCase() === up))); if (l.length) return act(l[0]);
    const p = s.b[i]; if (p && C.white(p) === s.w && i !== g.sel) { g.sel = i; if (!C.moves(s).some(m => m.from === i)) say(C.check(s) ? '지금은 왕부터 지켜야 해!' : '이 ' + josa(NAME[p.toUpperCase()], '은', '는') + ' 지금 갈 곳이 없어'); } else g.sel = -1; look();
  }
  function choose(w, done) { const o = add('div', '', 'chess-up', $('chess-screen')), x = add('div', '', 'box', o); add('h3', '🎉 변신! 무엇으로 바꿀까?', '', x); const r = add('div', '', '', x); 'QRBN'.split('').forEach(t => { const k = add('button', '', '', r); k.innerHTML = pic(w ? t : t.toLowerCase()); k.append(NAME[t]); k.onclick = () => { o.remove(); done(t); }; }); o.onclick = e => { if (e.target === o) o.remove(); }; on('show', () => o.remove()); }
  // 가장 많이 잡은 말 찾기
  function heroOf() { const at = {}; let best = null; g.list.forEach((m, i) => { const p = g.past[i].b[m.from], o = at[m.from] || { p, n: 0 }; delete at[m.from]; if (m.up) o.p = m.up; if (m.took) o.n++; if (m.rook) { at[m.rook[1]] = at[m.rook[0]] || { p: p < 'a' ? 'R' : 'r', n: 0 }; delete at[m.rook[0]]; } at[m.to] = o; if (o.n && (!best || o.n > best.n)) best = o; }); return best && best.n > 1 ? [best.p, best.n] : null; }
  function film(h, low) { const n = g.list.length, k = Math.max(0, n - 6), side = s => s.w ? 'w' : 'k'; shout('🎬 다시 보기', ''); V3.replay([{ b: g.past[k].b, marks: {}, flip: low }, ...g.list.slice(k).map((m, i) => { const s = g.past[k + i + 1], end = k + i + 1 === n; return { move: m, b: s.b, marks: {}, flip: low, check: C.check(s) ? side(s) : '', mate: end && g.end === 'mate' ? side(s) : '', over: end && g.end === 'mate' }; })]); }
  // 상대의 말풍선
  const LINES = { hi: [0, ['삐약! 잘 부탁해', '삐약삐약, 살살 해줘!'], ['같이 놀자!', '바삭하게 이겨줄게!'], ['충성! 대결 준비 끝!', '작전 시작!'], ['어디 실력을 볼까?', '각오는 됐나?']], take: [0, ['어? 내가 잡았어!', '삐약! 신난다'], ['냠! 하나 잡았다', '히히, 내 거!'], ['목표 잡았다!', '작전 성공!'], ['빈틈이 보였다.', '이 정도는 기본이지.']], ouch: [0, ['으앙, 내 말!', '삐약... 아프다'], ['앗, 부서졌다!', '으악, 내 친구!'], ['윽, 방심했다!', '보고! 하나 잃었습니다'], ['제법인데?', '흠, 좋은 수다.']], check: [0, ['왕아, 도망가!', '삐이약!!'], ['으악, 들켰다!', '조심조심...'], ['비상! 비상!', '왕을 지켜라!'], ['오호, 날카롭군.', '여기까지 오다니!']] };
  let talkT = 0; function talk(kind) { if (!g || !g.mode || Math.random() < (kind === 'hi' ? 0 : .25)) return; const l = LINES[kind][g.mode], w = l[Math.floor(Math.random() * l.length)]; clearTimeout(talkT); talkT = setTimeout(() => { const h = document.querySelector('.chess-3d, .chess-board'); if (!h || !g) return; document.querySelectorAll('.chess-talk').forEach(x => x.remove()); const e = add('div', FOES[g.mode][0] + ' ' + w, 'chess-talk', $('chess-screen')), q = h.getBoundingClientRect(), p = $('chess-screen').getBoundingClientRect(); e.style.top = q.top - p.top + 6 + 'px'; e.style.left = q.left - p.left + 8 + 'px'; setTimeout(() => e.remove(), 2600); }, kind === 'hi' ? 500 : 120); }
  function act(m) { push(m); thump(m); keep(); if (g.net) { g.net.rev++; g.net.ask = 0; keep(); tell(); } look(true); if (g.end) finish(); if (g.mode && !g.end) { const c = C.check(now()); after(() => { if (c || m.took) talk(c ? 'check' : 'ouch'); }); if (foeTurn()) foe(); } }
  function foe() {
    const id = ++turn; g.busy = true; page('chess').querySelector('.chess-say').textContent = FOES[g.mode][0] + ' ' + FOES[g.mode][1] + ' 생각 중...';
    after(() => setTimeout(() => { if (id !== turn) return; brain('think', now(), g.mode, [...g.keys], m => { if (id !== turn) return; g.busy = false; push(m); thump(m); keep(); look(true); if (g.end) finish(); else if (m.took) after(() => talk('take')); }); }, use3() ? 220 : 450));
  }
  function undo() { if (g.busy) return; const pop = () => { g.past.pop(); g.keys.pop(); g.list.pop(); }; pop(); if (g.mode && foeTurn()) { if (g.list.length) pop(); } g.sel = -1; g.hint = null; keep(); look(); if (g.mode && foeTurn()) foe(); }
  function tip() { if (g.busy) return; const id = ++turn; g.busy = true; page('chess').querySelector('.chess-say').textContent = '💡 좋은 수를 찾는 중...'; brain('hint', now(), 0, [...g.keys], m => { if (id !== turn) return; g.busy = false; g.hint = m; g.sel = -1; look(); const p = josa(NAME[now().b[g.hint.from].toUpperCase()], '을', '를'); page('chess').querySelector('.chess-say').textContent = '💡 ' + p + ' 초록 칸으로!'; }); }
  function finish() {
    const mode = g.mode, party = (n, w) => after(() => { emit('win'); Sfx.play('win'); earn(n, w); }), sad = n => after(() => { Sfx.play('wrong'); if (n) earn(n, '체스'); });
    emit('played', 'chess'); if (g.end !== 'mate') { after(() => { emit('same'); if (mode) earn(1, '체스'); }); return; }
    if (g.net && now().w !== g.black) return sad(1); if (!mode) return party(2, '체스'); if (now().w !== g.black) return sad(0);
    const w = load('chess-wins', {}); w[mode] = (w[mode] || 0) + 1; save('chess-wins', w); party(FOES[mode][3], '체스 승리');
  }

  // ── 휴대폰 두 대로 두기 ──
  // 서로 "지금 판 전체"를 보내고, 숫자 rev가 더 큰 쪽이 맞는 판. 그래서 잠깐 끊겨도 다시 만나면 저절로 맞춰짐
  const FACES = ['👍', '😮', '😂', '😭', '🔥', '❤️']; let room = null, current = null, beat = 0, awake = null;
  const keepNet = () => { if (!g || !g.net) return; const n = g.net; save('chess-net', { code: n.code, host: n.host, me: n.me, peer: n.peer, rev: n.rev, no: n.no, list: g.list.map(code) }); };
  function leave() { clearInterval(beat); if (room) { room.close(); room = null; } current = null; if (g && g.net) g.net = null; if (awake) { awake.release().catch(() => {}); awake = null; } document.querySelectorAll('.chess-ask').forEach(x => x.remove()); }
  const newId = () => Math.random().toString(36).slice(2, 10);
  function lobby() {
    turn++; leave(); const b = clear(page('chess')), x = add('div', '', 'box', b); add('h3', '📱📱 휴대폰 두 대로 두기', '', x); add('p', '두 사람 모두 이 앱을 열고, 한 명만 방을 만들어. 나온 숫자 4개를 다른 사람이 누르면 시작! 인터넷이 필요해.', '', x);
    add('button', '🏠 내가 방 만들기', 'big', b).onclick = () => enter({ code: String(1000 + Math.floor(Math.random() * 9000)), host: true, me: newId(), peer: '', rev: 0, no: 1, list: [] });
    const y = add('div', '', 'box', b); add('h3', '🚪 숫자 넣고 들어가기', '', y); let num = ''; const s = add('div', '', 'chess-code', y), pad = add('div', '', 'chess-pad', y), draw = () => { s.textContent = num.padEnd(4, '·').split('').join(' '); }; draw();
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(k => { const q = add('button', k, '', pad); if (!k) { q.disabled = true; q.style.visibility = 'hidden'; return; } if (k === '⌫') q.setAttribute('aria-label', '지우기'); q.onclick = () => { num = k === '⌫' ? num.slice(0, -1) : (num + k).slice(0, 4); draw(); if (num.length === 4) { const c = num; setTimeout(() => { if (num === c && y.isConnected) enter({ code: c, host: false, me: newId(), peer: '', rev: 0, no: 1, list: [] }); }, 250); } }; }); back(b, menu);
  }
  // 첫 판은 방을 만든 사람이 흰 말(먼저), 그다음부터 번갈아
  const blackAt = (host, no) => host === (no % 2 === 0);
  function enter(o) {
    turn++; leave(); const net = { code: o.code, host: o.host, me: o.me, peer: o.peer, rev: o.rev, no: o.no, here: false, seen: 0, line: 0, ask: 0, nope: 0, face: [0, 0], heard: null }, t0 = Date.now(); let started = false;
    const start = list => { started = true; begin({ mode: 0, black: blackAt(net.host, net.no), list, net }); };
    if (o.peer) start(o.list); else waiting('');
    function waiting(msg) { const b = clear(page('chess')), x = add('div', '', 'box chess-wait', b); add('h3', net.host ? '🏠 방을 만들었어!' : '🚪 ' + net.code + '번 방', '', x); if (net.host) { add('p', '다른 휴대폰에서 이 숫자를 눌러', '', x); add('div', net.code.split('').join(' '), 'chess-code', x); } add('p', msg || (net.line ? net.host ? '⏳ 상대가 들어오기를 기다리는 중...' : '🔎 방을 찾는 중...' : '📡 인터넷에 연결하는 중...'), '', x); back(b, lobby, '← 그만두기'); }
    room = openRoom('gunbang-star/chess1/' + net.code, net.me, m => { if (room && current === net) hear(m); }, n => { if (current !== net) return; const was = net.line; net.line = n; if (n && n !== was) tell(); if (!started) waiting(''); else if (!was !== !n) look(); }); current = net;
    try { navigator.wakeLock?.request('screen').then(w => { if (room && current === net) awake = w; else w.release(); }).catch(() => {}); } catch {}
    beat = setInterval(() => { tell(); if (net.here && Date.now() - net.seen > 13000) { net.here = false; look(); } if (!started && !net.host && net.line && Date.now() - t0 > 12000) waiting('그런 방을 못 찾았어. 숫자가 맞는지, 상대가 방을 열어 두었는지 봐줘'); if (!started && !net.line && Date.now() - t0 > 12000) waiting('연결이 안 돼. 인터넷을 확인해줘'); }, 4000);
    function hear(m) {
      if (typeof m.id !== 'string' || m.id.length > 12 || m.host === net.host || typeof m.host !== 'boolean') return;
      if (net.peer ? m.id !== net.peer : false) { if (net.host && !m.to) room.send({ host: true, to: m.id, full: true }); return; }  // 세 번째 사람은 못 들어옴
      if (m.to && m.to !== net.me) return; if (m.full) { if (!started) { leave(); const b = clear(page('chess')); add('p', '이 방은 이미 두 명이 두고 있어!', 'chess-say', b); back(b, lobby, '← 다른 방'); } return; }
      if (!net.host && !m.to && !net.peer) { net.seen = Date.now(); return; }  // 방 주인이 나를 알아볼 때까지 기다림
      const fresh = !net.peer, back0 = !net.here; net.peer = m.id; net.seen = Date.now(); net.here = true;
      if (!started) { start([]); emit('ding'); say('연결됐어! 시작하자 🎉'); keepNet(); tell(); } const before = net.rev, l = Array.isArray(m.list) && m.list.length < 700 && m.list.every(s => typeof s === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(s)) ? m.list : null;
      if (l && Number.isInteger(m.rev) && Number.isInteger(m.no) && m.rev > net.rev && m.rev < 1e6 && m.no >= net.no && m.no < 1e5) take(m, l); if (m.rev < net.rev || fresh || back0) tell();
      if (Array.isArray(m.face) && Number.isInteger(m.face[0]) && FACES[m.face[1]]) { if (net.heard !== null && m.face[0] > net.heard) { pop(FACES[m.face[1]], false); Sfx.play('ding'); } net.heard = m.face[0]; }
      if (m.ask && m.ask === net.rev && net.nope !== net.rev && !g.end && !foeTurn() && !document.querySelector('.chess-ask')) asked(); if (net.ask && m.nope === net.ask) { net.ask = 0; say('상대가 그냥 두자고 했어'); look(); } if (back0 && net.rev === before) look();
    }
    // 상대가 보낸 판이 규칙에 맞을 때만 받아들임
    function take(m, l) {
      const same = m.no === net.no; if (!same && !g.end && g.list.length) return; const past = [C.read(C.START)], keys = [C.key(past[0])], list = []; let end = ''; for (const n of l) { if (end) return; const s = past[past.length - 1], k = C.moves(s).find(x => code(x) === n); if (!k) return; const z = C.play(s, k); past.push(z); keys.push(C.key(z)); list.push(k); end = C.over(z, keys); }
      const mineList = g.list.map(code), grew = same && l.length === mineList.length + 1 && mineList.every((c, i) => c === l[i]), old = g.end; net.rev = m.rev; net.no = m.no; net.ask = 0; document.querySelectorAll('.chess-ask, .chess-up').forEach(x => x.remove()); Object.assign(g, { past, keys, list, end, black: blackAt(net.host, net.no), sel: -1, hint: null }); keepNet();
      if (grew) thump(list[list.length - 1]); else if (!same) say('새 판 시작! 이번엔 ' + (g.black ? '검은 말' : '흰 말(먼저)') + '이야'); else if (l.length < mineList.length) say('한 수 물렀어'); look(grew); if (end && !old) finish();
    }
  }
  function tell() { if (!room || !current) return; const n = current, on = g && g.net === n; room.send({ host: n.host, to: n.peer || undefined, rev: n.rev, no: n.no, list: on ? g.list.map(code) : [], face: n.face, ask: n.ask, nope: n.nope }); }
  function again() { const n = g.net; n.no++; n.rev++; n.ask = 0; begin({ mode: 0, black: blackAt(n.host, n.no), list: [], net: n }); keep(); tell(); say('이번엔 ' + (g.black ? '검은 말' : '흰 말(먼저)') + '이야'); }
  function asked() {
    const n = g.net, rev = n.rev, o = add('div', '', 'chess-up chess-ask', $('chess-screen')), x = add('div', '', 'box', o); add('h3', '🙏 상대가 한 수 무르고 싶대', '', x); const r = add('div', '', 'two', x);
    add('button', '좋아!', '', r).onclick = () => { o.remove(); if (g.net !== n || n.rev !== rev) return; g.past.pop(); g.keys.pop(); g.list.pop(); g.end = ''; g.sel = -1; n.rev++; keep(); tell(); look(); }; add('button', '그냥 두자', '', r).onclick = () => { o.remove(); n.nope = rev; tell(); };
  }
  function pop(f, mine) { const e = add('div', f, 'chess-pop' + (mine ? ' mine' : ''), $('chess-screen')); setTimeout(() => e.remove(), 1700); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && room) { room.wake(); tell(); } });

  // ── 말 배우기 ──
  function learn() {
    turn++; const b = clear(page('chess')), done = load('chess-learn', {}); add('p', '별을 모두 먹으면 성공! 위에서부터 차례로 배워봐.', 'chess-say', b);
    LESSONS.forEach(l => { const k = add('button', '', 'chess-les', b); k.innerHTML = pic(l[0]); const t = add('div', '', '', k); add('b', l[1], '', t); add('small', l[2].split(/[.!] /)[0].replace(/[.!]?$/, '.'), '', t); add('span', '⭐'.repeat(done[l[0]] || 0) || '시작', '', k); k.onclick = () => lesson(l, Math.min(done[l[0]] || 0, 1)); }); back(b, menu);
  }
  function lesson(l, n) {
    turn++; let s = C.read(l[3][n] + ' w - - 0 1'), sel = s.b.findIndex(C.white), cnt = 0, from = -1, lastM = null; redraw = () => { lastM = null; draw(); }; draw();
    function draw() {
      const b = clear(page('chess')), x = add('div', '', 'box', b), left = s.b.filter(p => p === 'p').length, go = C.rough(s), mark = {}; add('h3', l[1] + ' 연습 ' + (n + 1), '', x); add('p', l[2], '', x); go.forEach(m => { mark[m.to] = m.took ? 'eat' : 'go'; }); mark[sel] = 'sel';
      const say1 = add('p', left ? '남은 별 ' + left + '개 · ' + cnt + '번 움직임' : '🎉 성공! ' + cnt + '번 만에 다 먹었어', 'chess-say', b), e = board(b, s, { mark: left ? mark : {}, star: true, move: lastM, tap: i => { const l2 = left ? go.filter(m => m.to === i) : []; if (!l2.length) return; from = sel; const m = lastM = l2[0]; s = { ...C.play(s, m), w: true, ep: -1 }; sel = m.to; cnt++; if (!use3()) Sfx.play(m.took ? 'ding' : 'land'); draw(); if (!s.b.includes('p')) win(); } });
      if (from >= 0 && !e.three) slide(e, from, sel); if (left && !go.length) say1.textContent = '앗, 더 못 가! 다시 해보자';
      if (!left) { const more = n === 0, i = LESSONS.indexOf(l); add('button', more ? '다음 연습' : i < 5 ? LESSONS[i + 1][1] + ' 배우러 가기' : '이제 대결하러 가자!', 'big', b).onclick = () => more ? lesson(l, 1) : i < 5 ? lesson(LESSONS[i + 1], 0) : menu(); } else add('button', '처음부터 다시', 'big', b).onclick = () => lesson(l, n);
      back(b, learn, '← 말 고르기');
    }
    function win() { const d = load('chess-learn', {}); if ((d[l[0]] || 0) <= n) { d[l[0]] = n + 1; save('chess-learn', d); after(() => earn(1, '말 배우기')); } emit('played', 'chess'); if (n) after(() => emit('win')); }
  }

  // ── 한 수 체크메이트 ──
  function puzzles() {
    turn++; const b = clear(page('chess')), ok = load('chess-mate', []), x = add('div', '', 'box', b); add('h3', '🧩 딱 한 번에 끝내기', '', x); add('p', '흰 말을 한 번만 움직여서 체크메이트를 만들어! 답은 하나뿐이야.', '', x); const r = add('div', '', 'chess-nums', b); MATES.forEach((_, i) => { add('button', ok.includes(i) ? '⭐' : String(i + 1), ok.includes(i) ? 'on' : '', r).onclick = () => puzzle(i); }); back(b, menu);
  }
  function puzzle(n) {
    turn++; const s0 = C.read(MATES[n][0] + ' 0 1'), ans = MATES[n][1]; let sel = -1, s = s0, last = null, msg = n + 1 + '번 · 흰 말로 한 번에 끝내!', won = false, help = 0, lock = false; redraw = () => { if (!lock && !won) draw(); }; draw();
    function draw() {
      const b = clear(page('chess')), mark = {}; if (last) { put(mark, last.from, 'last'); put(mark, last.to, 'last'); } if (C.check(s)) put(mark, s.b.indexOf(s.w ? 'K' : 'k'), 'check'); if (help && !last) { put(mark, C.at(ans), 'hint'); if (help > 1) put(mark, C.at(ans.slice(2)), 'hint'); } if (sel >= 0) { put(mark, sel, 'sel'); C.moves(s).filter(m => m.from === sel).forEach(m => put(mark, m.to, m.took ? 'eat' : 'go')); }
      add('p', msg, 'chess-say', b); const e = board(b, s, { mark, tap, move: last, over: won ? 'mate' : '' }); if (last && !e.three) slide(e, last.from, last.to);
      if (won) { const next = MATES.findIndex((_, i) => i > n && !load('chess-mate', []).includes(i)); if (next >= 0) add('button', '다음 문제', 'big', b).onclick = () => puzzle(next); } else { const k = add('button', help ? '💡 답 보기' : '💡 어느 말일까?', 'big', b); k.disabled = help > 1 || lock; k.onclick = () => { help++; draw(); }; }
      back(b, puzzles, '← 문제 고르기');
    }
    function tap(i) {
      if (won || lock) return; const m = C.moves(s).filter(m => m.from === sel && m.to === i)[0]; if (!m) { sel = s.b[i] && C.white(s.b[i]) && i !== sel ? i : -1; return draw(); }
      s = C.play(s, m); last = m; sel = -1; if (C.over(s) === 'mate') { won = true; msg = '체크메이트! 🎉 왕이 도망갈 곳이 없어'; const ok = load('chess-mate', []); if (!ok.includes(n)) { ok.push(n); save('chess-mate', ok); draw(); after(() => earn(2, '체크메이트')); } else draw(); emit('played', 'chess'); after(() => { emit('win'); Sfx.play('win'); }); return; }
      lock = true; msg = C.check(s) ? '체크! 하지만 왕이 피할 수 있어' : C.moves(s).length ? '아직 왕이 안전해. 다시 해보자' : '왕이 못 움직이는데 체크가 아니야. 그러면 비겨!'; draw(); const id = turn; after(() => { if (id === turn) Sfx.play('wrong'); setTimeout(() => { if (id !== turn) return; s = s0; last = null; lock = false; msg = n + 1 + '번 · 다시 해볼까?'; draw(); }, 1700); });
    }
  }

  // ── 규칙 ──
  App.chess3 = () => V3;
  App.hintNow = () => g && g.hint ? code(g.hint) : '';
  function rules() {
    turn++; const b = clear(page('chess')); [['👑', '어떻게 하면 이겨?', '상대 왕을 공격하면 "체크"야. 왕이 도망갈 곳도, 막을 말도, 공격한 말을 잡을 방법도 없으면 "체크메이트"! 그러면 이겨.'], ['⚖️', '말의 값', '폰 1점, 나이트 3점, 비숍 3점, 룩 5점, 퀸 9점이야. 3점짜리를 주고 5점짜리를 잡으면 잘한 거야!'], ['🏰', '캐슬링', '왕이 옆으로 두 칸 가고 룩이 왕을 뛰어넘어 옆에 서. 둘 다 아직 안 움직였고, 사이가 비어 있고, 왕이 체크도 아니고 지나가는 칸이 위험하지도 않을 때만 돼. 왕을 누르면 갈 수 있을 때 표시가 나와.'], ['✨', '폰의 변신', '폰이 맨 끝 줄에 닿으면 퀸, 룩, 비숍, 나이트 중 하나로 바뀌어. 거의 다 퀸을 골라!'], ['🥷', '앙파상', '상대 폰이 두 칸을 뛰어서 내 폰 바로 옆에 서면, 바로 다음 차례에만 한 칸 간 것처럼 대각선으로 잡을 수 있어.'], ['🤝', '비기는 경우', '체크가 아닌데 움직일 수 있는 말이 하나도 없으면 비겨. 이기고 있을 때 특히 조심해! 같은 모양이 세 번 나와도 비겨.'], ['💡', '잘하는 비법', '처음에는 가운데 폰을 먼저 움직이고, 나이트와 비숍을 꺼내고, 왕을 캐슬링으로 숨겨. 두기 전에 "여기 가면 잡히나?" 하고 한 번 더 봐!']].forEach(([i, t, w]) => { const x = add('div', '', 'box', b); add('h3', i + ' ' + t, '', x); add('p', w, '', x).style.textAlign = 'left'; }); back(b, menu);
  }
  App.retab();
})();
