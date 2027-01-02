// 건빵의 방, 사진 보고 맞히기
(() => {
  const { load, save, on, screen, tile, page, clear, earn, spend, say } = App, pick = l => l[Math.floor(Math.random() * l.length)];

  // ── 건빵의 방 ──
  // ★ 방에 놓는 물건: [이름, 별사탕 값, 처음 자리 [가로, 세로], 자리 종류(wall은 벽, floor는 바닥, rug는 맨 아래), 그림]. 그림의 0,0은 바닥 가운데예요
  const L = 'stroke="#3a2f55" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  const THINGS = {
    bed: ['침대', 0, [78, 292], 'floor', `<rect x="-58" y="-62" width="14" height="62" rx="6" fill="#a8692f" ${L}/><rect x="-50" y="-30" width="104" height="24" rx="8" fill="#fff" ${L}/><rect x="-14" y="-36" width="70" height="30" rx="10" fill="#6fa8ff" ${L}/><path d="M4 -34v26M24 -34v26M42 -34v26" stroke="#ffffff88" stroke-width="4"/><rect x="-44" y="-44" width="30" height="16" rx="7" fill="#ffe9c4" ${L}/><rect x="46" y="-34" width="12" height="34" rx="5" fill="#a8692f" ${L}/>`],
    rug: ['별 깔개', 5, [190, 352], 'rug', `<ellipse rx="86" ry="26" fill="#ff9ebb" ${L}/><ellipse rx="66" ry="18" fill="#ffd9e2"/><path d="M0 -13l5 8 12 1-9 7 3 9-11-5-11 5 3-9-9-7 12-1Z" fill="#ffd35c" ${L}/>`],
    poster: ['우주 그림', 5, [232, 118], 'wall', `<rect x="-26" y="-34" width="52" height="68" rx="4" fill="#25316b" ${L}/><circle cx="-12" cy="-20" r="2" fill="#fff"/><circle cx="14" cy="-8" r="2" fill="#fff"/><circle cx="-14" cy="14" r="2" fill="#fff"/><path d="M0 -24q11 14 6 34h-12q-5-20 6-34Z" fill="#fff" ${L}/><circle cy="-6" r="4" fill="#6fa8ff"/><path d="M-4 12l4 12 4-12Z" fill="#ffb13c"/>`],
    clock: ['고양이 시계', 8, [168, 82], 'wall', `<path d="M-17 -12l-1 -15 12 7M17 -12l1 -15-12 7" fill="#ffb13c" ${L}/><circle r="20" fill="#ffb13c" ${L}/><circle r="13" fill="#fff"/><path d="M0 -8V0l6 4" fill="none" ${L}/>`],
    lights: ['반짝 전구', 12, [180, 28], 'wall', `<path d="M-170 -10Q-85 26 0 0Q85 26 170 -10" fill="none" stroke="#3a2f55" stroke-width="2.5"/>` + [-140, -100, -60, -20, 20, 60, 100, 140].map((x, i) => `<circle class="twinkle" style="animation-delay:-${i * .4}s" cx="${x}" cy="${[7, 12, 12, 7][i % 4] + 3}" r="7" fill="${['#ff6b6b', '#ffd35c', '#4fc47a', '#6fa8ff'][i % 4]}"/>`).join('')],
    plant: ['화분', 10, [330, 296], 'floor', `<path d="M0 -26Q-26 -40 -20 -66Q-2 -58 0 -30Q4 -66 24 -62Q24 -40 0 -26Z" fill="#4dab57" ${L}/><path d="M-15 -26h30l-4 26h-22Z" fill="#d9634c" ${L}/>`],
    lamp: ['달 조명', 15, [156, 286], 'floor', `<path d="M0 0V-62" fill="none" stroke="#3a2f55" stroke-width="5"/><ellipse rx="16" ry="5" fill="#8a96c2" ${L}/><circle class="glow" cy="-72" r="30" fill="#ffe27a" opacity=".35"/><path d="M8 -92A21 21 0 1 0 14 -56A17 17 0 0 1 8 -92Z" fill="#ffe27a" ${L}/>`],
    shelf: ['책장', 20, [284, 282], 'floor', `<rect x="-32" y="-104" width="64" height="104" rx="5" fill="#a8692f" ${L}/><path d="M-26 -98h52v26h-52ZM-26 -66h52v26h-52ZM-26 -34h52v26h-52Z" fill="#6e4219"/>` + [[-24, -74, '#ff6b6b'], [-15, -74, '#ffd35c'], [-6, -74, '#6fa8ff'], [6, -74, '#4fc47a'], [-22, -42, '#c9a2ff'], [-12, -42, '#ff9ebb'], [10, -42, '#ffd35c'], [-18, -10, '#6fa8ff'], [0, -10, '#ff6b6b'], [10, -10, '#4fc47a']].map(([x, y, f]) => `<rect x="${x}" y="${y - 20}" width="8" height="22" rx="1.5" fill="${f}"/>`).join('')],
    fish: ['어항', 25, [212, 296], 'floor', `<rect x="-24" y="-20" width="48" height="20" rx="4" fill="#c98f45" ${L}/><circle cy="-42" r="24" fill="#bfe8ff" ${L}/><path d="M-20 -46Q0 -40 20 -46A21 21 0 0 1 -20 -46Z" fill="#6fc3f0"/><g class="swim"><path d="M-9 -36q9 -9 18 0q-9 9-18 0ZM-9 -36l-7 -5v10Z" fill="#ff8a3c"/><circle cx="4" cy="-37" r="1.5"/></g>`],
    tank: ['장난감 탱크', 30, [306, 344], 'floor', `<rect x="-34" y="-16" width="68" height="16" rx="8" fill="#3a4a35" ${L}/>` + [-24, -8, 8, 24].map(x => `<circle cx="${x}" cy="-8" r="5" fill="#93a585"/>`).join('') + `<path d="M-28 -16l6 -12h44l6 12Z" fill="#6b8259" ${L}/><path d="M-12 -28v-12h24v12ZM12 -36h34v5h-34Z" fill="#7f9869" ${L}/><path d="M0 -38l1.5 3 3.5.5-2.5 2.5.5 3.5-3-1.5-3 1.5.5-3.5-2.5-2.5 3.5-.5Z" fill="#ffd35c"/>`],
    globe: ['지구본', 30, [124, 314], 'floor', `<ellipse rx="16" ry="5" fill="#a8692f" ${L}/><path d="M0 -2v-12" fill="none" stroke="#a8692f" stroke-width="5"/><circle cy="-34" r="20" fill="#6fc3f0" ${L}/><path d="M-14 -44q10 -8 14 0t-6 10q-12 2-8-10ZM4 -34q10 -4 12 4t-10 8q-6-6-2-12Z" fill="#6cc070"/>`],
    robot: ['로봇 친구', 45, [36, 356], 'floor', `<path d="M-12 0v-12M12 0v-12" fill="none" stroke="#3a2f55" stroke-width="6"/><rect x="-22" y="-46" width="44" height="36" rx="8" fill="#c3cbe0" ${L}/><rect x="-17" y="-76" width="34" height="28" rx="8" fill="#e3e8f5" ${L}/><path d="M0 -76v-9" ${L}/><circle class="twinkle" cy="-88" r="4" fill="#ff6b6b"/><circle cx="-7" cy="-63" r="4" fill="#4fc47a"/><circle cx="7" cy="-63" r="4" fill="#4fc47a"/><path d="M-6 -54h12" ${L}/><circle cy="-29" r="6" fill="#ffd35c"/>`],
    castle: ['미끄럼 성', 70, [262, 358], 'floor', `<path d="M-46 0v-62h32v62ZM-50 -62l20 -26 20 26Z" fill="#ff9ebb" ${L}/><path d="M-14 -52h24q10 0 16 14l22 32q4 6-6 6h-16l-20 -34h-20Z" fill="#ffd35c" ${L}/><path d="M-37 0v-22a7 7 0 0 1 14 0v22Z" fill="#8a3f5c"/><rect x="-36" y="-50" width="12" height="12" rx="3" fill="#fff" ${L}/><path d="M-30 -88v-14l14 6-14 6" fill="#6fa8ff" ${L}/>`],
    ball: ['축구공', 10, [222, 372], 'floor', `<circle cy="-16" r="16" fill="#fff" ${L}/><path d="M0 -23l7 5-3 8h-8l-3-8Z" fill="#22305c"/><path d="M0 -23v-8M7 -18l8 -3M4 -10l5 7M-4 -10l-5 7M-7 -18l-8 -3" ${L}/>`],
    dino: ['공룡 친구', 55, [336, 372], 'floor', `<path d="M-18 0v-12q-14 -4 -20 -2 8 -18 20 -20 0 -12 8 -14-4 -24 16 -24 20 0 18 18 0 8-12 10 10 20 4 44h-10v-8h-12v8Z" fill="#5fbf62" ${L}/><circle cx="10" cy="-58" r="3" fill="#22305c"/><path d="M-6 -66l-8 -6-1 10M-12 -50l-10 -4 1 10" fill="#ffb13c" ${L}/>`],
    plane: ['보라매 모형', 60, [60, 372], 'floor', `<path d="M0 0v-24" ${L} fill="none"/><ellipse rx="18" ry="5" fill="#22305c"/><path d="M-40 -30L30 -44l12 4-10 6L-4 -24l-10 12h-8l4 -12-16 2Z" fill="#8492a8" ${L}/><path d="M-34 -32l-8 -14h8l12 12" fill="#6b7891" ${L}/>`],
    piano: ['피아노', 90, [100, 350], 'floor', `<path d="M-42 0v-24M42 0v-24" fill="none" stroke="#3a2f55" stroke-width="6"/><rect x="-48" y="-72" width="96" height="34" rx="6" fill="#5b3a86" ${L}/><rect x="-50" y="-40" width="100" height="18" rx="3" fill="#fff" ${L}/><path d="M-38 -40v18M-26 -40v18M-14 -40v18M-2 -40v18M10 -40v18M22 -40v18M34 -40v18" stroke="#3a2f55" stroke-width="1.5"/><path d="M-32 -40v10M-20 -40v10M4 -40v10M16 -40v10M28 -40v10" stroke="#3a2f55" stroke-width="5"/>`]
  };
  const WALLS = [['하늘', '#bfe3ff', '#a7d3f5', '#d9a765', 0], ['딸기 우유', '#ffd9e2', '#ffc6d4', '#c98f6a', 15], ['민트', '#c9f0dc', '#b2e4ca', '#d9b27a', 15], ['우주', '#2c3773', '#3a4688', '#6b5aa8', 30]];
  let have = load('room-have', ['bed']), put = load('room-put', { bed: THINGS.bed[2] }), walls = load('room-walls', [0]), wall = load('room-wall', 0), dark = false, busy = false;
  const keep = () => { save('room-have', have); save('room-put', put); save('room-walls', walls); save('room-wall', wall); };

  if (FEATURES.room) {
    screen('room', '건빵의 방', '<div id="room-page" class="page"></div>', drawRoom); tile('🛋️', '건빵의 방', () => go('room'), 'me', 5, '꾸미고 놀아주기');
  }
  // 3D 방: 그림 방 위에 덮어요. 안 되는 휴대폰은 그림 방 그대로
  const room3 = typeof World3D !== 'undefined' && World3D.panel ? World3D.panel('room', 'room3') : null, G3 = { THINGS, WALLS, turn: 0, held: '', jet: (typeof JETS !== 'undefined' && JETS.find(j => j.name.startsWith('KF-21'))) || { name: 'KF-21 보라매', type: '4.5세대', len: 16.9, span: 11.2, engines: 2, rok: '개발' }, get put() { return put; }, get wall() { return wall; }, get dark() { return dark; } };
  on('show', n => { if (n !== 'room' && room3) room3.close(); });
  if (room3) {
    const el = room3.el; let down = null;
    el.addEventListener('touchstart', e => { if (room3.on && G3.pick) { const t = e.touches[0], id = G3.pick(...room3.at(t)); if (id && id !== 'buddy') e.preventDefault(); } }, { passive: false });
    el.onpointerdown = e => { if (!room3.on || !G3.pick) return; const p = room3.at(e), id = G3.pick(...p); down = { id, x: e.clientX, y: e.clientY, turn: G3.turn, moved: false, grab: null, n: e.pointerId }; if (id && id !== 'buddy') { const s = G3.spot(...p, THINGS[id][3]); if (s && put[id]) down.grab = [put[id][0] - s[0], put[id][1] - s[1]]; } };
    addEventListener('pointermove', e => { if (!down || e.pointerId !== down.n) return; const dx = e.clientX - down.x; if (Math.hypot(dx, e.clientY - down.y) > 6) down.moved = true; if (!down.moved) return; if (down.grab) { const kind = THINGS[down.id][3], s = G3.spot(...room3.at(e), kind), range = kind === 'wall' ? [20, 210] : kind === 'rug' ? [290, 380] : [272, 392]; if (!s) return; G3.held = down.id; put[down.id] = [Math.round(Math.max(20, Math.min(340, s[0] + down.grab[0]))), Math.round(Math.max(range[0], Math.min(range[1], s[1] + down.grab[1])))]; } else G3.turn = Math.max(-.55, Math.min(.55, down.turn - dx * .006)); });
    const up = e => { if (!down || e.pointerId !== down.n) return; const d = down; down = null; if (G3.held) { G3.held = ''; keep(); Sfx.play('land'); } else if (!d.moved && e.type === 'pointerup') { if (d.id === 'buddy') petting(); else if (d.id) touch(d.id); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  const shotOf = b => { const u = room3 && World3D.shot && World3D.want() && World3D.shot('room', b.dataset.id), s = b.querySelector('svg'); if (!u || !s) return; const i = new Image(); i.className = 'shot'; i.alt = ''; i.src = u; s.replaceWith(i); };
  const petting = () => react('😊', ['헤헤 간지러워!', '나랑 놀아줘서 고마워', '오늘 기분 최고야!', '같이 있으니까 좋다'], 'pet');
  function drawRoom() {
    const body = clear(page('room')), box = add('div', '', '', body); box.id = 'room-box'; const h = new Date().getHours(), night = h >= 19 || h < 6, W = WALLS[wall];
    box.innerHTML = `<svg id="room" viewBox="0 0 360 400" role="img" aria-label="건빵의 방"><rect width="360" height="250" fill="${W[1]}"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 60 + 15}" width="30" height="250" fill="${W[2]}"/>`).join('')}<rect y="250" width="360" height="150" fill="${W[3]}"/><path d="M0 285H360M0 325H360M0 365H360M70 250v35M200 250v35M310 250v35M130 285v40M260 285v40M50 325v40M190 325v40M320 325v40M110 365v35M240 365v35" stroke="#0000001f" stroke-width="2"/><rect y="244" width="360" height="9" fill="#fff"/>
      <g transform="translate(76 128)"><rect x="-46" y="-52" width="92" height="96" rx="8" fill="#fff" ${L}/><rect x="-38" y="-44" width="76" height="80" rx="4" fill="${night ? '#25316b' : '#8fd0f7'}"/>${night ? '<circle cx="14" cy="-18" r="11" fill="#fff3c0"/><circle class="twinkle" cx="-20" cy="-24" r="2" fill="#fff"/><circle cx="-10" cy="4" r="1.5" fill="#fff"/>' : '<circle cx="16" cy="-20" r="11" fill="#ffe27a"/><path d="M-30 8q4-12 14-7 6-10 16-1 10-1 9 8Z" fill="#fff"/>'}<path d="M0 -44v80M-38 -4h76" stroke="#fff" stroke-width="5"/></g>
      <g id="room-things"></g><g id="room-buddy" transform="translate(190 330)"><ellipse cy="26" rx="26" ry="6" fill="#0002"/><g id="room-hop"><g transform="scale(1.7)"><g id="room-body"></g></g></g></g><g id="room-fx"></g><rect id="room-dark" width="360" height="400" fill="#0b1236" opacity="${dark ? .62 : 0}" pointer-events="none"/></svg>`;
    App.drawBuddy($('room-body'), App.wearing, false);
    const layer = $('room-things'), svg = $('room');
    const sort = () => Object.keys(put).filter(id => THINGS[id]).sort((a, b) => rank(a) - rank(b)).forEach(id => { const g = layer.querySelector(`[data-id="${id}"]`); if (g) layer.append(g); }), rank = id => ({ wall: 0, rug: 500 }[THINGS[id][3]] ?? 1000 + put[id][1]);
    Object.keys(put).forEach(id => { if (!THINGS[id]) return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.id = id; g.setAttribute('transform', `translate(${put[id]})`); g.innerHTML = THINGS[id][4]; layer.append(g); }); sort();
    // 끌어서 옮기기
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.height * 400]; };
    layer.onpointerdown = e => {
      const g = e.target.closest('[data-id]'); if (!g) return; e.preventDefault(); const id = g.dataset.id, kind = THINGS[id][3], [x0, y0] = at(e), [px, py] = put[id]; let moved = false;
      const range = kind === 'wall' ? [20, 210] : kind === 'rug' ? [290, 380] : [272, 392];
      const move = v => { const [x, y] = at(v); if (Math.hypot(x - x0, y - y0) > 5) moved = true; if (moved) { put[id] = [Math.round(Math.max(20, Math.min(340, px + x - x0))), Math.round(Math.max(range[0], Math.min(range[1], py + y - y0)))]; g.setAttribute('transform', `translate(${put[id]})`); } };
      const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (moved) { keep(); sort(); Sfx.play('land'); } else touch(id); };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    };
    $('room-buddy').onclick = petting; if (room3 && room3.use()) { G3.night = night; box.append(room3.el); if (room3.on) box.classList.add('in3d'); else (World3D.shots && VIEWS3D.shop ? World3D.shots('room', Object.keys(THINGS)) : Promise.resolve()).then(() => { body.querySelectorAll('.shop button[data-id]').forEach(shotOf); room3.show(G3, () => box.classList.add('in3d')); }, () => {}); }
    const row = add('div', '', 'pair', body); row.style.marginBottom = '12px';
    add('button', '🍬 간식 주기 ⭐1', 'big', row).onclick = () => { if (busy) return; if (dark) return say('쉿! 건빵이 자고 있어'); if (spend(1)) { emit('snack'); react('🍬', ['냠냠! 별사탕 최고!', '맛있다! 힘이 솟아!', '꿀꺽! 하나 더 있어?'], 'feed'); } };
    const sleep = add('button', dark ? '☀️ 깨우기' : '🌙 불 끄기', 'big', row); sleep.onclick = () => { dark = !dark; $('room-dark').setAttribute('opacity', dark ? .62 : 0); sleep.textContent = dark ? '☀️ 깨우기' : '🌙 불 끄기'; dark ? react('💤', ['잘 자... 쿨쿨']) : react('☀️', ['잘 잤다! 하암~']); };
    add('p', '물건을 콕 누르면 건빵이 가서 놀아! 끌면 자리를 옮기고, 빈 곳을 옆으로 밀면 방이 돌아가', '', body).style.textAlign = 'center';
    add('h4', '물건 가게 · ⭐ ' + App.stars.toLocaleString(), '', body); const shop = add('div', '', 'shop', body);
    Object.entries(THINGS).forEach(([id, [name, price, spot, , art]]) => {
      const has = have.includes(id), out = !!put[id], b = add('button', '', out ? 'on' : '', shop); b.innerHTML = `<svg viewBox="${id === 'lights' ? '-90 -40 180 90' : id === 'rug' ? '-95 -50 190 100' : THINGS[id][3] === 'wall' ? '-50 -50 100 100' : '-62 -112 124 124'}">${art}</svg>`; b.dataset.id = id; shotOf(b); b.append(name); add('small', out ? '치우기' : has ? '놓기' : '⭐ ' + price, '', b);
      b.onclick = () => { const top = body.scrollTop; if (!has) { if (!spend(price)) return; have.push(id); Sfx.play('win'); } if (out) delete put[id]; else put[id] = [...spot]; keep(); drawRoom(); page('room').scrollTop = has ? top : 0; };
    });
    add('h4', '벽지', '', body); const paper = add('div', '', 'picks', body);
    WALLS.forEach((w, i) => { const has = walls.includes(i), b = add('button', w[0] + (has ? '' : ' ⭐' + w[4]), i === wall ? 'on' : '', paper); b.onclick = () => { if (!has) { if (!spend(w[4])) return; walls.push(i); } wall = i; keep(); drawRoom(); }; });
  }
  function react(icon, words, how) {
    if (busy || !$('room-hop')) return; busy = true; if (room3 && room3.on) { G3.icon = icon; if (how === 'pet') G3.pet(); else if (how === 'feed') G3.feed(); else if (how) G3.touch(how); Sfx.play(icon === '💤' ? 'land' : 'jump'); say(pick(words)); setTimeout(() => { busy = false; }, 900); return; } const g = $('room-hop'), fx = $('room-fx'); g.classList.add('hop'); Sfx.play(icon === '💤' ? 'land' : 'jump');
    fx.innerHTML = [0, 1, 2].map(i => `<text class="rise" style="animation-delay:${i * .15}s" x="${168 + i * 24}" y="${286 - i % 2 * 12}" font-size="22" text-anchor="middle">${icon}</text>`).join(''); say(pick(words));
    setTimeout(() => { busy = false; g.classList.remove('hop'); fx.innerHTML = ''; }, 1300);
  }
  const TOUCH = { ball: ['⚽', ['뻥! 슛 골인!']], dino: ['🦖', ['크아앙! 나는 착한 공룡이야']], plane: ['✈️', ['보라매, 이륙!']], bed: ['💤', ['폭신폭신해!']], fish: ['🐟', ['뻐끔뻐끔, 안녕!']], tank: ['💥', ['부릉부릉, 출동!']], robot: ['🤖', ['삐리삐리, 나는 로봇 친구']], globe: ['🌍', ['빙글! 어느 나라로 갈까?']], piano: ['🎵', ['딩동댕~ 연주 시작!']], shelf: ['📖', ['오늘은 무슨 책을 읽을까?']], plant: ['🌱', ['물 줘서 고마워!']], castle: ['🎉', ['슈웅~ 미끄럼틀!']], clock: ['⏰', null], poster: ['🚀', ['우주로 가자!']], lamp: ['🌙', ['반짝! 방이 환해졌어']], lights: ['✨', ['반짝반짝!']], rug: ['⭐', ['별 위에 앉아볼까?']] };
  function touch(id) { const d = new Date(), [icon, words] = TOUCH[id]; react(icon, words || ['지금은 ' + d.getHours() + '시 ' + d.getMinutes() + '분이야!'], id); if (id === 'piano') Sfx.play('win'); }

  // ── 사진 보고 맞히기 ──
  if (!FEATURES.photo) { App.retab(); return; }
  screen('photo', '사진 보고 맞히기', '<div id="photo-page" class="page"></div>', () => {
    const b = clear(page('photo')), box = add('div', '', 'box', b); if (App.cover) App.cover(b, 'photo'); add('h3', '사진만 보고 이름을 맞혀봐!', '', box); add('p', '한 판에 10문제야. 인터넷이 필요해.', '', box);
    [['guns', '🎖️ 총'], ...(BOOKS.jets ? [['jets', '✈️ 전투기']] : []), ['army', '🪖 탱크·비행기·배']].forEach(([id, name]) => { const best = load('photo-' + id, 0); add('button', name + (best ? ' (최고 ' + best + '점)' : ''), 'big', b).onclick = async () => {
      const wait = add('p', '사진을 가져오는 중...', '', b); wait.style.textAlign = 'center';
      try { const list = await App.photos(id); if (list.length < 10) throw 0; go('quiz'); startQuiz(() => make(id, list), '사진 퀴즈', 'photo-' + id); } catch { wait.textContent = '지금은 사진을 못 가져왔어. 인터넷을 확인해줘'; }
    }; });
  });
  function make(id, list) {  // 같은 종류끼리 보기를 만들어서 조금 헷갈리게. 사진이 같은 것은 빼기
    return mix(list).slice(0, 10).map(([g, url]) => { const near = mix(list.filter(([o, u]) => u !== url && o.type === g.type)), far = mix(list.filter(([o, u]) => u !== url && o.type !== g.type)); return ['이 사진은 무엇일까?', [g.name, ...[...near, ...far].slice(0, 3).map(x => x[0].name)], g.name + ' (' + g.country + ', ' + g.year + '): ' + g.fact + ' 사진 출처는 도감에 있어.', url]; });
  }
  tile('📷', '사진 퀴즈', () => go('photo'), 'play', 6, '보고 이름 맞히기');
  App.retab();
})();
