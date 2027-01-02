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
  const noise = (long, cut, loud) => {  // 펑 소리
    const n = ctx.sampleRate * long, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = loud * 2; s.connect(f).connect(g).connect(ctx.destination); s.start();
  };
  const LIST = {
    tap: () => tone(520, 680, 0, .07, 'sine', .035), ding: () => { tone(660, 660, 0, .12, 'triangle'); tone(990, 990, .1, .25, 'triangle'); },
    wrong: () => tone(260, 170, 0, .28, 'triangle', .08), coin: () => { tone(980, 980, 0, .07, 'square', .025); tone(1310, 1310, .07, .16, 'square', .025); },
    jump: () => tone(330, 720, 0, .16, 'triangle', .06), land: () => tone(180, 120, 0, .07, 'sine', .06), hit: () => tone(300, 70, 0, .4, 'sawtooth', .05),
    fire: () => { tone(420, 90, 0, .22, 'triangle', .11); noise(.12, 900, .05); }, boom: () => { tone(150, 40, 0, .5, 'sine', .16); noise(.4, 500, .12); },
    clack: () => { tone(900, 380, 0, .05, 'triangle', .07); noise(.04, 2600, .06); }, clop: () => { tone(260, 140, 0, .09, 'triangle', .1); noise(.06, 1200, .08); }, roll: () => noise(.45, 320, .13), whoosh: () => tone(240, 760, 0, .28, 'sine', .035), bonk: () => { tone(520, 190, 0, .13, 'square', .045); noise(.06, 1500, .07); },
    stomp: () => { tone(130, 38, 0, .4, 'sine', .2); noise(.25, 420, .17); }, zap: () => [0, .07, .14, .2].forEach((a, i) => tone(1700 - i * 250, 240, a, .09, 'sawtooth', .035)), magic: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, f * 1.01, i * .075, .22, 'sine', .04)), check: () => { tone(740, 740, 0, .12, 'square', .03); tone(740, 740, .16, .2, 'square', .03); },
    drum: () => { for (let i = 0; i < 14; i++) tone(95 + i * 2, 55, i * .105, .09, 'triangle', .05 + i * .006); }, cheer: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * .12, .26, 'triangle', .065)), firework: () => { tone(300, 1300, 0, .2, 'sine', .025); noise(.35, 1800, .05); }, star: () => { tone(1047, 1047, 0, .08, 'triangle', .06); tone(1568, 1568, .08, .2, 'triangle', .06); },
    flip: () => tone(420, 560, 0, .06, 'triangle', .05), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * .11, .28, 'triangle', .07))
  };
  // 배경음악: 숫자는 음 높이(0이 도), 점은 쉼
  const SONGS = {
    run: { beat: .17, low: [0, 0, 5, 7], notes: ['4.7.C.7.9.7.4..', '5.9.C.9.7.4.0..', '9.C.E.C.9.7.5..', 'B.D.G.D.B.9.7..'] },
    room: { beat: .34, low: [0, 9, 5, 7], notes: ['4...7...9.7.4...', '0...4...7...4...', '5...9...C...9...', '7...B...D...7...'] }
  };
  const STEP = { 0: 0, 2: 2, 4: 4, 5: 5, 7: 7, 9: 9, B: 11, C: 12, D: 14, E: 16, G: 19 };
  let song = null, songTimer = 0, songAt = 0, songNo = 0, music = true;
  const pitch = n => 261.63 * 2 ** (n / 12);
  function playSong() {
    if (!song || !ctx) return;
    while (songAt < ctx.currentTime + .4) {
      const bar = Math.floor(songNo / 16) % 4, k = songNo % 16, s = song.notes[bar][k], w = Math.max(0, songAt - ctx.currentTime);
      if (s && s !== '.') tone(pitch(STEP[s]), pitch(STEP[s]), w, song.beat * 1.7, 'triangle', .028);
      if (k % 8 === 0) tone(pitch(song.low[bar] - 12), pitch(song.low[bar] - 12), w, song.beat * 3.5, 'sine', .05);
      songNo++; songAt += song.beat;
    }
  }
  const wake = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  return {
    set on(v) { on = v; }, get on() { return on; }, set musicOn(v) { music = v; if (!v) this.song(null); }, get musicOn() { return music; },
    song(name) {
      clearInterval(songTimer); song = null; if (!name || !music) return;
      try { wake(); song = SONGS[name]; songNo = 0; songAt = ctx.currentTime + .15; playSong(); songTimer = setInterval(playSong, 150); } catch {}
    },
    play(name) { if (!on) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); LIST[name](); } catch {} }
  };
})();

