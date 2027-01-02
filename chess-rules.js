// 체스 규칙과 컴퓨터 상대. 고칠 일은 거의 없어요
// 칸 번호: 0 = a8(왼쪽 위) … 63 = h1(오른쪽 아래). 대문자 = 흰 말, 소문자 = 검은 말, '' = 빈칸
const CHESS = (() => {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const white = p => p !== '' && p < 'a', name = i => 'abcdefgh'[i % 8] + (8 - (i >> 3)), at = s => 'abcdefgh'.indexOf(s[0]) + (8 - s[1]) * 8;
  const LINE = [[0, 1], [0, -1], [1, 0], [-1, 0]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ALL = [...LINE, ...DIAG], HOP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  // 칸마다 갈 수 있는 길을 미리 계산
  const ray = dirs => Array.from({ length: 64 }, (_, i) => dirs.map(([r, c]) => { const l = []; for (let y = (i >> 3) + r, x = i % 8 + c; y >= 0 && y < 8 && x >= 0 && x < 8; y += r, x += c) l.push(y * 8 + x); return l; }).filter(l => l.length));
  const one = dirs => ray(dirs).map(l => l.map(a => a[0])), hop = Array.from({ length: 64 }, (_, i) => HOP.map(([r, c]) => [(i >> 3) + r, i % 8 + c]).filter(([y, x]) => y >= 0 && y < 8 && x >= 0 && x < 8).map(([y, x]) => y * 8 + x));
  const RAYS = { R: ray(LINE), B: ray(DIAG), Q: ray(ALL) }, NEAR = one(ALL);

  function read(fen) {
    const [rows, turn, castle, ep, half] = fen.split(' '), b = [];
    for (const c of rows.replace(/\//g, '')) if (c > '0' && c < '9') for (let k = 0; k < +c; k++) b.push(''); else b.push(c);
    return { b, w: turn === 'w', castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : at(ep), half: +half || 0 };
  }
  const key = s => s.b.map(p => p || '.').join('') + (s.w ? 'w' : 'b') + s.castle + (s.ep >= 0 && moves(s).some(m => m.ep) ? s.ep : '');
  // i칸이 (w가 참이면 흰 말에게) 공격받고 있을까?
  function hit(b, i, w) {
    const P = w ? 'P' : 'p', N = w ? 'N' : 'n', K = w ? 'K' : 'k', Q = w ? 'Q' : 'q', R = w ? 'R' : 'r', B = w ? 'B' : 'b', x = i % 8, d = w ? 8 : -8;
    if (x > 0 && b[i + d - 1] === P || x < 7 && b[i + d + 1] === P) return true;
    for (const j of hop[i]) if (b[j] === N) return true;
    for (const j of NEAR[i]) if (b[j] === K) return true;
    for (const l of RAYS.R[i]) for (const j of l) if (b[j]) { if (b[j] === R || b[j] === Q) return true; break; }
    for (const l of RAYS.B[i]) for (const j of l) if (b[j]) { if (b[j] === B || b[j] === Q) return true; break; }
    return false;
  }
  const check = (s, w = s.w) => { const k = s.b.indexOf(w ? 'K' : 'k'); return k >= 0 && hit(s.b, k, !w); };
  // 왕이 위험해지는 것까지 포함한 모든 움직임. only가 참이면 잡는 것만
  function rough(s, only) {
    const { b, w } = s, out = [], go = (from, to) => { const q = b[to]; if (q ? white(q) !== w : !only) out.push({ from, to, took: q }); };
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || white(p) !== w) continue; const t = p.toUpperCase();
      if (t === 'P') {
        const d = w ? -8 : 8, x = i % 8, last = to => to < 8 || to > 55, put = m => { if (last(m.to)) for (const up of 'QRBN') out.push({ ...m, up: w ? up : up.toLowerCase() }); else out.push(m); };
        if (!b[i + d]) { if (!only || last(i + d)) put({ from: i, to: i + d, took: '' }); if (!only && (i >> 3) === (w ? 6 : 1) && !b[i + 2 * d]) out.push({ from: i, to: i + 2 * d, took: '', two: true }); }
        for (const c of [-1, 1]) { if (x + c < 0 || x + c > 7) continue; const to = i + d + c; if (b[to] && white(b[to]) !== w) put({ from: i, to, took: b[to] }); else if (to === s.ep) out.push({ from: i, to, took: w ? 'p' : 'P', ep: true }); }
      } else if (t === 'N') for (const to of hop[i]) go(i, to);
      else if (t === 'K') {
        for (const to of NEAR[i]) go(i, to);
        if (!only && s.castle && i === (w ? 60 : 4) && !hit(b, i, !w)) {
          if (s.castle.includes(w ? 'K' : 'k') && !b[i + 1] && !b[i + 2] && !hit(b, i + 1, !w)) out.push({ from: i, to: i + 2, took: '', rook: [i + 3, i + 1] });
          if (s.castle.includes(w ? 'Q' : 'q') && !b[i - 1] && !b[i - 2] && !b[i - 3] && !hit(b, i - 1, !w)) out.push({ from: i, to: i - 2, took: '', rook: [i - 4, i - 1] });
        }
      } else for (const l of RAYS[t][i]) for (const to of l) { go(i, to); if (b[to]) break; }
    }
    return out;
  }
  const CORNER = { 0: 'q', 4: 'kq', 7: 'k', 56: 'Q', 60: 'KQ', 63: 'K' };
  function play(s, m) {
    const b = s.b.slice(), p = b[m.from]; b[m.to] = m.up || p; b[m.from] = '';
    if (m.ep) b[m.to + (s.w ? 8 : -8)] = ''; if (m.rook) { b[m.rook[1]] = b[m.rook[0]]; b[m.rook[0]] = ''; }
    let castle = s.castle; if (castle) for (const i of [m.from, m.to]) if (CORNER[i]) for (const c of CORNER[i]) castle = castle.replace(c, '');
    return { b, w: !s.w, castle, ep: m.two ? (m.from + m.to) / 2 : -1, half: m.took || p === 'P' || p === 'p' ? 0 : s.half + 1 };
  }
  const moves = s => rough(s).filter(m => !check(play(s, m), s.w));
  // 두 편 모두 이길 수 없는 말만 남았을까?
  function bare(b) { const l = b.map((p, i) => [p.toUpperCase(), ((i >> 3) + i % 8) % 2]).filter(([p]) => p && p !== 'K'); return l.length === 0 || l.length === 1 && 'NB'.includes(l[0][0]) || l.every(x => x[0] === 'B' && x[1] === l[0][1]); }
  // 끝났으면 까닭, 아니면 ''. seen은 지금까지 나온 모양(key)들
  function over(s, seen = []) {
    if (!moves(s).length) return check(s) ? 'mate' : 'stale'; if (bare(s.b)) return 'bare'; if (s.half >= 100) return 'fifty';
    const k = key(s); return seen.filter(x => x === k).length >= 3 ? 'three' : '';
  }

  // ── 컴퓨터 상대 ──
  const WORTH = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  // 자리 점수: 가운데일수록, 폰은 앞으로 갈수록 좋음 (흰 말 기준)
  const SPOT = {}; for (const t of 'PNBRQK') for (const end of [0, 1]) SPOT[t + end] = Array.from({ length: 64 }, (_, i) => {
    const y = i >> 3, x = i % 8, mid = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5)), up = 7 - y;
    if (t === 'P') return up * up * (end ? 3 : 1) + (x > 1 && x < 6 && up > 2 ? 12 : 0) + (x === 3 || x === 4 ? (up === 1 ? -18 : 8) : 0); if (t === 'N') return mid * 16 - 30; if (t === 'B') return mid * 8 - (y === 7 ? 14 : 0);
    if (t === 'R') return (y === 1 ? 20 : 0) + (x === 3 || x === 4 ? 5 : 0); if (t === 'Q') return mid * 4 - 4; return end ? mid * 14 : (y === 7 ? (x === 6 || x === 2 ? 36 : x === 7 || x === 1 || x === 0 ? 18 : 0) : -22 * up);
  });
  function value(s) {
    let big = 0, v = 0; for (const p of s.b) if (p && !'PpKk'.includes(p)) big++; const end = big <= 6 ? 1 : 0;
    for (let i = 0; i < 64; i++) { const p = s.b[i]; if (!p) continue; if (p < 'a') v += WORTH[p] + SPOT[p + end][i]; else { const t = p.toUpperCase(); v -= WORTH[t] + SPOT[t + end][i ^ 56]; } }
    if (end && Math.abs(v) > 300) { const a = s.b.indexOf('K'), z = s.b.indexOf('k'), far = Math.abs((a >> 3) - (z >> 3)) + Math.abs(a % 8 - z % 8), lose = v > 0 ? z : a, edge = Math.max(Math.abs((lose >> 3) - 3.5), Math.abs(lose % 8 - 3.5)); v += Math.sign(v) * (edge * 14 - far * 5); }  // 이기고 있으면 상대 왕을 구석으로
    return s.w ? v : -v;
  }
  const WIN = 100000; let stop = 0, looked = 0;
  const order = m => (m.took ? 10 * WORTH[m.took.toUpperCase()] + 5000 : 0) + (m.up ? WORTH[m.up.toUpperCase()] * 9 : 0), sorted = (s, l) => l.sort((a, z) => order(z) - order(a) + (z.took && a.took ? (WORTH[s.b[a.from].toUpperCase()] - WORTH[s.b[z.from].toUpperCase()]) / 10 : 0));
  const late = () => { if ((++looked & 255) === 0 && Date.now() > stop) throw 'late'; };
  function calm(s, a, z, more) {  // 서로 잡는 싸움이 끝날 때까지 보기
    late(); const v = value(s); if (v >= z || !more) return v; if (v > a) a = v;
    for (const m of sorted(s, rough(s, true))) { const n = play(s, m); if (check(n, s.w)) continue; const r = -calm(n, -z, -a, more - 1); if (r >= z) return r; if (r > a) a = r; } return a;
  }
  function search(s, deep, a, z, ply) {
    late(); if (s.half >= 100 || bare(s.b)) return 0; const danger = check(s); if (deep <= 0 && !danger) return calm(s, a, z, 6); if (deep <= -3) return value(s);
    let any = false; for (const m of sorted(s, rough(s))) { const n = play(s, m); if (check(n, s.w)) continue; any = true; const r = -search(n, deep - 1, -z, -a, ply + 1); if (r >= z) return r; if (r > a) a = r; }
    return any ? a : danger ? ply - WIN : 0;
  }
  // 모든 수에 점수를 매기기
  function rate(s, deep, time, seen = []) {
    let list = sorted(s, moves(s)).map(m => ({ m, v: 0 })); stop = Date.now() + time; looked = 0;
    for (let d = 1; d <= deep; d++) { const next = []; let best = -Infinity; try { for (const { m } of list) { const n = play(s, m), again = seen.includes(key(n)) ? 1 : 0, v = -search(n, d - 1, -Infinity, best === -Infinity ? Infinity : -(best - 120), 1) - again * 40; if (v > best) best = v; next.push({ m, v }); } } catch (e) { if (e !== 'late') throw e; if (d > 1) break; next.push(...list.slice(next.length)); }
      list = next.sort((a, b) => b.v - a.v); if (list[0].v > WIN - 100) break; if (Date.now() > stop) break; }
    return list;
  }
  const rnd = l => l[Math.floor(Math.random() * l.length)];
  // 1 병아리: 거의 아무렇게나, 2 건빵: 한 수 앞, 3 군인: 두 수 앞, 4 장군: 시간껏
  function think(s, level, seen) {
    const all = moves(s); if (all.length === 1) return all[0]; if (level === 1 && Math.random() < .65) return rnd(all);
    const list = rate(s, [0, 1, 2, 2, 6][level], [0, 300, 500, 700, 1100][level], seen), wide = [0, 120, 70, 12, 6][level]; if (level === 2 && Math.random() < .15) return rnd(list.slice(0, 8)).m;
    if (list[0].v > WIN - 100) return list[0].m; return rnd(list.filter(x => x.v >= list[0].v - wide)).m;
  }
  const hint = (s, seen) => rate(s, 4, 800, seen)[0].m;
  return { START, read, play, moves, rough, check, hit, over, key, think, hint, white, name, at, WORTH, NEAR };
})();
if (typeof module !== 'undefined') module.exports = CHESS;
// 화면 뒤에서 따로 생각할 때 (chess.js의 brain)
if (typeof document === 'undefined' && typeof postMessage === 'function') onmessage = e => { const [n, what, s, level, keys] = e.data; postMessage([n, what === 'hint' ? CHESS.hint(s, keys) : CHESS.think(s, level, keys)]); };
