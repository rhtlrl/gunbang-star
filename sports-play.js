// 스포츠 게임 6가지. 화면은 너비 400으로 보고 그려요 (sports.js가 불러서 씀)
// ★ 마음대로 바꿔볼 수 있는 숫자: [새싹, 선수, 국가대표]
const SPORT_SET = {
  soccer: { time: 90, foe: [80, 104, 121], keeper: [86, 130, 166], shoot: [.8, 1.6, 2.6], steal: [.8, 2, 3.2] },
  baseball: { innings: 3, pitch: [1.25, 1.02, .84], window: [1.3, 1.05, .9], hit: [.62, .9, 1.06] },
  basketball: { shots: 8, miss: [.13, .08, .046], jump: [.45, .7, .95] },
  volleyball: { goal: 5, speed: [98, 138, 175], miss: [.27, .14, .07], spike: [.3, .6, .85] },
  pingpong: { goal: 7, speed: [.62, .98, 1.3], ball: [1.15, .96, .75], miss: [.2, .09, .035] },
  archery: { spread: [34, 24, 18], wobble: [6, 8, 10] }
};
const PLAY = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = l => l[Math.floor(Math.random() * l.length)], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .866 * 1.73, INK = '#22305c';
  const round = (c, x, y, w, h, r, fill, line, wide = 2) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = wide; c.stroke(); } };
  const dot = (c, x, y, r, fill, line, wide = 2) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = wide; c.stroke(); } };
  const text = (c, s, x, y, size, color = '#fff', line = INK) => { c.font = '400 ' + size + 'px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (line) { c.lineWidth = size / 6; c.strokeStyle = line; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = color; c.fillText(s, x, y); };
  // 유니폼 입은 건빵. o = { run, face(보는 쪽), arm(팔 올리기), num, s(크기), back }
  function man(c, x, y, kit, o = {}) {
    const s = o.s || 1, w = Math.sin((o.run || 0) * 14) * (o.run ? 4 : 0); c.save(); c.translate(x, y); c.scale(s * (o.face < 0 ? -1 : 1), s);
    if (!o.air) { c.fillStyle = '#0003'; c.beginPath(); c.ellipse(0, 1, 13, 4, 0, 0, 7); c.fill(); }
    round(c, -7, -8 + Math.max(0, w), 5, 8 - Math.max(0, w), 2, '#f3c98f', INK, 1.3); round(c, 2, -8 + Math.max(0, -w), 5, 8 - Math.max(0, -w), 2, '#f3c98f', INK, 1.3);
    const up = o.arm || 0; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6.5; c.beginPath(); c.moveTo(8, -18); c.lineTo(14, -14 - up * 20); c.moveTo(-8, -18); c.lineTo(-14, -14 - up * 20); c.stroke(); c.strokeStyle = '#f3c98f'; c.lineWidth = 4; c.stroke();
    round(c, -10, -23, 20, 16, 5, kit[0], INK, 1.6); c.fillStyle = kit[1]; c.fillRect(-2.5, -22, 5, 14);
    round(c, -12, -45, 24, 23, 6, '#e3b06c', INK, 1.6); c.fillStyle = '#b9813f'; [[-7, -40], [7, -40], [-7, -27], [7, -27]].forEach(p => { c.fillRect(p[0] - 1, p[1] - 1, 2, 2); });
    if (!o.back) { dot(c, -3, -34, 1.7, INK); dot(c, 6, -34, 1.7, INK); c.beginPath(); c.arc(1.5, -31.500, 3, .2, 2.9); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); }
    c.fillStyle = kit[0]; c.fillRect(-12, -42, 24, 3); c.restore();
  }
  function ballArt(c, kind, x, y, r, spin = 0) {
    c.save(); c.translate(x, y); c.rotate(spin); if (kind === 'soccer') { dot(c, 0, 0, r, '#fff', INK, 1.6); c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(Math.cos(i * 1.257) * r * .42, Math.sin(i * 1.257) * r * .42); c.fill(); for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.257) * r * .86, Math.sin(i * 1.257) * r * .86, r * .2, INK); }
    else if (kind === 'basketball') { dot(c, 0, 0, r, '#f08a34', '#5b2c0c', 1.8); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.moveTo(-r * .7, -r * .7); c.quadraticCurveTo(0, 0, -r * .7, r * .7); c.moveTo(r * .7, -r * .7); c.quadraticCurveTo(0, 0, r * .7, r * .7); c.stroke(); }
    else if (kind === 'volleyball') { dot(c, 0, 0, r, '#fff', INK, 1.8); c.beginPath(); c.arc(0, 0, r - 1, -.5, 1); c.lineTo(0, 0); c.fillStyle = '#ffd35c'; c.fill(); c.beginPath(); c.arc(0, 0, r - 1, 1.6, 3.1); c.lineTo(0, 0); c.fillStyle = '#5b9be6'; c.fill(); }
    else { dot(c, 0, 0, r, '#fff', INK, Math.min(1.6, r / 4)); if (r > 5) { c.strokeStyle = '#d8302f'; c.lineWidth = r / 8; c.beginPath(); c.arc(-r * 1.1, 0, r * .8, -.8, .8); c.moveTo(r * .55, -r * .57); c.arc(r * 1.1, 0, r * .8, 3.94, 2.34, true); c.stroke(); } } c.restore();
  }
  // g = { W, H, lv(0~2), my:[색,색], foe:[색,색], score(내,상대), info(글), flash(글,색), sound(이름), end(), btn([[글자,아이디]...]), hint(글) }

  // ── 축구 ──
  function soccer(g) {
    const S = SPORT_SET.soccer, L = 16, T = 34, GW = 118; let B, men, me, own, lock, stick = null, time = S.time, pause = .8, golden = false, a = 0, b = 0, t = 0, hold = 0, next = null, power = 0, hot = 0, scorer = null, lastKick = null;
    const R = () => g.W - L, D = () => g.H - T, mid = () => g.W / 2, spots = [[.5, .97], [.5, .66], [.22, .78], [.78, .78]];
    const home = (m, push) => { const [px, py] = spots[m.i], y = m.mine ? py : 1 - py; return { x: L + px * (R() - L), y: clamp(T + (y + push) * (D() - T), T + 26, D() - 26) }; };
    function kick(mineFirst) {
      men = []; for (const mine of [true, false]) for (let i = 0; i < 4; i++) { const m = { mine, i, keeper: !i, x: 0, y: 0, vx: 0, vy: 0, run: 0, fx: 0, fy: mine ? -1 : 1, cool: 0 }; Object.assign(m, home(m, 0)); men.push(m); } B = { x: mid(), y: g.H / 2, vx: 0, vy: 0, spin: 0 }; const first = men.find(m => m.mine === mineFirst && m.i === 1); first.y = g.H / 2 + (mineFirst ? 18 : -18); first.x = mid(); own = first; lock = 0; me = men.find(m => m.mine && m.i === 1); pause = .9; hold = 0;
    }
    kick(true); g.btn([['패스', 'a'], ['슛!', 'b']]); g.info('90초 경기');
    const goalY = mine => mine ? T : D(), mates = m => men.filter(o => o.mine === m.mine && o !== m), foes = m => men.filter(o => o.mine !== m.mine), near = (p, l) => l.reduce((z, o) => !z || far(p, o) < far(p, z) ? o : z, null);
    function hit(m, x, y, v) { const d = Math.hypot(x - B.x, y - B.y) || 1; B.vx = (x - B.x) / d * v; B.vy = (y - B.y) / d * v; own = null; lock = .22; m.cool = .45; lastKick = m; m.kick = .3; hot = 0; g.sound('kick'); }
    function pass(m) {
      if (m.mine) power = Math.min(1, power + .05); const up = m.mine ? -1 : 1, l = mates(m).filter(o => !o.keeper); if (!l.length) return; const sc = o => { const d = far(m, o), dx = (o.x - m.x) / d, dy = (o.y - m.y) / d, block = Math.min(...foes(m).map(f => { const k = clamp(((f.x - m.x) * dx + (f.y - m.y) * dy), 0, d); return Math.hypot(m.x + dx * k - f.x, m.y + dy * k - f.y); })); return (dx * m.fx + dy * m.fy) * (m.mine && stick ? 70 : 25) + Math.min(block, 40) * 1.3 + dy * up * 22 - Math.abs(d - 130) * .15; };
      const o = l.reduce((z, x) => !z || sc(x) > sc(z) ? x : z, null), d = far(m, o); hit(m, o.x + o.vx * .3, o.y + o.vy * .3 + up * 8, 170 + d * 1.15); if (m.mine) { me = o; hold = .5; } next = o;
    }
    function shoot(m) { const best = m.mine && power >= 1, y = goalY(m.mine), d = Math.abs(m.y - y), aim = m.mine ? (stick && Math.abs(stick.dx) > .25 ? Math.sign(stick.dx) * .8 : m.x < mid() ? .55 : -.55) : pick([-.8, .8, -.5, .5]); hit(m, mid() + aim * GW / 2 + gauss() * (6 + d * .09), y, best ? 640 : 400 + rnd(0, 50)); next = null; B.shot = true; if (best) { power = 0; hot = 1; g.flash('불꽃 슛! 🔥', '#ffb13c'); g.sound('boom'); } }
    function push(id) {
      if (pause > 0) return; if (own === me) { if (id === 'a') pass(me); else shoot(me); return; }
      if (id === 'a') { const l = men.filter(m => m.mine && !m.keeper && m !== me); me = near(B, l); hold = 1; } else if (me.cool <= 0) { me.cool = .55; me.dash = .2; if (own && !own.mine && !own.keeper && far(me, B) < 38 && Math.random() < .72) { own.cool = .8; own = me; lock = .35; power = Math.min(1, power + .15); g.sound('kick'); } me.slide = .45; }
    }
    function walk(m, x, y, v, dt) { const d = Math.hypot(x - m.x, y - m.y); if (d < 3) { m.vx = m.vy = 0; return; } const k = Math.min(v, d / dt); m.vx = (x - m.x) / d * k; m.vy = (y - m.y) / d * k; if (own !== m || !m.mine) { m.fx = m.vx / (k || 1); m.fy = m.vy / (k || 1); } m.x += m.vx * dt; m.y += m.vy * dt; if (k > 12) m.run += dt; }
    function goal(mine) { scorer = lastKick && lastKick.mine === mine ? lastKick : men.find(m => m.mine === mine && m.i === 1); hot = 0; g.fx('goal', mine); if (mine) a++; else b++; g.score(a, b); g.flash(mine ? '골!!! ⚽' : '골을 먹었어', mine ? '#ffd35c' : '#ff9d9d'); g.sound(mine ? 'win' : 'wrong'); if (golden) { time = -1; pause = g.rich ? 5 : 1.8; return; } const after = !mine; pause = g.rich ? 5 : 1.8; wait = () => kick(after); }
    let wait = null;
    g.peek = { get B() { return B; }, get men() { return men; }, get me() { return me; }, get own() { return own; }, get stick() { return stick; }, get pause() { return pause; }, get time() { return time; }, get golden() { return golden; }, get power() { return power; }, get hot() { return hot; }, get scorer() { return scorer; }, get wait() { return wait; }, get mid() { return mid; }, get L() { return L; }, get T() { return T; }, get GW() { return GW; } };
    return {
      down(x, y) { if (wait && pause > .1 && pause < 4) { pause = .05; return; } stick = { x, y, dx: 0, dy: 0 }; }, move(x, y) { if (!stick) return; let dx = x - stick.x, dy = y - stick.y; const d = Math.hypot(dx, dy), k = Math.max(d, 42); stick.dx = dx / k; stick.dy = dy / k; if (d > 60) { stick.x = x - dx / d * 60; stick.y = y - dy / d * 60; } }, up() { stick = null; }, push,
      key(k, on) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (d) stick = on ? { x: 90, y: g.H - 110, dx: d[0], dy: d[1] } : null; else if (on && k === ' ') push('b'); else if (on && k === 'z') push('a'); },
      step(dt) {
        t += dt; if (pause > 0) { pause -= dt; if (pause <= 0) { if (time < 0) return g.end(a, b); if (wait) { wait(); wait = null; } } if (wait || time < 0) { B.x = clamp(B.x + B.vx * dt * .2, L, R()); return; } return; }
        time -= dt; power = Math.min(1, power + dt * .012); g.power(power); men.forEach(m => { m.kick = Math.max(0, (m.kick || 0) - dt); m.slide = Math.max(0, (m.slide || 0) - dt); }); g.info(golden ? '골든골! ' + Math.max(0, Math.ceil(time)) + '초' : Math.max(0, Math.ceil(time)) + '초'); if (time <= 0) { if (a === b && !golden) { golden = true; time = 30; g.flash('골든골! 먼저 넣으면 승리', '#ffd35c'); kick(Math.random() < .5); return; } g.sound('whistle'); g.flash('경기 끝!', '#fff'); time = -1; pause = 1.3; return; }
        lock -= dt; hold -= dt; men.forEach(m => { m.cool -= dt; if (m.dash) m.dash = Math.max(0, m.dash - dt); });
        if (own && own.mine && !own.keeper && own !== me) me = own; else if ((!own || !own.mine) && hold <= 0) { const n = near(B, men.filter(m => m.mine && !m.keeper)); if (n !== me && far(n, B) < far(me, B) - 26) { me = n; hold = .35; } }
        g.names(own === me ? ['패스', '슛!'] : ['바꾸기', '태클']);
        const mineBall = own ? own.mine : next ? next.mine : null, press = (clamp(B.y, T, D()) - T) / (D() - T) - .5;
        for (const m of men) {
          const base = m.mine ? 106 : S.foe[g.lv];
          if (m.keeper) { const gy = m.mine ? D() - 14 : T + 14; if (own === m) { m.wait -= dt; if (m.wait <= 0) { const o = mates(m).reduce((z, x) => !z || Math.min(...foes(m).map(f => far(f, x))) > Math.min(...foes(m).map(f => far(f, z))) ? x : z, null); hit(m, o.x, o.y, 250 + far(m, o) * .5); next = o; } continue; } let tx = clamp(B.x, mid() - GW / 2 + 8, mid() + GW / 2 - 8); if (B.vy * (m.mine ? 1 : -1) > 120 && !own) { const k = (gy - B.y) / B.vy; if (k > 0) tx = clamp(B.x + B.vx * k, mid() - GW / 2, mid() + GW / 2); } const v = m.mine ? 118 : S.keeper[g.lv]; walk(m, tx, gy, v, dt); m.fx = 0; m.fy = m.mine ? -1 : 1; continue; }
          if (m === me) { if (stick && Math.hypot(stick.dx, stick.dy) > .15) { const v = (own === m ? 112 : 124) * (m.dash ? 2 : 1); m.vx = stick.dx * v; m.vy = stick.dy * v; m.x += m.vx * dt; m.y += m.vy * dt; const d = Math.hypot(stick.dx, stick.dy); m.fx = stick.dx / d; m.fy = stick.dy / d; m.run += dt; } else if (next === m && !own) walk(m, B.x, B.y, base, dt); else m.vx = m.vy = 0; }
          else if (own === m) {
            const gy = goalY(m.mine), d = Math.hypot(mid() - m.x, gy - m.y), f = near(m, foes(m).filter(o => !o.keeper)), fd = far(m, f); let dx = (mid() - m.x) / d, dy = (gy - m.y) / d; if (fd < 62) { const k = (62 - fd) / 62 * 1.3; dx += (m.x - f.x) / fd * k; dy += (m.y - f.y) / fd * k * .5; } walk(m, m.x + dx * 50, m.y + dy * 50, base * .92, dt);
            if (d < 190 && Math.random() < dt * S.shoot[g.lv] * (d < 120 ? 2.4 : 1)) shoot(m); else if (fd < 40 && Math.random() < dt * (1 + g.lv)) pass(m);
          } else {
            const chasers = men.filter(o => o.mine === m.mine && !o.keeper && o !== me), first = near(B, chasers), loose = !own; let p;
            if (next === m && !own) p = { x: B.x + B.vx * .15, y: B.y + B.vy * .15 }; else if (m === first && mineBall !== m.mine && !(m.mine && far(me, B) < 40)) p = { x: B.x, y: B.y }; else if (loose && m === first && !m.mine) p = { x: B.x, y: B.y };
            else { const h = home(m, mineBall === m.mine ? (m.mine ? -.3 : .3) + press * .35 : press * .55); p = mineBall === m.mine ? h : { x: h.x * .55 + B.x * .45, y: h.y }; } walk(m, p.x, p.y, base * (m.mine ? .9 : 1), dt);
          }
          m.x = clamp(m.x, L + 10, R() - 10); m.y = clamp(m.y, T + 10, D() - 4);
        }
        for (let i = 0; i < men.length; i++) for (let j = i + 1; j < men.length; j++) { const p = men[i], q = men[j], d = far(p, q); if (d < 21 && d > 0) { const k = (21 - d) / 2 / d; p.x -= (q.x - p.x) * k; p.y -= (q.y - p.y) * k; q.x += (q.x - p.x) * k; q.y += (q.y - p.y) * k; } }
        if (own) { const r = own.keeper ? 12 : 15; B.x += (own.x + own.fx * r - B.x) * Math.min(1, dt * 16); B.y += (own.y + own.fy * r * .8 - B.y) * Math.min(1, dt * 16); B.vx = own.vx; B.vy = own.vy; B.spin += Math.hypot(own.vx, own.vy) * dt * .08;
          if (!own.keeper && lock <= 0) for (const f of foes(own)) if (!f.keeper && f.cool <= 0 && far(f, B) < 17 && Math.random() < dt * (own.mine ? S.steal[g.lv] : f === me ? 2.4 : 1)) { own.cool = .7; own = f; lock = .4; next = null; break; } }
        else {
          B.x += B.vx * dt; B.y += B.vy * dt; B.spin += Math.hypot(B.vx, B.vy) * dt * .06; const k = Math.pow(.42, dt); B.vx *= k; B.vy *= k; const inGoal = Math.abs(B.x - mid()) < GW / 2;
          if (B.x < L + 7) { B.x = L + 7; B.vx = Math.abs(B.vx) * .7; } if (B.x > R() - 7) { B.x = R() - 7; B.vx = -Math.abs(B.vx) * .7; }
          if (B.y < T - 2 && inGoal) return goal(true); if (B.y > D() + 2 && inGoal) return goal(false); if (!inGoal) { if (B.y < T + 7) { B.y = T + 7; B.vy = Math.abs(B.vy) * .7; } if (B.y > D() - 7) { B.y = D() - 7; B.vy = -Math.abs(B.vy) * .7; } }
          const v = Math.hypot(B.vx, B.vy); for (const m of men) { const d = far(m, B); if (m.cool > 0) continue; if (m.keeper ? d < 19 : d < 17 && (lock <= 0 || next === m)) { if (m.keeper && v > 300 && Math.random() < (hot ? .97 : m.mine ? .25 : [.5, .3, .14][g.lv]) * (d / 19)) { m.cool = .4; continue; } if (!m.keeper && hot) continue; if (!m.keeper && v > 330) { B.vx *= .5; B.vy *= -.4; m.cool = .3; continue; } own = m; next = null; lock = .3; hot = 0; B.shot = false; if (m.keeper) { m.wait = .7; if (v > 250) { m.save = .6; g.sound('hit'); g.flash(m.mine ? '막았다! 🧤' : '골키퍼가 막았어', '#fff'); } } if (m.mine && !m.keeper) me = m; break; } }
        }
      },
      draw(c) {
        c.fillStyle = '#3f9e52'; c.fillRect(0, 0, g.W, g.H); const n = 9, h = (D() - T) / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#57b866' : '#4dad5d'; c.fillRect(L, T + i * h, R() - L, h + 1); }
        c.strokeStyle = '#ffffffcc'; c.lineWidth = 2.5; c.strokeRect(L, T, R() - L, D() - T); c.beginPath(); c.moveTo(L, g.H / 2); c.lineTo(R(), g.H / 2); c.stroke(); dot(c, mid(), g.H / 2, 42, null, '#ffffffcc', 2.5); for (const y of [T, D() - 62]) c.strokeRect(mid() - 92, y, 184, 62);
        for (const [y, d] of [[T, -1], [D(), 1]]) { c.fillStyle = '#ffffff44'; c.fillRect(mid() - GW / 2, d < 0 ? y - 22 : y, GW, 22); c.strokeStyle = '#ffffff77'; c.lineWidth = 1; for (let i = 0; i <= GW; i += 9) { c.beginPath(); c.moveTo(mid() - GW / 2 + i, y); c.lineTo(mid() - GW / 2 + i, y + d * 22); c.stroke(); } c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(mid() - GW / 2, y); c.lineTo(mid() - GW / 2, y + d * 22); c.lineTo(mid() + GW / 2, y + d * 22); c.lineTo(mid() + GW / 2, y); c.stroke(); }
        [...men, B].sort((p, q) => p.y - q.y).forEach(m => { if (m === B) { c.fillStyle = '#0003'; c.beginPath(); c.ellipse(B.x, B.y + 6, 7, 3, 0, 0, 7); c.fill(); ballArt(c, 'soccer', B.x, B.y, 7.500, B.spin); return; } if (m === me) { dot(c, m.x, m.y + 2, 17, '#ffe04a55', '#ffe04a', 2.5); } man(c, m.x, m.y + 8, m.keeper ? (m.mine ? ['#ffb13c', '#fff'] : ['#3ac0b0', '#fff']) : m.mine ? g.my : g.foe, { run: Math.hypot(m.vx, m.vy) > 12 ? m.run : 0, face: m.fx < -.1 ? -1 : 1, back: m.fy < -.3, s: .82 }); });
        if (me && !stick) { c.fillStyle = '#ffe04a'; c.beginPath(); c.moveTo(me.x - 6, me.y - 42); c.lineTo(me.x + 6, me.y - 42); c.lineTo(me.x, me.y - 34); c.fill(); } if (stick) { dot(c, stick.x, stick.y, 42, '#ffffff22', '#ffffff88'); dot(c, stick.x + stick.dx * 42, stick.y + stick.dy * 42, 19, '#ffffffaa'); }
      }
    };
  }

  // ── 야구 ──
  function baseball(g) {
    const S = SPORT_SET.baseball, KIND = { 직구: [1, 0, 0], 커브: [1.28, -16, 26], 체인지업: [1.45, 0, 12] }; let inn = 1, batting = true, out = 0, st = 0, ba = 0, base = [0, 0, 0], a = 0, b = 0, half = 0, mode = 'wait', t = 0, P = null, swing = null, fly = null, kind = '직구', aim = null, ring = 0, lastKind = '', over = false;
    const zone = () => ({ x: g.W / 2 - 46, y: g.H * .60, w: 92, h: 112 }), mound = () => ({ x: g.W / 2, y: g.H * .30 });
    const tell = () => g.info(inn + '회 ' + (batting ? '공격' : '수비') + ' · S' + st + ' B' + ba + ' · ' + out + '아웃');
    function ready() { mode = 'wait'; t = 0; P = swing = aim = null; tell(); if (batting) { g.btn([['스윙!', 'b']]); g.hint('네모 안에 들어오는 공만 쳐! 공이 네모에 닿을 때 스윙!'); } else { g.btn([['직구', '직구'], ['커브', '커브'], ['체인지업', '체인지업']], kind); g.hint('공 종류를 고르고, 던질 곳을 눌러. 구석일수록 좋아!'); } }
    function pitchAt(x, y, k, miss = 0) { const K = KIND[k], n = (batting ? S.pitch[g.lv] : .95) * K[0]; P = { x: x + gauss() * miss, y: y + gauss() * miss, k, time: n, bx: K[1], by: K[2], t: 0 }; mode = 'pitch'; g.sound('throw'); g.fx('pitch'); }
    const inside = p => { const z = zone(); return p.x > z.x - 5 && p.x < z.x + z.w + 5 && p.y > z.y - 5 && p.y < z.y + z.h + 5; };
    function foePitch() { const z = zone(), ball = Math.random() < .34; let x = rnd(z.x + 8, z.x + z.w - 8), y = rnd(z.y + 8, z.y + z.h - 8); if (ball) { if (Math.random() < .6) x = Math.random() < .5 ? z.x - rnd(20, 40) : z.x + z.w + rnd(20, 40); else y = z.y + z.h + rnd(18, 34); } pitchAt(x, y, pick(g.lv ? ['직구', '직구', '커브', '체인지업'] : ['직구', '직구', '체인지업'])); }
    function run(n) { g.fx('run', n); let r = 0; for (let k = 0; k < n; k++) { if (base[2]) r++; base = [k ? 0 : 1, base[0], base[1]]; } if (n === 4) base = [0, 0, 0]; if (batting) a += r; else b += r; half += r; g.score(a, b); return r; }
    function walk() { g.fx('walk'); let r = 0; if (base[0] && base[1] && base[2]) r = 1; else if (base[0] && base[1]) base[2] = 1; else if (base[0]) base[1] = 1; base[0] = 1; if (r) { if (batting) a++; else b++; half++; g.score(a, b); } }
    function show(words, good, d) { g.fx('play', { words, good, d, bases: [...base], out }); fly = { words, t: 0, x: d ? d[0] : 0, y: d ? d[1] : 0, hit: !!d, hr: d && d[2] }; mode = 'fly'; g.flash(words, good === batting ? '#ffd35c' : '#ffb0b0'); g.sound(good === batting ? 'ding' : 'wrong'); }
    function strike(words) { st++; if (st >= 3) { outs(1); show('삼진 아웃!', false); } else { g.flash(words, '#fff'); mode = 'pause'; t = 0; } tell(); }
    const outs = n => { out += n; st = ba = 0; }, fresh = () => { st = ba = 0; };
    function contact(q, side) {  // q: 0(빗맞음)~1(정확), side: -1 왼쪽 ~ 1 오른쪽
      g.sound('hit'); const r = Math.random() * .6 + q * .45, x = side * rnd(.35, .9); if (r > .955) { const n = run(4); fresh(); show(n > 1 ? n + '점 홈런!! 🎉' : '홈런!! 🎉', true, [x, 1.25, 1]); if (batting) g.sound('win'); }
      else if (r > .88) { fresh(); const n = run(2); show('2루타!' + (n ? ' ' + n + '점' : ''), true, [x, .92]); } else if (r > .7) { fresh(); const n = run(1); show('안타!' + (n ? ' ' + n + '점' : ''), true, [x * .8, .7]); } else if (r > .6) { if (st < 2) st++; show('파울', null, [side * 1.3, .5]); } else if (r > .33 || !base[0] || out > 1) { const grab = Math.random() < .5; if (!grab && base[2] && out < 2 && Math.random() < .5) { base[2] = 0; if (batting) a++; else b++; half++; g.score(a, b); } outs(1); show(grab ? '땅볼 아웃' : '뜬공 아웃', false, [x * .7, grab ? .45 : .85]); } else { base[0] = 0; g.fx('double'); outs(2); show('병살! 두 명 아웃', false, [x * .5, .4]); } tell();
    }
    function judge() {
      const ok = inside(P); if (batting) { if (swing === null) { if (ok) strike('스트라이크!'); else ball(); return; } const d = swing - P.time, w = S.window[g.lv] * .062, q = Math.abs(d) / w * (ok ? 1 : 2.1); if (q > 2.3) strike('헛스윙!'); else contact(clamp(1.02 - q * .42, 0, 1), clamp(d / w * .7, -1, 1)); return; }
      const z = zone(), edge = Math.max(Math.abs(P.x - z.x - z.w / 2) / (z.w / 2), Math.abs(P.y - z.y - z.h / 2) / (z.h / 2)), same = P.k === lastKind, go = ok ? .74 : clamp(.42 - (edge - 1) * .9 - g.lv * .06, .04, .4); lastKind = P.k; if (Math.random() > go) { if (ok) strike('스트라이크!'); else ball(); return; } swing = P.time;
      const skill = S.hit[g.lv] * (ok ? 1 - edge * .48 : .28) + (same ? .1 : -.06); if (Math.random() > .42 + skill * .5) strike('헛스윙!'); else contact(clamp(skill + rnd(-.2, .35), 0, 1), rnd(-1, 1));
    }
    function ball() { ba++; if (ba >= 4) { fresh(); walk(); show('볼넷! 1루로', true); } else { g.flash('볼', '#bfe6ff'); mode = 'pause'; t = 0; } tell(); }
    function change() { g.fx('change'); if (over) return; out = st = ba = half = 0; base = [0, 0, 0]; lastKind = ''; if (!batting) { inn++; batting = true; if (inn > S.innings && a !== b || inn > S.innings + 1) { over = true; g.end(a, b); return; } } else { batting = false; if (inn >= S.innings && b > a) { over = true; g.end(a, b); return; } } g.flash(inn + '회 ' + (batting ? '공격! 쳐라!' : '수비! 막아라!'), '#ffd35c'); mode = 'pause'; t = -.7; tell(); }
    setTimeout(ready, 0); mode = 'pause'; t = -.5; g.flash('1회 공격! 쳐라!', '#ffd35c');
    const hitBtn = () => { if (batting && mode === 'pitch' && swing === null) { swing = P.t; g.sound('throw'); g.fx('swing'); } };
    g.peek = { get inn() { return inn; }, get batting() { return batting; }, get out() { return out; }, get st() { return st; }, get ba() { return ba; }, get base() { return base; }, get mode() { return mode; }, get t() { return t; }, get P() { return P; }, get swing() { return swing; }, get fly() { return fly; }, get kind() { return kind; }, get aim() { return aim; }, get ring() { return ring; }, get over() { return over; }, get zone() { return zone; }, get inside() { return inside; } };
    return {
      push(id) { if (id === 'b') hitBtn(); else if (KIND[id]) { kind = id; g.btn([['직구', '직구'], ['커브', '커브'], ['체인지업', '체인지업']], kind); } }, key(k, on) { if (on && k === ' ') hitBtn(); },
      down(x, y) { if (batting) return hitBtn(); if (mode === 'wait') { const z = zone(); aim = { x: clamp(x, z.x - 36, z.x + z.w + 36), y: clamp(y, z.y - 30, z.y + z.h + 34) }; mode = 'aim'; ring = 0; g.hint('동그라미가 가장 작을 때 한 번 더 눌러!'); } else if (mode === 'aim') { const r = Math.abs(Math.cos(ring * 3.4)); pitchAt(aim.x, aim.y, kind, 3 + r * 30); } }, move() {}, up() {},
      step(dt) {
        t += dt; if (mode === 'wait' && batting && t > 1.1) foePitch(); else if (mode === 'aim') ring += dt; else if (mode === 'pitch') { P.t += dt; if (P.t >= P.time + (batting ? .1 : 0)) judge(); } else if (mode === 'fly') { fly.t += dt; if (fly.t > (g.rich ? fly.hr ? 4.2 : fly.hit ? 3 : 1.9 : 1.9)) { fly = null; if (!batting && inn >= S.innings && b > a) { over = true; return g.end(a, b); } if (out >= 3 || half >= 6) change(); else ready(); } } else if (mode === 'pause' && t > .95) { if (out >= 3) change(); else ready(); }
      },
      draw(c) {
        const W = g.W, H = g.H; c.fillStyle = '#8fd0f7'; c.fillRect(0, 0, W, H); c.fillStyle = '#3d6fb0'; c.fillRect(0, H * .1, W, H * .08); for (let i = 0; i < 46; i++) dot(c, i * 9 + (i % 2) * 3, H * (.115 + (i * 7 % 5) * .012), 3.2, ['#ffd35c', '#fff', '#ff9ebb', '#e3b06c'][i % 4]);
        c.fillStyle = '#2f7a4c'; c.fillRect(0, H * .165, W, H * .035); c.fillStyle = '#5cb868'; c.fillRect(0, H * .2, W, H * .8); c.fillStyle = '#d9a566'; c.beginPath(); c.moveTo(W / 2, H * .98); c.lineTo(W * 1.15, H * .42); c.lineTo(W / 2, H * .22); c.lineTo(-W * .15, H * .42); c.fill(); c.fillStyle = '#5cb868'; c.beginPath(); c.moveTo(W / 2, H * .86); c.lineTo(W * .96, H * .42); c.lineTo(W / 2, H * .25); c.lineTo(W * .04, H * .42); c.fill(); dot(c, W / 2, H * .31, 24, '#d9a566');
        const kit = batting ? g.foe : g.my, bat = batting ? g.my : g.foe; [[.2, .36], [.8, .36], [.36, .28], [.64, .28]].forEach(([x, y]) => man(c, W * x, H * y, kit, { s: .5 })); const m = mound(), thr = mode === 'pitch' && P.t < .2; man(c, m.x, m.y + 8, kit, { s: .85, arm: thr ? 1 : 0, back: !batting });
        const z = zone(); c.fillStyle = '#ffffff22'; c.fillRect(z.x, z.y, z.w, z.h); c.strokeStyle = '#ffffffdd'; c.lineWidth = 2.5; c.strokeRect(z.x, z.y, z.w, z.h); c.lineWidth = 1; c.strokeStyle = '#ffffff66'; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(z.x + z.w * i / 3, z.y); c.lineTo(z.x + z.w * i / 3, z.y + z.h); c.moveTo(z.x, z.y + z.h * i / 3); c.lineTo(z.x + z.w, z.y + z.h * i / 3); c.stroke(); }
        const sw = swing !== null && P ? clamp((P.t - swing) / .16, 0, 1) : 0, bx = z.x - 44, by = H * .9; man(c, bx, by, bat, { s: 1.75, back: true }); c.save(); c.translate(bx + 22, by - 46); c.rotate(-1.15 + sw * 2.7); round(c, -4, -70, 9, 74, 4, '#e0a85c', INK, 2); c.restore();
        if (mode === 'aim') { const r = Math.abs(Math.cos(ring * 3.4)); dot(c, aim.x, aim.y, 6, '#ff5a5a'); dot(c, aim.x, aim.y, 9 + r * 34, null, r < .25 ? '#7dff9b' : '#fff', 4); }
        if (mode === 'pitch') { const k = clamp(P.t / P.time, 0, 1.15), e = k * k * .55 + k * .45, x = m.x + (P.x - m.x) * e + P.bx * Math.sin(Math.min(1, k) * Math.PI) * 1.2, y = m.y - 22 + (P.y - m.y + 22) * e - P.by * Math.sin(Math.min(1, k) * Math.PI); if (!(swing !== null && k >= 1)) ballArt(c, 'baseball', x, y, 4 + e * 10, P.t * 9); if (batting && g.lv < 2 && k > .25) dot(c, P.x, P.y, 15, null, inside(P) ? '#7dff9b' : '#ffb0b0', 2); }
        if (fly && fly.hit) { const k = Math.min(1, fly.t / 1.1), x = W / 2 + fly.x * W * .42 * k, y = H * .66 - fly.y * H * .5 * k - Math.sin(k * Math.PI) * H * .12; ballArt(c, 'baseball', x, y, Math.max(3.500, 12 - k * 9), fly.t * 12); if (fly.hr && k >= 1) for (let i = 0; i < 14; i++) dot(c, x + Math.cos(i) * (fly.t - 1.1) * 130, y + Math.sin(i) * (fly.t - 1.1) * 130, 4, ['#ffd35c', '#ff9ebb', '#8fd0f7'][i % 3]); }
        const q = W - 52, r = H * .245; c.save(); c.translate(q, r); round(c, -42, -36, 84, 76, 12, '#22305ccc'); [[20, 0], [0, -20], [-20, 0]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(.785); round(c, -9, -9, 18, 18, 2, base[i] ? '#ffd35c' : '#ffffff33', '#fff', 1.5); c.restore(); }); for (let i = 0; i < 3; i++) dot(c, -14 + i * 14, 28, 4.5, i < out ? '#ff6b6b' : '#ffffff33'); c.restore();
      }
    };
  }

  // ── 농구 ──
  function basketball(g) {
    const S = SPORT_SET.basketball, G = 820, R = 11; let n = 0, mine = true, a = 0, b = 0, B = null, drag = null, mode = 'aim', t = 0, spot = 0, D = { y: 0, v: 0, on: false }, done = null, trail = [], over = false, streak = 0, fire = false;
    const floor = () => g.H * .84, rim = () => ({ x: g.W - 74, y: g.H * .45, r: 25 }), LINE = 150, hand = () => ({ x: spot, y: floor() - 86 });
    function turn() { spot = [62, 108, 172, 84, 210, 44, 140, 190][(n >> 0) % 8] + rnd(-8, 8); mode = 'aim'; t = 0; drag = null; done = null; trail = []; B = { ...hand(), vx: 0, vy: 0, spin: 0 }; D = { x: spot + clamp((rim().x - spot) * .36, 46, 74), y: 0, v: 0, on: n > 1 && g.lv + n / 4 > .6, wait: rnd(.3, 1) }; const left = S.shots - n; g.info(left > 0 ? '남은 슛 ' + left + '번' : '연장! 한 번씩'); g.hint(mine ? '공을 뒤로 당겼다 놓아! ' + (spot < LINE ? '여기서 넣으면 3점' : '여기서는 2점') : '상대가 쏠 차례야'); }
    function launch(vx, vy) { B.vx = vx; B.vy = vy; mode = 'air'; t = 0; B.hitRim = 0; g.sound('throw'); }
    const perfect = (ang) => { const r = rim(), p = hand(), dx = r.x - p.x, dy = p.y - r.y, v2 = G * dx * dx / (2 * Math.cos(ang) ** 2 * (dx * Math.tan(ang) - dy)); return v2 > 0 ? Math.sqrt(v2) : 0; };
    function finish() { if (mine) mine = false; else { mine = true; n++; if (n >= S.shots && a !== b) { over = true; return g.end(a, b); } if (n >= S.shots + 4) { over = true; return g.end(a, b); } } turn(); }
    setTimeout(turn, 0); turn();
    g.peek = { get mine() { return mine; }, get B() { return B; }, get drag() { return drag; }, get mode() { return mode; }, get t() { return t; }, get spot() { return spot; }, get D() { return D; }, get fire() { return fire; }, get streak() { return streak; }, get floor() { return floor; }, get rim() { return rim; }, get hand() { return hand; }, get LINE() { return LINE; }, get G() { return G; }, get n() { return n; } };
    return {
      down(x, y) { if (mine && mode === 'aim') drag = { x, y, dx: 0, dy: 0 }; }, move(x, y) { if (drag) { let dx = drag.x - x, dy = drag.y - y; const d = Math.hypot(dx, dy), m = Math.min(1, 150 / (d || 1)); drag.dx = dx * m; drag.dy = dy * m; } },
      up() { if (!drag) return; const { dx, dy } = drag; drag = null; if (Math.hypot(dx, dy) < 22 || dx < 4) return; launch(dx * 5.1, dy * 5.6); }, push() {}, key() {},
      step(dt) {
        if (over) return; t += dt; if (D.on) { D.wait -= dt; if (mode === 'air' && B.x < D.x && !D.v && D.y === 0 && t > .04 && !D.did) { D.did = true; if (Math.random() < (mine ? S.jump[g.lv] : .5)) D.v = 250; } if (D.v || D.y > 0) { D.y += D.v * dt; D.v -= 700 * dt; if (D.y <= 0) { D.y = 0; D.v = 0; } } }
        if (mode === 'aim') { if (!mine && t > 1.1) { const h = hand(), q = rim(), ang = Math.PI / 4 + Math.atan2(h.y - q.y, q.x - h.x) / 2 + rnd(.04, .12), v = perfect(ang) * (1 + gauss() * S.miss[g.lv]); launch(Math.cos(ang) * v, -Math.sin(ang) * v); } return; }
        if (mode === 'air') {
          const k = 3; for (let i = 0; i < k; i++) { const h = dt / k, py = B.y; B.vy += G * h; B.x += B.vx * h; B.y += B.vy * h; const r = rim();
            if (D.on && Math.hypot(B.x - D.x, B.y - (floor() - 92 - D.y)) < R + 14 && B.vx > 0) { B.vx *= -.35; B.vy = Math.abs(B.vy) * .2; if (!done) { g.flash(mine ? '블록 당했어!' : '막았다! 🖐️', '#fff'); g.sound('hit'); done = 0; } }
            for (const x of [r.x - r.r, r.x + r.r]) { const d = Math.hypot(B.x - x, B.y - r.y); if (d < R + 2) { const nx = (B.x - x) / d, ny = (B.y - r.y) / d, v = B.vx * nx + B.vy * ny; B.x = x + nx * (R + 2); B.y = r.y + ny * (R + 2); if (v < 0) { B.vx -= 1.55 * v * nx; B.vy -= 1.55 * v * ny; B.hitRim++; if (Math.abs(v) > 60) g.sound('rim'); } } }
            const bx = r.x + r.r + 10; if (B.x + R > bx && B.x - R < bx + 8 && B.y > r.y - 78 && B.y < r.y + 8 && B.vx > 0) { B.x = bx - R; B.vx *= -.55; g.sound('rim'); }
            if (done === null && py < r.y && B.y >= r.y && Math.abs(B.x - r.x) < r.r - (fire && mine ? -5 : 2)) { const p = spot < LINE ? 3 : 2; done = p; if (mine) { streak++; if (streak === 3) fire = true; } g.fx('score', p); if (mine) a += p; else b += p; g.score(a, b); g.flash((streak === 3 && mine ? '불붙었다! 🔥 ' : B.hitRim ? '' : '깨끗하게! ') + p + '점!', mine ? '#ffd35c' : '#ffb0b0'); g.sound(mine ? 'ding' : 'wrong'); B.vx *= .25; B.vy *= .5; B.net = .4; } }
          B.spin += dt * 7; if (B.net) B.net = Math.max(0, B.net - dt); if (trail.length < 60 && t < 1.6) trail.push([B.x, B.y]); if (B.y > floor() - R || B.x > g.W + 30 || B.x < -30 || t > 4) { if (B.y > floor() - R) { B.y = floor() - R; B.vy *= -.5; } mode = 'end'; t = 0; if (!done) { if (mine) { streak = 0; fire = false; } g.fx('miss'); if (done === null) g.flash('아깝다!', '#fff'); } }
        } else if (mode === 'end') { B.vy += G * dt; B.x += B.vx * dt * .6; B.y += B.vy * dt; if (B.y > floor() - R) { B.y = floor() - R; B.vy *= -.55; } if (t > .9) finish(); }
      },
      draw(c) {
        const W = g.W, H = g.H, f = floor(), r = rim(); c.fillStyle = '#39406e'; c.fillRect(0, 0, W, H); for (let j = 0; j < 7; j++) for (let i = 0; i < 20; i++) dot(c, i * 22 + (j % 2) * 11, H * .1 + j * 21, 7, ['#565f9a', '#6a5f9a', '#4f6f9f', '#7a6a94'][(i * 3 + j) % 4]);
        c.fillStyle = '#252b52'; c.fillRect(0, H * .1 + 150, W, 10); c.fillStyle = '#e0a561'; c.fillRect(0, f - 12, W, H); c.fillStyle = '#c98d4b'; for (let i = 0; i < 9; i++) c.fillRect(i * 50, f - 12, 2, H); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(LINE + 14, f - 12); c.lineTo(LINE - 16, H); c.stroke(); text(c, '3점', 58, f + 34, 19, '#fff', '#8a5a24'); text(c, '2점', 225, f + 34, 19, '#fff', '#8a5a24');
        c.fillStyle = '#8f97c4'; c.fillRect(r.x + r.r + 24, r.y - 20, 9, f - r.y + 20); c.fillRect(r.x + r.r + 14, r.y - 12, 16, 6); round(c, r.x + r.r + 10, r.y - 80, 8, 92, 3, '#fff', INK);
        trail.forEach(([x, y], i) => i % 3 === 0 && dot(c, x, y, 2.5, '#ffffff66')); if (D.on) { man(c, D.x, f - D.y, mine ? g.foe : g.my, { arm: D.y > 0 ? 1.3 : .35, s: 1.6, face: -1, air: D.y > 0 }); }
        man(c, spot - 8, f, mine ? g.my : g.foe, { arm: mode === 'aim' ? .9 : 1.3, s: 1.65 }); c.strokeStyle = '#ff6a2a'; c.lineWidth = 4; c.beginPath(); c.ellipse(r.x, r.y, r.r, 5, 0, Math.PI, 7); c.stroke(); if (!(mode === 'air' && B.y > r.y)) ballArt(c, 'basketball', B.x, B.y, R, B.spin); else ballArt(c, 'basketball', B.x, B.y, R, B.spin);
        const nw = B && B.net ? 6 * Math.sin(B.net * 16) : 0; c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(r.x + i * 10, r.y + 3); c.lineTo(r.x + i * 6 + nw, r.y + 34); c.stroke(); } for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(r.x - 21 + j * 2.4, r.y + j * 9); c.lineTo(r.x + 21 - j * 2.4, r.y + j * 9); c.stroke(); } c.strokeStyle = '#ff6a2a'; c.lineWidth = 4; c.beginPath(); c.ellipse(r.x, r.y, r.r, 5, 0, 0, Math.PI); c.stroke();
        if (drag && Math.hypot(drag.dx, drag.dy) > 10) { const p = hand(); let x = p.x, y = p.y, vx = drag.dx * 5.1, vy = drag.dy * 5.6; const m = [30, 20, 13][g.lv]; for (let i = 0; i < m; i++) { for (let k = 0; k < 2; k++) { vy += G * .016; x += vx * .016; y += vy * .016; } dot(c, x, y, 4 - i * .09, '#ffe04a'); } } else if (mine && mode === 'aim') { const k = (t * .8) % 1, p = hand(); c.globalAlpha = 1 - k; text(c, '👇', p.x - k * 40, p.y + 26 + k * 46, 26, '#fff', null); c.globalAlpha = 1; }
      }
    };
  }

  // ── 배구 ──
  function volleyball(g) {
    const S = SPORT_SET.volleyball, G = 800, R = 15; let a = 0, b = 0, P, Q, B, touch = 0, side = 0, serve = true, pause = .9, goX = null, t = 0, over = false, plan = 0, err = 0, mark = null, rally = 0, slow = 0;
    const f = () => g.H * .80, mid = () => g.W / 2, net = () => 128, top = () => f() - net();
    function start(mine) { P = { x: g.W * .24, y: 0, v: 0, run: 0, arm: 0, vx: 0 }; Q = { x: g.W * .76, y: 0, v: 0, run: 0, arm: 0, vx: 0 }; B = { x: mine ? P.x + 6 : Q.x - 6, y: f() - 300, vx: 0, vy: 0, spin: 0 }; touch = rally = 0; side = mine ? 1 : -1; serve = true; pause = .8; goX = null; plan = 0; mark = null; }
    start(true); g.btn([['점프!', 'b']]); g.info(S.goal + '점 먼저!'); g.hint('손가락으로 움직이고, 공이 높을 때 점프해서 때려!');
    const land = (y = f() - 46) => { const d = y - B.y, v = B.vy, q = v * v + 2 * G * d; if (q < 0) return null; const k = (-v + Math.sqrt(q)) / G; let x = B.x + B.vx * k; if (x < R) x = 2 * R - x; if (x > g.W - R) x = 2 * (g.W - R) - x; return [x, k]; };
    function point(mine, why) { if (mine) a++; else b++; g.score(a, b); g.flash((why ? why + ' ' : '') + (mine ? '1점!' : '상대 1점'), mine ? '#ffd35c' : '#ffb0b0'); g.sound(mine ? 'ding' : 'wrong'); pause = g.rich ? 1.7 : 1.3; mark = { mine }; g.fx('point', mine); if (a >= S.goal && a - b > 1 || b >= S.goal && b - a > 1 || a >= 8 || b >= 8) over = true; }
    const jump = m => { if (m.y === 0) { m.v = 420; g.sound('jump'); } };
    function toward(tx, vy) { const h = (f() - 30) - B.y, k = (-vy + Math.sqrt(vy * vy + 2 * G * h)) / G; B.vy = vy; B.vx = (tx - B.x) / k; const k2 = (mid() - B.x) / B.vx; if (k2 > 0) { const y = B.y + vy * k2 + G * k2 * k2 / 2; if (y > top() - R - 6) return false; } return true; }
    function smash(m, mine) { for (let i = 0; i < 12; i++) { const tx = mine ? rnd(mid() + 46, g.W - 24) : rnd(24, mid() - 46), k = .4 + i * .04, h = f() - R - B.y, vy = (h - G * k * k / 2) / k, vx = (tx - B.x) / k, k2 = (mid() - B.x) / vx, y = B.y + vy * k2 + G * k2 * k2 / 2; if (y < top() - R - 4) { B.vx = vx; B.vy = vy; return true; } } return false; }
    function hit(m, mine) {
      const s = mine ? 1 : -1; if (side !== s) { side = s; touch = 0; } if (m.cool > 0) return; touch++; rally++; m.cool = .25; g.fx('hit', mine); m.arm = .3; serve = false; if (touch > 3) return point(!mine, '네 번 쳤어!');
      if (m.y > 16 && B.y < top() + 34 && smash(m, mine)) { g.sound('hit'); B.hot = .5; g.fx('spike', mine); g.flash(mine ? '스파이크! 🔥' : '', '#ffd35c'); return; } g.sound('kick');
      const over3 = touch === 3 || (mine && m.x > mid() - 40 && m.vx > 40); if (over3) { for (let v = -450; v > -780; v -= 40) if (toward(mine ? rnd(mid() + 50, g.W - 26) : rnd(26, mid() - 50), v)) return; return; } const up = touch === 1 ? -500 : -545; B.vy = up; const aim = mid() - s * (touch === 1 ? 92 : 46); B.vx = clamp((aim - B.x) / (2 * -up / G), -90, 90) + (B.x - m.x) * .5;
    }
    g.peek = { get P() { return P; }, get Q() { return Q; }, get B() { return B; }, get touch() { return touch; }, get side() { return side; }, get pause() { return pause; }, get serve() { return serve; }, get f() { return f; }, get mid() { return mid; }, get top() { return top; }, get net() { return net; }, get land() { return land; }, get rally() { return rally; }, get mark() { return mark; }, get over() { return over; } };
    return {
      down(x) { goX = x; }, move(x) { if (goX !== null) goX = x; }, up() { goX = null; }, push() { jump(P); }, key(k, on) { if (k === 'ArrowLeft') goX = on ? 0 : null; if (k === 'ArrowRight') goX = on ? mid() : null; if (on && (k === ' ' || k === 'ArrowUp')) jump(P); },
      step(dt) {
        t += dt; if (pause > 0) { pause -= dt; if (mark) { B.vy += G * dt; B.x += B.vx * dt * .5; B.y += B.vy * dt; if (B.y > f() - R) { B.y = f() - R; B.vy *= -.5; } if (pause <= 0) { if (over) return g.end(a, b); start(mark.mine); } } return; }
        const go = (m, x, v, lo, hi) => { const d = clamp(x, lo, hi) - m.x, k = clamp(d, -v * dt, v * dt); m.x += k; m.vx = k / dt; if (Math.abs(k) > .3) m.run += dt; else m.run = 0; }; if (goX !== null) go(P, goX, 265, 22, mid() - 24); else P.vx = P.run = 0;
        const l = land(), mineSide = l && l[0] < mid(); if (l && !mineSide && B.x > mid() - [60, 110, 400][g.lv]) { if (plan !== side + touch * 10) { plan = side + touch * 10; err = (Math.random() < S.miss[g.lv] + Math.max(0, rally - 14) * .01 ? pick([-62, 62]) : gauss() * 7); slow = side > 0 || touch === 0 ? .2 - g.lv * .04 : .05; } let tx = l[0] + err; const near = Math.abs(Q.x - B.x) < 26; if (touch > 0 && side < 0 && B.x < mid() + 120 && B.vy > -60) tx = B.x + 12; slow -= dt; if (slow <= 0) go(Q, tx, S.speed[g.lv], mid() + 24, g.W - 22); if (side < 0 && touch >= 1 && near && B.vy > 0 && B.y > top() - 86 && B.y < top() - 20 && Q.y === 0 && !Q.no) { if (Math.random() < S.spike[g.lv]) jump(Q); else Q.no = .5; } } else go(Q, g.W * .74, S.speed[g.lv] * .7, mid() + 24, g.W - 22); if (Q.no) Q.no = Math.max(0, Q.no - dt);
        for (const m of [P, Q]) { m.cool = (m.cool || 0) - dt; m.arm = Math.max(0, m.arm - dt); if (m.v || m.y > 0) { m.y += m.v * dt; m.v -= 980 * dt; if (m.y <= 0) { m.y = 0; m.v = 0; } } }
        B.vy += G * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.spin += B.vx * dt * .05; if (B.hot) B.hot = Math.max(0, B.hot - dt); if (B.x < R) { B.x = R; B.vx = Math.abs(B.vx) * .8; } if (B.x > g.W - R) { B.x = g.W - R; B.vx = -Math.abs(B.vx) * .8; }
        if (Math.abs(B.x - mid()) < R + 3 && B.y > top() - 4) { const s = B.x < mid() ? -1 : 1; B.x = mid() + s * (R + 3); B.vx = s * Math.abs(B.vx) * .5; } else if (Math.abs(B.x - mid()) < R && B.y > top() - R && B.vy > 0) { B.vy = -Math.abs(B.vy) * .5; }
        for (const [m, mine] of [[P, true], [Q, false]]) { const hx = m.x, hy = f() - m.y - 40; if (m.cool <= 0 && Math.hypot(B.x - hx, B.y - hy) < R + 27 && (B.vy > -40 || m.y > 16)) { hit(m, mine); if (pause > 0) return; } }
        if (B.y > f() - R) { B.y = f() - R; B.vy *= -.4; const inMine = B.x < mid(); point(!inMine); }
      },
      draw(c) {
        const W = g.W, H = g.H, F = f(); c.fillStyle = '#4a5aa5'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { dot(c, 24 + i * 46 + (j % 2) * 20, H * .16 + j * 30, 10, ['#5d6fbc', '#7a6fbc', '#5d86bc'][(i + j) % 3]); } c.fillStyle = '#f0a860'; c.fillRect(0, F - 6, W, H); c.fillStyle = '#e28f45'; c.fillRect(0, F - 6, W, 6); c.fillStyle = '#4f9fd8'; c.fillRect(0, F + 34, W, H); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, F + 14); c.lineTo(W, F + 14); c.moveTo(mid(), F); c.lineTo(mid(), F + 34); c.stroke();
        c.fillStyle = '#ffffff33'; c.fillRect(mid() - 2, top(), 4, 62); round(c, mid() - 3, top(), 6, net(), 2, '#e8ecff', INK, 1.5); c.fillStyle = '#ffd35c'; c.fillRect(mid() - 4, top() - 4, 8, 7); const l = land(f() - R); if (l && pause <= 0) { c.fillStyle = l[0] < mid() ? '#ffe04a88' : '#00000033'; c.beginPath(); c.ellipse(l[0], F + 3, 17, 5, 0, 0, 7); c.fill(); }
        for (const [m, k, face] of [[P, g.my, 1], [Q, g.foe, -1]]) man(c, m.x, F - m.y + 2, k, { s: 1.25, run: m.y ? 0 : m.run, face, arm: m.y > 0 ? 1.1 : m.arm > 0 ? 1 : .2, air: m.y > 0 }); if (B.hot) for (let i = 1; i < 5; i++) dot(c, B.x - B.vx * .012 * i, B.y - B.vy * .012 * i, R - i * 2, '#ff8a3c55'); ballArt(c, 'volleyball', B.x, B.y, R, B.spin); if (B.y < 10) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(B.x - 8, 14); c.lineTo(B.x + 8, 14); c.lineTo(B.x, 3); c.fill(); }
        if (side > 0 && !serve && pause <= 0) text(c, touch + ' / 3', mid() / 2, H * .1, 20, '#ffe04a');
      }
    };
  }

  // ── 탁구 ──
  function pingpong(g) {
    const S = SPORT_SET.pingpong; let a = 0, b = 0, px = 0, pv = 0, pup = 0, qx = 0, B = null, pause = .9, mineServe = true, rally = 0, over = false, last = null, qgo = 0, qmiss = 0, next = null, flash = 0;
    const near = () => g.H * .80, farY = () => g.H * .30, half = v => 158 - v * 74, at = (u, v, z = 0) => { const k = v < 0 ? v : 1 - Math.pow(1 - Math.min(v, 1.2), 1.0), s = 1 - v * .42; return [g.W / 2 + u * half(v), near() + (farY() - near()) * (v * (1.28 - v * .28)) - z * 92 * s, s]; };
    function send(fromU, fromV, toU, toV, time, curve = 0) { B = { u0: fromU, v0: fromV, u1: toU, v1: toV, T: time, t: 0, curve, mine: fromV < .5, z0: .42, bounced: false }; rally++; }
    // 공은 한 번 튄 다음 상대 끝까지 감. 튀는 곳은 전체 길의 68%
    function pos(k) { const b0 = .66, v = B.v0 + (B.v1 - B.v0) * k, u = B.u0 + (B.u1 - B.u0) * k + B.curve * Math.sin(k * Math.PI) * .35; let z; if (k < b0) { const q = k / b0; z = B.z0 * (1 - q) + 4 * .32 * q * (1 - q); } else { const q = (k - b0) / (1 - b0); z = .42 * q + 4 * .2 * q * (1 - q); } return [u, v, Math.max(0, z)]; }
    const speed = () => S.ball[g.lv] * Math.max(.56, 1 - rally * .022);
    function begin() { rally = 0; g.info(a >= 6 && b >= 6 ? '듀스! 2점 차이' : S.goal + '점 먼저!'); if (mineServe) { send(px, -.04, rnd(-.6, .6), 1.06, 1.15 * S.ball[g.lv]); foePlan(); } else { send(qx, 1.04, rnd(-.6, .6), -.06, 1.25 * S.ball[g.lv]); } g.sound('pong'); }
    function foePlan() { qmiss = gauss() * S.miss[g.lv] * (1 + Math.abs(B.curve)) + (Math.random() < [.14, .07, .03][g.lv] ? pick([-.5, .5]) : 0); qgo = B.u1 + qmiss; }
    function point(mine) { if (mine) a++; else b++; g.score(a, b); g.flash(mine ? '1점! 🏓' : '상대 1점', mine ? '#ffd35c' : '#ffb0b0'); g.sound(mine ? 'ding' : 'wrong'); pause = 1.25; next = true; g.fx('point', mine); if ((a + b) % 2 === 0) mineServe = !mineServe; if (a >= S.goal && a - b > 1 || b >= S.goal && b - a > 1 || a >= 12 || b >= 12) over = true; }
    g.info(S.goal + '점 먼저!'); g.hint('손가락으로 라켓을 움직여! 위로 휙 밀면 강하게, 옆으로 밀면 휘어');
    const put = (x, y) => { const u = clamp((x - g.W / 2) / half(0), -1.25, 1.25); pv = pv * .5 + (u - px) * 30 * .5; if (last !== null) pup = pup * .6 + (last - y) * .4; last = y; px = u; };
    g.peek = { get px() { return px; }, get qx() { return qx; }, get B() { return B; }, get pause() { return pause; }, get rally() { return rally; }, get flash() { return flash; }, get pos() { return pos; }, get pv() { return pv; } };
    return {
      down(x, y) { last = null; put(x, y); pv = pup = 0; }, move: put, up() { last = null; pv = pup = 0; }, push() {}, key(k, on) { if (on && k === 'ArrowLeft') { px = clamp(px - .14, -1.2, 1.2); pv = -3; } if (on && k === 'ArrowRight') { px = clamp(px + .14, -1.2, 1.2); pv = 3; } },
      step(dt) {
        pv *= Math.pow(.02, dt); pup *= Math.pow(.01, dt); flash = Math.max(0, flash - dt); if (pause > 0) { pause -= dt; if (B && next) { B.t += dt; } if (pause <= 0) { if (over) return g.end(a, b); next = null; qx *= .3; begin(); } return; }
        B.t += dt; const k = B.t / B.T; if (!B.bounced && k > .66) { B.bounced = true; g.sound('pong'); }
        if (B.mine) { const d = qgo - qx; qx += clamp(d, -S.speed[g.lv] * dt, S.speed[g.lv] * dt); } else qx += clamp(0 - qx, -.5 * dt, .5 * dt);
        if (k >= 1) { const u = pos(1)[0]; if (B.mine) { if (Math.abs(u) > 1.08 && !B.safe) return point(false); if (Math.abs(u - qx) < .27) { g.fx('foe'); send(u, 1.04, clamp((Math.random() < .3 + g.lv * .25 ? -Math.sign(px || 1) * rnd(.4, .88) : rnd(-.7, .7)), -.9, .9), -.06, rnd(.92, 1.05) * speed(), g.lv ? rnd(-.5, .5) * g.lv : 0); g.sound('pong'); } else point(true); }
          else if (Math.abs(u - px) < .3) { const off = (u - px) / .3, hard = pup > 5, to = clamp(u * .25 + off * .55 + clamp(pv, -4, 4) * .16, -.97, .97); send(u, -.04, to, 1.06, (hard ? .62 : .95) * speed(), clamp(-pv * .25, -1, 1)); g.fx('me', hard); if (hard) { flash = .3; g.sound('hit'); } else g.sound('pong'); foePlan(); } else point(false); }
      },
      draw(c) {
        const W = g.W, H = g.H; c.fillStyle = '#b8433c'; c.fillRect(0, 0, W, H); c.fillStyle = '#2b3566'; c.fillRect(0, 0, W, farY() - 34); for (let i = 0; i < 14; i++) dot(c, 16 + i * 30, farY() - 62 - (i % 3) * 9, 11, ['#4a5796', '#5d4f90', '#456a94'][i % 3]); c.fillStyle = '#3b4a8c'; c.fillRect(0, farY() - 46, W, 14);
        const qa = at(qx, 1.1); man(c, qa[0] - 12, qa[1] + 22, g.foe, { s: 1.15, arm: .4 }); const P = (u, v) => at(u, v).slice(0, 2), poly = (l, col) => { c.fillStyle = col; c.beginPath(); l.forEach(p => c.lineTo(...p)); c.fill(); }; poly([P(-1, 0), P(1, 0), [P(1, 0)[0] - 4, P(1, 0)[1] + 14], [P(-1, 0)[0] + 4, P(-1, 0)[1] + 14]], '#173f78'); c.fillStyle = '#22305c'; c.fillRect(P(-.8, 0)[0], P(0, 0)[1] + 14, 9, 60); c.fillRect(P(.8, 0)[0] - 9, P(0, 0)[1] + 14, 9, 60); poly([P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)], '#1f66b8'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); [P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...P(0, 1)); c.stroke();
        const q = B ? pos(Math.min(1.25, B.t / B.T)) : null, drawBall = () => { if (!q) return; const s = at(q[0], q[1], 0), p = at(q[0], q[1], q[2]); if (q[1] > -.02 && q[1] < 1.02 && Math.abs(q[0]) < 1) { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(s[0], s[1], 7 * s[2], 3 * s[2], 0, 0, 7); c.fill(); } if (flash) for (let i = 1; i < 5; i++) { const z = pos(Math.max(0, B.t / B.T - i * .035)), r = at(...z); dot(c, r[0], r[1], 8 * r[2] - i, '#ffb13c77'); } dot(c, p[0], p[1], 8.500 * p[2], '#fff', INK, 1.6); };
        const netDraw = () => { const l = at(-1.08, .5), r = at(1.08, .5); c.fillStyle = '#ffffff55'; c.fillRect(l[0], l[1] - 19, r[0] - l[0], 19); c.fillStyle = '#fff'; c.fillRect(l[0], l[1] - 21, r[0] - l[0], 3); }; const racket = (u, v, col, s) => { const p = at(u, v, .3); c.save(); c.translate(p[0], p[1]); c.rotate(clamp(u * .2, -.3, .3)); round(c, -4 * s, 15 * s, 8 * s, 17 * s, 3, '#c98d4b', INK); c.beginPath(); c.ellipse(0, 0, 18 * s, 20 * s, 0, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.restore(); };
        racket(qx, 1.06, '#22252e', .72); if (q && q[1] > .5) { drawBall(); netDraw(); } else { netDraw(); drawBall(); } racket(px, -.09, '#e0342f', 1.5); man(c, W - 40, H - 8, g.my, { s: 1.1, back: true, arm: .3 }); if (rally > 3) text(c, rally + '번 주고받기!', W / 2, 26, 19, '#ffe04a');
      }
    };
  }

  // ── 양궁 ──
  function archery(g) {
    const S = SPORT_SET.archery, COL = ['#fff', '#fff', '#3a3f4f', '#3a3f4f', '#4aa3e0', '#4aa3e0', '#e8453c', '#e8453c', '#ffd83c', '#ffd83c']; let a = 0, b = 0, set = 1, mine = [], foe = [], wind = 0, aim = null, t = 0, mode = 'my', hit = [], time = 15, start = null, fly = null, big = 0, over = false, flag = 0, off = null, one = false;
    const C = () => ({ x: g.W / 2, y: g.H * .40 }), R = () => Math.min(g.W * .41, g.H * .29), score = d => { const r = d / R(); return r > 1 ? 0 : 10 - Math.floor(r * 10 - .0001 < 0 ? 0 : r * 10); };
    const fresh = () => { wind = Math.round(rnd(-1, 1) * [2, 3.5, 5][g.lv] * 10) / 10; }; const push = () => wind * R() * .062;
    const need = () => one ? 1 : 3, tell = () => g.info((one ? '슛오프' : set + '세트') + ' · ' + (mode === 'my' ? need() - mine.length + '발 남음' : '상대 차례'));
    fresh(); tell(); g.hint('누르고 있으면 조준, 손을 떼면 발사! 바람 반대쪽을 겨눠');
    function wob() { const k = t < 2.5 ? 1 : 1 + (t - 2.5) * .7, w = S.wobble[g.lv] * k; return [Math.sin(t * 2.3) * w + Math.sin(t * 5.1) * w * .35, Math.cos(t * 1.9) * w + Math.sin(t * 4.3) * w * .35]; }
    function shoot(x, y, me) { const c = C(), dx = x - c.x, dy = y - c.y; fly = { x, y, me, t: 0, s: score(Math.hypot(dx, dy)), far: Math.hypot(dx, dy), ten: Math.hypot(dx, dy) < R() * .05 }; mode = 'fly'; g.sound('throw'); g.fx('shoot', me); }
    function setEnd() { if (one) { const [m, f] = [hit.find(h => h.me), hit.find(h => !h.me)], win = m.far <= f.far; if (win) a++; else b++; g.score(a, b); g.flash(win ? '내가 더 가까워! 🎯' : '상대가 더 가까워', win ? '#ffd35c' : '#ffb0b0'); mode = 'set'; t = 0; over = true; return; } const s = l => l.reduce((p, q) => p + q, 0), x = s(mine), y = s(foe); let w; if (x > y) { a += 2; w = '이 세트는 내가 이겼어!'; } else if (x < y) { b += 2; w = '이 세트는 상대가 이겼어'; } else { a++; b++; w = '똑같아! 1점씩'; } g.score(a, b); g.flash(x + ' 대 ' + y + ' ' + w, x >= y ? '#ffd35c' : '#ffb0b0'); g.sound(x >= y ? 'ding' : 'wrong'); mode = 'set'; t = 0; if (a >= 6 && a > b || b >= 6 && b > a) over = true; }
    g.peek = { get mode() { return mode; }, get aim() { return aim; }, get t() { return t; }, get fly() { return fly; }, get hit() { return hit; }, get wind() { return wind; }, get mine() { return mine; }, get foe() { return foe; }, get C() { return C; }, get R() { return R; }, get wob() { return wob; }, get flag() { return flag; }, get one() { return one; }, get set() { return set; } };
    return {
      down(x, y) { if (mode !== 'my' || aim) return; start = { x, y }; off = { x: 0, y: R() * .3 }; aim = { ...off }; t = 0; }, move(x, y) { if (!start) return; aim = { x: clamp(off.x + (x - start.x) * .8, -R() * 1.2, R() * 1.2), y: clamp(off.y + (y - start.y) * .8, -R() * 1.2, R() * 1.2) }; },
      up() { if (!start) return; start = null; if (mode !== 'my') return; if (t < .25) { aim = null; return; } const c = C(), w = wob(); shoot(c.x + aim.x + w[0] + push(), c.y + aim.y + w[1], true); aim = null; }, push() {}, key() {},
      step(dt) {
        t += dt; flag += dt * (3 + Math.abs(wind)); if (mode === 'my') { if (start) { if (t > 9) this.up(); } return; }
        if (mode === 'fly') { fly.t += dt; if (fly.t > (g.rich ? .85 : .42) && !fly.in) { fly.in = true; hit.push(fly); g.sound('hit'); (fly.me ? mine : foe).push(fly.s); big = 1.2; g.flash(fly.ten ? 'X10!! 🎯' : fly.s ? fly.s + '점!' : '빗나갔어', fly.me ? '#ffd35c' : '#cfe0ff'); if (fly.s === 10 && fly.me) g.sound('ding'); } if (fly.t > (g.rich ? 2.1 : 1.35)) { fly = null; t = 0; if (mine.length > foe.length) mode = 'foe'; else if (foe.length >= need()) return setEnd(); else mode = 'my'; tell(); } return; }
        if (mode === 'foe' && t > (g.rich ? 1.3 : .9)) { const c = C(), s = S.spread[g.lv] * R() / 150; shoot(c.x + gauss() * s, c.y + gauss() * s, false); } if (mode === 'set' && t > 2.3) { if (over) return g.end(a, b); set++; if (set > 5) one = true; mine = []; foe = []; hit = []; fresh(); mode = 'my'; t = 0; tell(); g.hint(one ? '슛오프! 한 발로 결정해. 가운데에 더 가까우면 승리!' : '바람이 바뀌었어! 깃발을 봐'); }
      },
      draw(c) {
        const W = g.W, H = g.H, o = C(), r = R(); c.fillStyle = '#9ad8f7'; c.fillRect(0, 0, W, H); dot(c, 60, H * .1, 24, '#ffffffaa'); dot(c, 88, H * .1 + 4, 18, '#ffffffaa'); dot(c, W - 90, H * .07, 20, '#ffffffaa'); c.fillStyle = '#7cc47f'; c.fillRect(0, H * .5, W, H); c.fillStyle = '#6bb56f'; c.beginPath(); c.moveTo(W * .3, H * .5); c.lineTo(W * .7, H * .5); c.lineTo(W * 1.1, H); c.lineTo(-W * .1, H); c.fill();
        c.strokeStyle = '#a9743a'; c.lineWidth = 10; c.beginPath(); c.moveTo(o.x - r * .5, o.y); c.lineTo(o.x - r * .85, o.y + r * 1.35); c.moveTo(o.x + r * .5, o.y); c.lineTo(o.x + r * .85, o.y + r * 1.35); c.stroke(); dot(c, o.x, o.y, r + 7, '#f1e6c8', INK); for (let i = 0; i < 10; i++) dot(c, o.x, o.y, r * (1 - i / 10), COL[i], i === 2 || i === 3 ? '#8b91a5' : INK, 1.2); dot(c, o.x, o.y, r * .05, null, INK, 1); hit.forEach(h => { dot(c, h.x, h.y, 5, h.me ? '#ff4fa0' : '#2b3566', '#fff', 1.8); });
        const fx = W - 52, fy = H * .135, k = clamp(wind / 5, -1, 1); c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(fx, fy + 34); c.lineTo(fx, fy - 22); c.stroke(); c.fillStyle = '#ff6a5a'; c.beginPath(); const L = k * 40, wv = Math.sin(flag) * 4; c.moveTo(fx, fy - 22); c.quadraticCurveTo(fx + L * .5, fy - 24 + wv, fx + L, fy - 20 - wv + (1 - Math.abs(k)) * 16); c.lineTo(fx + L, fy - 2 - wv + (1 - Math.abs(k)) * 16); c.quadraticCurveTo(fx + L * .5, fy - 4 + wv, fx, fy - 2); c.fill(); text(c, (wind < 0 ? '← ' : wind > 0 ? '→ ' : '') + Math.abs(wind).toFixed(1) + 'm', fx - 6, fy + 48, 17, '#fff');
        const row = (l, y, name, col) => { round(c, 14, y, W - 28, 34, 12, '#22305ccc'); c.font = '400 16px Jua, sans-serif'; c.textAlign = 'left'; c.fillStyle = col; c.fillText(name, 26, y + 18); for (let i = 0; i < 3; i++) { round(c, W - 176 + i * 38, y + 4, 32, 26, 7, '#ffffff22'); if (i < l.length) text(c, String(l[i]), W - 160 + i * 38, y + 18, 17, '#fff', null); } text(c, String(l.reduce((p, q) => p + q, 0)), W - 38, y + 18, 19, '#ffd35c', null); }; row(mine, H * .765, '나', '#ff9ecb'); row(foe, H * .765 + 40, '상대', '#bcd0ff');
        if (fly && !fly.in) { const q = fly.t / .42, x = W / 2 + (fly.x - W / 2) * q, y = H * .95 + (fly.y - H * .95) * q - Math.sin(q * Math.PI) * 40; c.strokeStyle = INK; c.lineWidth = 7 * (1 - q * .7); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60 * (1 - q * .8)); c.stroke(); }
        if (aim) { const w = wob(), x = o.x + aim.x + w[0], y = o.y + aim.y + w[1]; dot(c, x, y, 19, null, '#111', 4.5); dot(c, x, y, 19, null, '#7dff9b', 2.5); dot(c, x, y, 3.5, '#111'); dot(c, x, y, 2.2, '#7dff9b'); const k2 = Math.min(1, t / .25); c.strokeStyle = '#8a4f1e'; c.lineWidth = 8; c.beginPath(); c.arc(W / 2, H * 1.06, 130, -2.5, -.64); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2 - 104, H * 1.06 - 78); c.lineTo(W / 2, H * 1.06 - 78 + 60 * k2); c.lineTo(W / 2 + 104, H * 1.06 - 78); c.stroke(); } else if (mode === 'my') { man(c, 46, H * .74, g.my, { s: 1.2, arm: .5 }); text(c, '꾹 누르고 조준!', W / 2, H * .715, 20, '#fff'); }
      }
    };
  }
  return { soccer, baseball, basketball, volleyball, pingpong, archery, man };
})();