(() => {
  const { load, save, on, screen, tile, page, clear, earn, say } = App;
  const pick = l => l[Math.floor(Math.random() * l.length)];
  const short = n => n.replace('초등학교', '초');
  Sfx.on = load('sfx', true); Sfx.musicOn = load('music', true);
  on('show', n => Sfx.song({ run: 'run', game: 'run', cannon: 'run', room: 'room' }[n]));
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
  const TABS = [['go', '🗺️', '탐험'], ['play', '🎮', '놀이'], ['book', '📚', '도감'], ...(FEATURES.sport ? [['sport', '⚽', '스포츠']] : []), ['me', '🏅', '내 건빵']], tabs = document.createElement('nav');
  tabs.id = 'tabs'; $('home').append(tabs);
  let tab = 'go';
  function showTab(id) {
    tab = id; [...tabs.children].forEach((b, i) => { const me = TABS[i][0] === id; b.classList.toggle('on', me); b.setAttribute('aria-pressed', me); });
    [...$('tiles').children, $('start')].forEach(b => { b.hidden = b.dataset.group !== id; });
    $('mine-card').style.display = id === 'go' ? '' : 'none'; $('me-card').hidden = id !== 'me'; emit('tab', id); if (id === 'me') drawMe();
    $('home-in').scrollTop = 0;
  }
  App.retab = () => showTab(tab);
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
  const hop = () => { const g = $('buddy-move'); g.classList.remove('hop'); g.getBoundingClientRect(); g.classList.add('hop'); Sfx.play('jump'); talk(); emit('hop'); };
  $('home-buddy').addEventListener('click', hop); $('bubble').onclick = hop;

  // ── 도감 목록에 작은 사진 붙이기 ──
  const thumbs = load('thumbs15', {}), waiting = {}; const picKey = g => (g.pic || g.wiki).join('|');
  function paintThumbs() { document.querySelectorAll('#guns-list .thumb[data-wiki]').forEach(e => { const u = thumbs[e.dataset.wiki]; e.classList.toggle('fit', bookId === 'guns'); if (u) e.style.backgroundImage = 'url("' + u.replace(/"/g, '%22') + '")'; }); }
  const loadThumbs = id => waiting[id] ||= (async () => {
    const by = {}; BOOKS[id].items.forEach(g => { const [l, n] = g.pic || g.wiki; if (!(l + '|' + n in thumbs)) (by[l] ||= new Set()).add(n); });
    for (const l in by) { const all = [...by[l]]; for (let i = 0; i < all.length; i += 50) {
      const names = all.slice(i, i + 50), res = await fetch('https://' + l + '.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', redirects: 1, prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 330, pilimit: 50, pilicense: 'free', titles: names.join('|') })), q = (await res.json()).query;
      const to = {}; [...(q.normalized || []), ...(q.redirects || [])].forEach(r => { to[r.from] = r.to; }); const pic = {}; q.pages.forEach(p => { pic[p.title] = p.thumbnail ? p.thumbnail.source : ''; });
      names.forEach(n => { let x = n; for (let k = 0; k < 3 && to[x]; k++) x = to[x]; thumbs[l + '|' + n] = pic[x] || ''; });
    } }
    save('thumbs15', thumbs);
  })().catch(e => { waiting[id] = null; throw e; });
  App.photos = async id => { await loadThumbs(id); return BOOKS[id].items.map(g => [g, thumbs[picKey(g)]]).filter(x => x[1]); };
  on('book', id => { paintThumbs(); if (!BOOKS[id].items[0].flag) loadThumbs(id).then(paintThumbs, () => {}); });
  $('gun-body').addEventListener('click', e => { if (!e.target.matches('#gun-photo img')) return; const z = document.createElement('div'), i = new Image(); z.id = 'zoom-photo'; i.src = e.target.src; i.alt = e.target.alt; z.append(i); z.onclick = () => z.remove(); document.body.append(z); });
  on('show', () => { const z = $('zoom-photo'); if (z) z.remove(); });

  // ── 세계 나라 도감 ──
  const LANDS = ['아시아', '유럽', '북아메리카', '남아메리카', '아프리카', '오세아니아'];
  BOOKS.world = { title: '세계 나라 도감', thing: '나라', items: WORLD, stories: WORLD_STORIES, head: true, safe: '말과 문화가 달라도 모두 지구에 같이 사는 친구야!',
    order: (a, b) => LANDS.indexOf(a.type) - LANDS.indexOf(b.type) || (a.name === '대한민국' ? -1 : b.name === '대한민국' ? 1 : a.name.localeCompare(b.name, 'ko')), sub: g => '수도 ' + g.capital,
    rows: g => [['수도', g.capital], ['대륙', g.type], ['쓰는 말', g.lang], ['인사말', '"' + g.hello + '"']],
    quiz: items => mix(items).slice(0, 10).map((g, i) => {
      const others = f => mix([...new Set(items.filter(o => o !== g).map(f))]).filter(v => v !== f(g)).slice(0, 3), why = g.flag + ' ' + g.name + ': 수도는 ' + g.capital + '. ' + g.fact;
      if (i % 3 === 1 && g.capital !== g.name && g.name !== '이스라엘') return [g.flag + ' ' + g.name + '의 수도는?', [g.capital, ...others(o => o.capital)], why];
      if (i % 3 === 2) return [g.flag + ' ' + g.name + '은(는) 어느 대륙에 있을까?', [g.type, ...mix(LANDS.filter(l => l !== g.type)).slice(0, 3)], why];
      return [g.flag + ' 이 국기는 어느 나라일까?', [g.name, ...others(o => o.name)], why];
    }) };
  if (FEATURES.world) tile('🌍', '세계 나라', () => go('book:world'), 'book', 4, WORLD.length + '개 나라와 국기');

  // ── 건빵 달리기 ──
  if (FEATURES.run) {
    screen('run', '건빵 달리기', '<canvas id="run" aria-label="건빵이 장애물을 뛰어넘는 게임"></canvas>', null); Run.init($('run'));
    on('show', n => n === 'run' ? Run.open() : Run.close()); tile('🏃', '건빵 달리기', () => go('run'), 'play', 4, '3D로 쌩쌩! 세 갈래 길');
  }

  // ── 짝 맞추기 ──
  if (FEATURES.match) { screen('match', '짝 맞추기', '<div id="match-page" class="page"></div>', chooseMatch); tile('🃏', '짝 맞추기', () => go('match'), 'play', 3, '기억력 놀이'); }
  function chooseMatch() {
    const body = clear(page('match')), box = add('div', '', 'box', body); if (App.cover) App.cover(body, 'match'); add('h3', '같은 그림 두 장을 찾아봐!', '', box); add('p', '몇 번 만에 다 찾을 수 있을까?', '', box);
    [['쉬움', 6, 3, 2], ['보통', 8, 4, 4], ['어려움', 12, 4, 6]].forEach(([name, n, cols, prize]) => { const best = load('match-' + n, 0); add('button', name + ' · 카드 ' + n * 2 + '장' + (best ? ' (최고 ' + best + '번)' : ''), 'big', body).onclick = () => playMatch(name, n, cols, prize); });
  }
  function playMatch(name, n, cols, prize) {
    const sets = [['동물', '🐶🐱🐰🦊🐻🐼🐯🦁🐸🐵🐧🦉🦄🐝'], ['음식', '🍎🍌🍇🍓🍉🍕🍔🍜🍩🍦🍙🥕🌽🥐'], ['탈것', '🚗🚌🚒🚑🚓🚜🚲🚂🚀🚁🚢🚤🛴🚚'], ['학교', '📚✏️🎒📏🎨🔬⚽🎵🏫🔔🧮📐🧪🎻']], [theme, chars] = pick(sets);
    const faces = mix([...new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(chars)].map(s => s.segment)).slice(0, n), cards = mix([...faces, ...faces]), body = clear(page('match'));
    const info = add('p', '', '', body), grid = add('div', '', '', body); info.style.textAlign = 'center'; grid.id = 'match-grid'; grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    let open = [], tries = 0, found = 0, busy = false; const tell = () => { info.textContent = theme + ' · ' + tries + '번 뒤집음 · 찾은 짝 ' + found + ' / ' + n; }; tell();
    cards.forEach((f, i) => { const b = add('button', '', '', grid); b.setAttribute('aria-label', '카드 ' + (i + 1)); b.innerHTML = '<span><i>⭐</i><i></i></span>'; const back = b.querySelector('i:last-child'); b.dataset.f = f; b.onclick = () => {
      if (busy || b.classList.contains('up')) return; b.classList.add('up'); back.textContent = f; b.setAttribute('aria-label', f); Sfx.play('flip'); open.push(b); if (open.length < 2) return;
      tries++; const [x, y] = open; open = [];
      if (x.dataset.f === y.dataset.f) { found++; x.classList.add('done'); y.classList.add('done'); Sfx.play('ding'); tell(); if (found === n) setTimeout(end, 500); }
      else { busy = true; tell(); setTimeout(() => { [x, y].forEach(c => { c.classList.remove('up'); setTimeout(() => { if (!c.classList.contains('up')) c.querySelector('i:last-child').textContent = ''; }, 260); c.setAttribute('aria-label', '카드'); }); busy = false; }, 850); }
    }; });
    function end() { if (!grid.isConnected) return; const best = load('match-' + n, 0), fresh = !best || tries < best; if (fresh) save('match-' + n, tries); save('match-wins', load('match-wins', 0) + 1); emit('played', 'match'); const b = clear(body), box = add('div', '', 'box', b); add('h3', '다 찾았어! ' + tries + '번 만이야', '', box); add('p', fresh ? '🎉 새 최고 기록!' : '최고 기록은 ' + best + '번이야', '', box); earn(prize, '짝 맞추기'); confetti(); add('button', '한 번 더', 'big', b).onclick = () => playMatch(name, n, cols, prize); add('button', '다른 단계 고르기', 'big soft', b).onclick = chooseMatch; }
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
    ['가장 흔한 이름은 ' + same.map(([n, c]) => short(n) + ' ' + c + '곳').join(', ') + '이야.', '학생이 60명도 안 되는 작은 학교는 ' + have.filter(s => s.students < 60).length.toLocaleString() + '곳이나 돼.', '1,000명이 넘는 큰 학교는 ' + have.filter(s => s.students >= 1000).length + '곳이야.', '100살이 넘은 학교는 ' + all.filter(s => now().getFullYear() - s.year >= 100).length + '곳이야.', '학교 생일이 가장 많은 날은 3월 1일이야. 무려 ' + Object.values(SCHOOL_INFO).flat().filter(x => x && x[3] === '0301').length + '곳!', '이름이 가장 긴 학교는 ' + [...all].sort((a, b) => b.name.length - a.name.length)[0].name + '야.'].forEach(w => add('p', w, '', fun));
  }

  // ── 배지와 레벨 ──
  const num = k => Number(load(k, 0)) || 0, count = k => load(k, []).length, visits = () => Object.values(App.been).reduce((a, b) => a + b.length, 0);
  const MEDALS = [['🥾', '첫 발걸음', '학교 1곳 구경', () => visits() >= 1], ['🎒', '학교 박사', '학교 50곳 구경', () => visits() >= 50], ['🗺️', '지도 정복자', '30개 지역 정복', () => Object.keys(App.been).length >= 30], ['⭐', '별사탕 부자', '모두 200개 모으기', () => App.total >= 200], ['🌟', '별사탕 왕', '모두 1,000개 모으기', () => App.total >= 1000], ['🧠', '퀴즈왕', '상식퀴즈 10점 만점', () => num('quiz-best') >= 10], ['🎖️', '총 박사', '아는 총 50가지', () => count('guns-known') >= 50], ['🪖', '탈것 박사', '아는 탈것 30가지', () => count('army-known') >= 30], ['🌍', '세계 여행가', '아는 나라 30곳', () => count('world-known') >= 30], ['🚩', '국기왕', '나라 퀴즈 9점', () => num('world-quiz-best') >= 9], ['🚀', '우주 영웅', '우주게임 10,000점', () => num('game-best') >= 10000], ['🏃', '바람돌이 건빵', '달리기 500m', () => num('run-best') >= 500], ['🃏', '기억력 천재', '짝 맞추기 어려움을 20번 안에', () => num('match-12') && num('match-12') <= 20], ['🔥', '감이 좋아', '더 많은 학교 7번 연속', () => num('more-best') >= 7], ['📅', '꾸준함', '오늘의 도전 7일', () => App.days.length >= 7], ['👑', '멋쟁이', '꾸미기 물건 6개', () => App.owned.length >= 6], ['📷', '사진 탐정', '사진 퀴즈 9점', () => num('photo-guns') >= 9 || num('photo-army') >= 9], ['🛋️', '집 꾸미기 왕', '방에 물건 8개', () => count('room-have') >= 8], ['💥', '명사수', '대장 건빵 이기기', () => num('cannon-win3') >= 1], ['🧭', '대포 여행가', '대포 여행 10곳 통과', () => load('cannon-trip', []).filter(Boolean).length >= 10], ['🧮', '계산왕', '계산 로켓으로 달에 5번 도착', () => num('calc-moon') >= 5], ['✈️', '전투기 박사', '아는 전투기 30대', () => count('jets-known') >= 30], ['🎴', '하늘의 왕', '전투기 카드 대결 5번 이기기', () => num('jet-win') >= 5], ['♟️', '체스 새싹', '체스 말 6가지 모두 배우기', () => Object.values(load('chess-learn', {})).filter(n => n >= 2).length >= 6], ['👑', '체스 챔피언', '체스에서 건빵 군인이나 별 장군 이기기', () => { const w = load('chess-wins', {}); return !!(w[3] || w[4]); }], ['🏟️', '만능 스포츠맨', '스포츠 6종목 모두 한 번씩 이기기', () => Object.values(load('sport-wins', {})).filter(l => l.some(n => n)).length >= 6], ['🇰🇷', '국가대표', '국가대표 난이도에서 3종목 이기기', () => Object.values(load('sport-wins', {})).filter(l => l[2]).length >= 3], ['🏆', '컵의 주인', '스포츠 컵 대회 우승하기', () => Object.values(load('sport-cups', {})).some(n => n)], ['🛩️', '하늘의 조종사', '전투기 조종사 세 코스에서 모두 🥇', () => { const m = load('fly-medal', {}); return ['river', 'peak', 'dokdo'].every(k => m[k] >= 3); }], ['🧑‍✈️', '시험 비행사', '전투기 10대로 비행 성공하기', () => count('fly-used') >= 10], ['🌟', '인물 친구', '인물 10명 만나기', () => count('people-met') >= 10], ['📜', '역사 박사', '인물 카드 30장 모으기', () => count('people-cards') >= 30], ['🕵️', '명탐정', '누구일까? 놀이에서 15점', () => num('people-guess') >= 15], ['📋', '미션왕', '하루 미션 모두 하기 7번', () => num('mission-all') >= 7]];
  let medals = load('badges', []);
  function checkMedals() { if (!FEATURES.badge) return; const fresh = MEDALS.filter(m => !medals.includes(m[1]) && m[3]()); if (!fresh.length) return; medals.push(...fresh.map(m => m[1])); save('badges', medals); setTimeout(() => { say('🏅 새 배지! ' + fresh.map(m => m[1]).join(', ')); confetti(); }, 1900); }
  if (FEATURES.badge) { screen('badge', '내 배지', '<div id="badge-page" class="page"></div>', () => { const b = clear(page('badge')); add('p', medals.length + ' / ' + MEDALS.length + '개 모았어!', '', b).style.textAlign = 'center'; const g = add('div', '', 'medals', b); MEDALS.forEach(([i, n, how]) => { const got = medals.includes(n), m = add('div', '', got ? 'on' : '', g); add('i', i, '', m); add('b', n, '', m); m.append(how); }); }); tile('🏅', '내 배지', () => go('badge'), 'me', 3, MEDALS.length + '개 모으기'); }
  const card = document.createElement('div'); card.id = 'me-card'; card.hidden = true; $('tiles').before(card);
  const LV = ['꼬마 건빵', '씩씩한 건빵', '똑똑한 건빵', '용감한 건빵', '탐험가 건빵', '대장 건빵', '전설의 건빵'];
  function drawMe() {
    const lv = 1 + Math.floor(Math.sqrt(App.total / 10)), from = (lv - 1) ** 2 * 10, to = lv ** 2 * 10; card.innerHTML = '';
    add('b', 'Lv.' + lv + ' ' + LV[Math.min(LV.length - 1, Math.floor((lv - 1) / 3))], '', card); add('i', '', '', add('div', '', 'bar', card)).style.width = (App.total - from) / (to - from) * 100 + '%';
    add('p', '다음 레벨까지 별사탕 ' + (to - App.total) + '개 · 지금까지 모은 별사탕 ' + App.total.toLocaleString() + '개', '', card);
    const sw = (name, now, set) => { const l = add('label', name, '', card), c = document.createElement('input'); c.type = 'checkbox'; c.checked = now; c.onchange = () => { set(c.checked); Sfx.play('ding'); }; l.append(c); };
    sw('🔊 버튼 소리', Sfx.on, v => { Sfx.on = v; save('sfx', v); }); sw('🎵 게임 배경음악', Sfx.musicOn, v => { Sfx.musicOn = v; save('music', v); }); if (FEATURES.rest) sw('👀 30분마다 눈 쉬기 알림', load('rest', true), v => save('rest', v)); sw('🧊 3D 화면', load('world-3d', true), v => { save('world-3d', v); emit('3d'); }); emit('mecard', card);
  }

  on('earn', checkMedals); on('show', name => { if (name === 'home') { drawScene(); talk(); showTab(tab); checkMedals(); } });
  drawScene(); talk(); showTab('go'); checkMedals();
})();
