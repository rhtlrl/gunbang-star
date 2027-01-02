// 추가 기능 모음
// ★ 별로인 기능은 true를 false로 바꾸면 첫 화면에서 사라져요
const FEATURES = {
  army: true,      // 탱크·비행기·배 도감
  where: true,     // 학교 위치 맞히기
  conquest: true,  // 전국 정복 지도
  battle: true,    // 학교 대결
  duel: true,      // 둘이 하는 퀴즈
  daily: true,     // 오늘의 도전
  dress: true,     // 건빵 꾸미기
  myFoe: true,     // 게임에 내가 그린 적 넣기
  mine: true,      // 우리 학교 (급식과 시간표)
  record: true,    // 전국 기록실
  run: true,       // 건빵 달리기
  match: true,     // 짝 맞추기
  more: true,      // 더 많은 학교는?
  world: true,     // 세계 나라 도감
  badge: true,     // 배지 모으기
  room: true,      // 건빵의 방
  photo: true,     // 사진 보고 맞히기
  birth: true,     // 생일이 같은 학교
  cannon: true,    // 별사탕 대포 (둘이서 대결)
  calc: true,      // 계산 로켓
  mission: true,   // 오늘의 미션
  jets: true,      // 전투기 도감, 카드 대결, 경주
  fly: true,       // 3D 전투기 조종사
  chess: true,     // 체스
  sport: true,     // 스포츠 메뉴 (6종목)
  people: true,    // 인물 도감 (연도별·분야별)
  rest: true       // 30분마다 눈 쉬기 알림
};

// ★ 건빵 꾸미기 물건: [자리, 이름, 별사탕 값, 그림]. 그림 가운데가 건빵 한가운데예요
const ITEMS = {
  santa: ['hat', '산타 모자', 0, [['M-15 -14Q-8 -34 14 -30Q6 -26 15 -14Z', '#e0342f', '#8a1a17'], ['M-16 -17h32a3 3 0 0 1 0 6h-32a3 3 0 0 1 0-6Z', '#fff', '#b9c0d4', 1], ['M10 -30a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0Z', '#fff', '#b9c0d4', 1]]],
  cap: ['hat', '야구 모자', 10, [['M-14 -13Q-13 -27 0 -27Q13 -27 14 -13Z', '#2f7fe0', '#1b4c8c'], ['M4 -15h18q2 4-3 4h-15Z', '#1b4c8c']]],
  party: ['hat', '고깔모자', 15, [['M-11 -14L0 -37L11 -14Z', '#ff9ebb', '#8a2346'], ['M-7 -21l12 -5M-9 -17l17 -3', null, '#fff', 2], ['M-3.5 -37a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0Z', '#ffd35c']]],
  beret: ['hat', '군인 베레모', 25, [['M-15 -14Q-19 -27 0 -26Q20 -25 17 -13Q8 -18 -15 -14Z', '#3f5f3a', '#243821'], ['M-9 -21l2 -3l2 3l-2 3Z', '#ffd35c']]],
  crown: ['hat', '왕관', 50, [['M-13 -14V-27L-6 -20L0 -30L6 -20L13 -27V-14Z', '#ffd35c', '#a87a00'], ['M-2 -18a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z', '#e0342f']]],
  bunny: ['hat', '토끼 귀', 20, [['M-10 -14Q-18 -40 -8 -40Q-1 -39 -3 -14ZM10 -14Q18 -40 8 -40Q1 -39 3 -14Z', '#fff', '#b9c0d4'], ['M-8 -17Q-13 -35 -8 -35Q-4 -34 -5 -17ZM8 -17Q13 -35 8 -35Q4 -34 5 -17Z', '#ffb7cc']]],
  headset: ['hat', '헤드폰', 30, [['M-16 -2Q-17 -21 0 -21Q17 -21 16 -2', null, '#39425e', 3], ['M-19 -5h6v11h-6ZM13 -5h6v11h-6Z', '#ff6b8f', '#8a2346']]],
  chef: ['hat', '요리사 모자', 30, [['M-11 -14V-22Q-19 -25 -15 -32Q-10 -37 -5 -33Q0 -41 6 -33Q13 -37 16 -30Q17 -24 11 -22V-14Z', '#fff', '#b9c0d4'], ['M-11 -17h22', null, '#cfd8ea', 1.5]]],
  pirate: ['hat', '해적 모자', 35, [['M-22 -14Q-16 -31 0 -32Q16 -31 22 -14Q10 -19 0 -18Q-10 -19 -22 -14Z', '#2b3145', '#0f1422'], ['M-3.5 -25a3.5 3.5 0 1 1 7 0v3h-7Z', '#fff']]],
  gat: ['hat', '갓', 45, [['M-9 -16L-7 -33Q0 -36 7 -33L9 -16Z', '#262b3c', '#0f1422'], ['M-23 -15a23 4 0 1 0 46 0a23 4 0 1 0-46 0Z', '#1b2030ee', '#0f1422', 1], ['M-9 -18h18', null, '#8a5cff', 1.6]]],
  dinoHat: ['hat', '공룡 모자', 55, [['M-16 -10Q-17 -28 0 -28Q17 -28 16 -10Z', '#5fbf62', '#2f7a3a'], ['M-4 -28l4 -8 4 8Z', '#ffb13c', '#a8641a', 1], ['M-10 -21a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0ZM3 -21a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0Z', '#fff'], ['M-7 -21a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0ZM5 -21a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0Z', '#1b2238'], ['M-12 -10l2.500 4 2.500-4 2.500 4 2.500-4 2.500 4 2.500-4 2.500 4 2.500-4Z', '#fff']]],
  helmet: ['hat', '우주 헬멧', 60, [['M-23 0a23 23 0 1 0 46 0a23 23 0 1 0-46 0Z', '#bfe3ff44', '#c9d2e6', 2.5], ['M-14 -12q5 -6 11 -7', null, '#ffffffcc', 2.5]]],
  round: ['eyes', '동그란 안경', 10, [['M-9.5 -2a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0ZM.5 -2a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0Z', '#ffffff55', '#2b3a67', 1.6]]],
  sun: ['eyes', '선글라스', 20, [['M-11 -6h22v3q-1 6-6 6q-4 0-5 -5q-1 5-5 5q-5 0-6 -6Z', '#1b2238', '#000', 1], ['M-8 -4l3 0M3 -4l3 0', null, '#ffffff99', 1.3]]],
  star: ['eyes', '별 안경', 30, [['M-5 -8l1.8 3.600l4 .600l-2.9 2.800l.7 4l-3.6-1.900l-3.6 1.900l.7-4l-2.9-2.800l4-.600ZM5 -8l1.8 3.600l4 .600l-2.9 2.800l.7 4l-3.6-1.900l-3.6 1.900l.7-4l-2.9-2.800l4-.600Z', '#ffd35ccc', '#a87a00', 1]]],
  heart: ['eyes', '하트 안경', 20, [['M-5.5 3.500Q-12 -2 -9 -5.500Q-6.500 -7 -5.500 -4.500Q-4.500 -7 -2 -5.500Q1 -2 -5.500 3.500ZM5.500 3.500Q-1 -2 2 -5.500Q4.500 -7 5.500 -4.500Q6.500 -7 9 -5.500Q12 -2 5.500 3.500Z', '#ff5f8fdd', '#8a2346', 1]]],
  hero: ['eyes', '히어로 가면', 25, [['M-13 -5Q-6 -9 0 -4Q6 -9 13 -5L11 2Q5 4 0 -1Q-5 4 -11 2Z', '#2a5cd6', '#16357f', 1], ['M-7.500 -2a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0ZM2.900 -2a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0Z', '#fff']]],
  ski: ['eyes', '스키 고글', 30, [['M-12 -7h24a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-24a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3Z', '#fff', '#8a96b8', 1], ['M-10 -5h20v5h-20Z', '#ff8a3c'], ['M-8 -1l5 -3', null, '#ffe1b0', 1.4]]],
  bag: ['cape', '책가방', 15, [['M-20 -9h6v20h-6a3 3 0 0 1-3-3v-14a3 3 0 0 1 3-3ZM20 -9h-6v20h6a3 3 0 0 0 3-3v-14a3 3 0 0 0-3-3Z', '#e0523c', '#8a2a1a']]],
  red: ['cape', '빨간 망토', 20, [['M-13 -12L-25 20Q0 28 25 20L13 -12Z', '#e0342f', '#8a1a17']]],
  blue: ['cape', '파란 망토', 20, [['M-13 -12L-25 20Q0 28 25 20L13 -12Z', '#2f7fe0', '#1b4c8c']]],
  wings: ['cape', '천사 날개', 40, [['M-13 -4Q-34 -24 -36 2Q-33 12 -13 8ZM13 -4Q34 -24 36 2Q33 12 13 8Z', '#fff', '#b9c0d4']]],
  butterfly: ['cape', '나비 날개', 40, [['M-13 -2Q-22 -26 -36 -16Q-38 -2 -13 2Q-34 6 -28 17Q-18 20 -13 6ZM13 -2Q22 -26 36 -16Q38 -2 13 2Q34 6 28 17Q18 20 13 6Z', '#ff8a3c', '#a8481a'], ['M-29 -11a4 4 0 1 0 8 0a4 4 0 1 0-8 0ZM21 -11a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z', '#ffd35c']]],
  rainbow: ['cape', '무지개 망토', 45, [['M-13 -12L-25 20Q0 28 25 20L13 -12Z', '#ff5f5f', '#8a2346'], ['M-16 -4L-25 20Q0 28 25 20L16 -4Z', '#ffe45a'], ['M-19 5L-25 20Q0 28 25 20L19 5Z', '#5fd07a'], ['M-22 13L-25 20Q0 28 25 20L22 13Z', '#5fa8ff']]],
  jetpack: ['cape', '제트팩', 60, [['M-22 -10a4 4 0 0 1 8 0v18h-8ZM14 -10a4 4 0 0 1 8 0v18h-8Z', '#c9d2e6', '#5b678c'], ['M-21 9h6l-3 13ZM15 9h6l-3 13Z', '#ffae3a', '#e0523c', 1]]],
  shipPink: ['ship', '분홍 우주선', 10, '#ff8ab4'],
  shipBlue: ['ship', '파란 우주선', 10, '#2f7fe0'],
  shipGreen: ['ship', '초록 우주선', 10, '#4fc47a'],
  shipBlack: ['ship', '까만 우주선', 25, '#39425e'],
  shipGold: ['ship', '황금 우주선', 40, '#ffd35c']
};
const SLOTS = { hat: '모자', eyes: '안경', cape: '등에 다는 것', ship: '우주선 색깔' };

(() => {
  const load = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const on = (type, f) => document.addEventListener('app:' + type, e => f(e.detail));
  const sidoShort = id => REGIONS.find(r => r.id === id).short;

  // 새 화면 만들기
  function screen(name, title, inside, open, before = 'quiz') {
    const s = document.createElement('section');
    s.id = name + '-screen'; s.className = 'screen right';
    s.innerHTML = '<header><button class="back" aria-label="뒤로">←</button><h2>' + title + '</h2></header>' + inside;
    s.querySelector('.back').onclick = () => history.back();
    document.body.append(s);
    ORDER.splice(ORDER.indexOf(before), 0, name); SCREEN[name] = s.id; if (open) OPEN[name] = open;
    return s;
  }
  function tile(icon, words, press, group = 'play', color = 1, small = '') {
    const b = add('button', '', '', $('tiles')); b.dataset.group = group; b.dataset.color = color;
    add('i', icon, '', b); add('b', words, '', b); if (small) add('small', small, '', b); b.onclick = press; return b;
  }
  const page = name => $(name + '-page');
  const clear = e => { e.innerHTML = ''; e.scrollTop = 0; return e; };

  // ── 별사탕 지갑 ──
  let stars = load('stars', 0), timer = 0, total = load('stars-total', stars);
  const say2 = words => { toast.textContent = words; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 1800); };
  const wallet = document.createElement('button'), toast = document.createElement('div');
  wallet.id = 'wallet'; toast.id = 'toast'; toast.setAttribute('role', 'status');
  $('scene').append(wallet); document.body.append(toast);
  const showStars = () => { wallet.textContent = '⭐ ' + stars.toLocaleString(); };
  function earn(n, why) {
    if (n <= 0) return;
    stars += n; total += n; save('stars', stars); save('stars-total', total); showStars(); emit('earn', total);
    say2('⭐ +' + n + '  ' + why);
  }
  function spend(n) {  // 별사탕 쓰기: 모자라면 false
    if (stars < n) { say2('별사탕이 ' + (n - stars) + '개 더 필요해'); return false; }
    stars -= n; save('stars', stars); showStars(); return true;
  }
  showStars();

  // ── 건빵 꾸미기 ──
  const NSVG = 'http://www.w3.org/2000/svg';
  let owned = load('dress-owned', ['santa']), wearing = load('dress-on', {});
  const partsOf = w => Object.fromEntries(Object.entries(w).filter(([, id]) => ITEMS[id]).map(([slot, id]) => [slot, ITEMS[id][3]]));
  function drawShapes(parent, shapes) {
    shapes.forEach(([d, fill, line, wide]) => {
      const p = document.createElementNS(NSVG, 'path');
      p.setAttribute('d', d); p.setAttribute('fill', fill || 'none');
      if (line) { p.setAttribute('stroke', line); p.setAttribute('stroke-width', wide || 1.5); p.setAttribute('stroke-linejoin', 'round'); }
      parent.append(p);
    });
  }
  const BODY = [['M-8 -15h16a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7h-16a7 7 0 0 1-7-7v-16a7 7 0 0 1 7-7Z', '#e2ab62', '#7a4a1e'],
    ['M-7.2 -2a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0ZM2.8 -2a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0Z', '#3a2412'],
    ['M-11.5 4a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0ZM7.1 4a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0-4.4 0Z', '#f08f6b'],
    ['M-4 3.500q4 4 8 0', null, '#3a2412', 1.6]];
  function drawBuddy(g, w, ship) {
    const p = partsOf(w);
    g.innerHTML = '';
    if (p.cape) drawShapes(g, p.cape);
    if (ship) drawShapes(g, [['M-13 2L-24 16L-10 14M13 2L24 16L10 14', p.ship || '#d9634c']]);
    drawShapes(g, BODY);
    if (p.eyes) drawShapes(g, p.eyes);
    if (p.hat) drawShapes(g, p.hat);
  }
  const dressHome = () => drawBuddy($('home-buddy'), FEATURES.dress ? wearing : {}, false);
  dressHome();
  if (FEATURES.dress) {
    Game.setDress(() => partsOf(wearing));
    screen('dress', '건빵 꾸미기', '<div id="dress-page" class="page"></div>', drawDress);
    const open = () => go('dress');
    wallet.onclick = open;
  }
  const shotOf = b => { const u = typeof World3D !== 'undefined' && World3D.shot && World3D.want() && World3D.shot('dress', b.dataset.id), s = b.querySelector('svg'); if (!u || !s) return; const i = new Image(); i.className = 'shot'; i.alt = ''; i.src = u; s.replaceWith(i); };
  let dress3 = null; const D3 = { look: {}, ry: 0, spin: 0, held: false };
  function drawDress() {
    const body = page('dress'), top = body.scrollTop; clear(body); if (!dress3 && typeof World3D !== 'undefined' && World3D.panel) { dress3 = World3D.panel('dress', 'dress3'); const el = dress3.el; let x = 0, n = null; el.onpointerdown = e => { D3.held = true; x = e.clientX; n = e.pointerId; D3.spin = 0; }; addEventListener('pointermove', e => { if (D3.held && e.pointerId === n) { D3.ry += (e.clientX - x) * .013; D3.spin = (e.clientX - x) * .5; x = e.clientX; } }); const up = e => { if (e.pointerId === n) D3.held = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); on('show', s => { if (s !== 'dress') dress3.close(); }); }
    const box = add('div', '', 'box', body);
    box.innerHTML = '<svg id="dress-view" viewBox="-40 -42 80 76"><g></g></svg>';
    drawBuddy(box.querySelector('g'), wearing, true); D3.look = { ...wearing }; if (dress3 && dress3.use()) { box.prepend(dress3.el); if (dress3.on) box.classList.add('in3d'); else { D3.ry = 0; (World3D.shots && VIEWS3D.shop ? World3D.shots('dress', Object.keys(ITEMS)) : Promise.resolve()).then(() => { body.querySelectorAll('.shop button[data-id]').forEach(shotOf); dress3.show(D3, () => box.classList.add('in3d')); }, () => {}); } }
    add('h3', '⭐ 별사탕 ' + stars.toLocaleString() + '개', '', box);
    add('p', '퀴즈, 게임, 새 학교 구경으로 모을 수 있어', 'note', box);
    Object.entries(SLOTS).forEach(([slot, title]) => {
      add('h4', title, '', body);
      const shop = add('div', '', 'shop', body);
      Object.entries(ITEMS).filter(([, it]) => it[0] === slot).forEach(([id, [, name, price]]) => {
        const has = owned.includes(id), worn = wearing[slot] === id, b = add('button', '', worn ? 'on' : '', shop);
        b.innerHTML = '<svg viewBox="-40 -42 80 76"><g></g></svg>';
        drawBuddy(b.querySelector('g'), { [slot]: id }, slot === 'ship');
        b.dataset.id = id; shotOf(b); b.append(name); add('small', worn ? '입고 있어' : has ? '입어 보기' : '⭐ ' + price, '', b);
        b.onclick = () => {
          if (!has) {
            if (stars < price) { say2('별사탕이 ' + (price - stars) + '개 더 필요해'); return; }
            stars -= price; save('stars', stars); showStars(); owned.push(id); save('dress-owned', owned);
          }
          if (worn) delete wearing[slot]; else wearing[slot] = id;
          save('dress-on', wearing); dressHome(); drawDress();
        };
      });
    });
    body.scrollTop = top;
  }

  // ── 학교 찾기 (전국) ──
  let everySchool = null;
  function schools() {
    return everySchool ||= Object.entries(GU_SCHOOLS).flatMap(([gu, g]) =>
      g.schools.map((s, i) => ({ gu, i, name: s[0], kind: s[3], year: s[4], students: s[5], teachers: s[6], x: s[1], y: s[2], where: sidoShort(g.sido) + ' ' + (g.sido === 'sejong' ? '' : g.name) })));
  }
  function searchBox(parent, onPick) {
    const input = document.createElement('input'), list = document.createElement('div');
    input.className = 'search'; input.type = 'search'; input.placeholder = '학교 이름 (예: 중앙초, 부산 중앙초)'; input.setAttribute('aria-label', '학교 이름');
    parent.append(input, list);
    input.oninput = () => {
      const words = input.value.trim().split(/\s+/).filter(Boolean);
      list.innerHTML = '';
      if (!words.length) return;
      const hits = schools().filter(s => words.every(w => (s.where + ' ' + s.name).includes(w)));
      const last = words[words.length - 1], rank = s => s.name.startsWith(last) ? 0 : 1; hits.sort((a, b) => rank(a) - rank(b));
      hits.slice(0, 40).forEach(s => {
        const b = add('button', '', 'found', list);
        add('b', s.name, '', b); add('span', s.where, '', b); b.onclick = () => onPick(s);
      });
      add('p', hits.length > 40 ? '모두 ' + hits.length + '개야. 지역을 같이 써봐' : hits.length ? hits.length + '개 찾았어' : '찾는 학교가 없어', '', list).style.textAlign = 'center';
    };
    return input;
  }
  screen('find', '학교 찾기', '<div id="find-page" class="page"></div>', () => {}, 'school');
  searchBox(page('find'), s => go('school:' + s.gu + ':' + s.i));
  $('find-school').onclick = () => go('find');

  // ── 가 본 학교와 정복 지도 ──
  let been = load('been', {});
  const guTotal = Object.keys(GU_SCHOOLS).length;
  const paintKorea = map => REGIONS.forEach(r => {
    const list = SIDO[r.id].list, n = list.filter(g => been[g.id]).length, p = map.querySelector('[data-r="' + r.id + '"]');
    if (p) p.style.fill = n ? 'color-mix(in srgb, #4fc47a ' + Math.round(25 + 75 * n / list.length) + '%, #e2ab62)' : '';
  });
  on('school', ({ gu, name }) => {
    const list = been[gu] ||= [];
    if (list.includes(name)) return;
    const first = !list.length; list.push(name); save('been', been);
    if (first && FEATURES.conquest) { sidoColor(GU_SCHOOLS[gu].sido); earn(3, GU_SCHOOLS[gu].name + ' 정복!'); } else earn(1, '새 학교 구경');
  });
  function sidoColor(id) {
    if (!FEATURES.conquest) return;
    SIDO[id].list.forEach(g => { const e = $('gu').querySelector('#' + g.id); if (e) e.classList.toggle('been', !!been[g.id]); });
  }
  on('sido', sidoColor); on('show', name => { if (name === 'sido') sidoColor(sidoNow); });
  const koreaPaths = () => REGIONS.map(r => '<path data-r="' + r.id + '" d="' + r.path + '" fill="#e2ab62" stroke="#7a4a1e"/>').join('') + $('inset').outerHTML.replace('id="inset"', 'class="inset"').replace(/<text/g, '<text font-size="10" fill="#fff" text-anchor="middle"');
  const BADGES = [[1, '🥾 첫걸음'], [10, '🧭 길잡이'], [30, '🚂 여행가'], [60, '🎈 모험가'], [120, '🦅 대탐험가'], [guTotal, '👑 전국 탐험가']];
  if (FEATURES.conquest) screen('conquest', '전국 정복 지도', '<div id="conquest-page" class="page"></div>', () => {
    const body = clear(page('conquest')), n = Object.keys(been).filter(g => GU_SCHOOLS[g]).length, visited = Object.values(been).reduce((a, b) => a + b.length, 0);
    body.innerHTML = '<svg id="conquest-map" viewBox="0 5 420 565" aria-label="정복한 지역">' + koreaPaths() + '</svg>';
    paintKorea(body);
    const box = add('div', '', 'box', body);
    add('h3', '시·군·구 ' + n + ' / ' + guTotal + ' 정복', '', box);
    add('p', '구경한 학교 ' + visited.toLocaleString() + '곳. 학교에 하나라도 들어가 보면 그 지역이 초록색이 돼!', '', box);
    const bar = add('div', '', 'bar', box); add('i', '', '', bar).style.width = Math.round(n / guTotal * 1000) / 10 + '%';
    const badges = add('div', '', 'badges', box);
    BADGES.forEach(([need, name]) => add('span', name + ' ' + need, n >= need ? 'on' : '', badges));
    REGIONS.forEach(r => {
      const list = SIDO[r.id].list, b = add('button', '', 'found', body);
      add('b', r.name, '', b); add('span', list.filter(g => been[g.id]).length + ' / ' + list.length, '', b);
      b.onclick = () => go(list.length === 1 ? 'gu:' + list[0].id : 'sido:' + r.id);
    });
  }, 'sido');

  // ── 학교 위치 맞히기 ──
  let wq = null, round = 0, got = 0;
  const spot = s => { const [sx, ox, sy, oy] = GU_AT[s.gu]; return [s.x * sx + ox, s.y * sy + oy]; };
  if (FEATURES.where) {
    screen('where', '이 학교는 어디?', '<svg id="where-map" viewBox="0 5 420 565" aria-label="한국 지도">' + koreaPaths() + '<g id="where-pins"></g></svg><div id="where-card" aria-live="polite"></div>', () => { round = 0; got = 0; askWhere(); });
    $('where-map').onclick = e => {
      if (!wq || wq.done) return;
      const m = $('where-map').getScreenCTM(); guess((e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d);
    };
  }
  function askWhere() {
    const once = {};
    schools().forEach(s => { once[s.name] = (once[s.name] || 0) + 1; });
    const list = schools().filter(s => once[s.name] === 1 && s.students > 200 && GU_SCHOOLS[s.gu].name !== '울릉군' && !/^(서울|부산|대구|인천|대전|울산|세종|광주|제주)/.test(s.name));
    wq = { s: list[Math.floor(Math.random() * list.length)], hint: false, done: false };
    $('where-pins').innerHTML = '';
    const card = clear($('where-card'));
    add('p', (round + 1) + ' / 5   ⭐ ' + got, '', card); add('b', wq.s.name, '', card); add('p', '있을 것 같은 곳을 지도에서 눌러봐', '', card);
    const h = add('button', '힌트 보기 (별사탕 하나 덜 받기)', 'big', card);
    h.onclick = () => { wq.hint = true; h.replaceWith(Object.assign(document.createElement('p'), { textContent: '힌트: ' + REGIONS.find(r => r.id === GU_SCHOOLS[wq.s.gu].sido).name })); };
  }
  function pin(x, y, color, words) {
    const g = $('where-pins');
    el('circle', { cx: x, cy: y, r: 7, fill: color, stroke: '#fff', 'stroke-width': 2.5 }, g);
    el('text', { x: Math.min(385, Math.max(35, x)), y: y - 14, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: color, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, g).textContent = words;
  }
  function guess(x, y) {
    const [tx, ty] = spot(wq.s), km = Math.round(Math.hypot(tx - x, ty - y) * 1.11);
    wq.done = true;
    el('path', { d: `M${x} ${y}L${tx} ${ty}`, style: 'fill:none;stroke:#fff;stroke-width:2.5;stroke-dasharray:6 5' }, $('where-pins'));
    pin(x, y, '#2f5fc4', km < 25 ? '' : '내가 고른 곳'); pin(tx, ty, '#d6246a', '정답!');
    const n = Math.max(0, (km <= 25 ? 3 : km <= 60 ? 2 : km <= 120 ? 1 : 0) - (wq.hint ? 1 : 0));
    got += n; round++;
    const card = clear($('where-card'));
    emit(n ? 'ding' : 'wrong');
    add('b', km <= 25 ? '딱 맞혔어!' : km <= 60 ? '아주 가까워!' : km <= 120 ? '비슷했어!' : '조금 멀었어', '', card);
    add('p', wq.s.name + '는 ' + wq.s.where + '에 있어. ' + km + 'km 차이! ' + '⭐'.repeat(n), '', card);
    const b = add('button', round < 5 ? '다음 학교' : '결과 보기', 'big', card);
    b.onclick = round < 5 ? askWhere : () => {
      earn(got, '위치 맞히기'); wq = null;
      const c = clear($('where-card')); $('where-pins').innerHTML = '';
      add('b', '별사탕 ' + got + '개를 모았어! (15개 만점)', '', c);
      add('button', '다시 하기', 'big', c).onclick = () => { round = 0; got = 0; askWhere(); };
    };
  }

  // ── 학교 대결 ──
  let pair = [null, null];
  if (FEATURES.battle) {
    screen('battle', '학교 대결', '<div id="battle-page" class="page"></div>', () => { if (!pair[0]) shuffle(); drawBattle(); });
    screen('choose', '학교 고르기', '<div id="choose-page" class="page"></div>', () => {}, 'quiz');
  }
  function shuffle() { const l = schools().filter(s => s.students); pair = [0, 1].map(() => l[Math.floor(Math.random() * l.length)]); }
  function drawBattle() {
    const body = clear(page('battle')), now = new Date().getFullYear(), [a, b] = pair;
    const vs = add('div', '', 'versus', body);
    pair.forEach((s, k) => {
      const c = add('button', s.name, '', vs); add('small', s.where + ' · 눌러서 바꾸기', '', c);
      c.onclick = () => { searchBox(clear(page('choose')), x => { pair[k] = x; history.back(); }); go('choose'); };
    });
    let wa = 0, wb = 0;
    [['🧒 학생이 많은 학교', a.students, b.students, '명'], ['🧑‍🏫 선생님이 많은 학교', a.teachers, b.teachers, '명'], ['🎂 나이가 많은 학교', now - a.year, now - b.year, '살'],
      ['🤝 선생님 1명이 돌보는 학생이 적은 학교', a.teachers && a.students / a.teachers, b.teachers && b.students / b.teachers, '명', true]].forEach(([title, x, y, unit, low]) => {
      const r = add('div', '', 'round', body), line = add('div', '', '', r), ok = typeof x === 'number' && typeof y === 'number' && (!low || (x && y));
      const word = v => typeof v === 'number' && (!low || v) ? (low ? Math.round(v * 10) / 10 : v.toLocaleString()) + unit : '자료 없음';
      const left = ok && (low ? x < y : x > y), right = ok && (low ? y < x : y > x);
      if (left) wa++; if (right) wb++;
      add('b', word(x), left ? 'win' : '', line); add('b', word(y), right ? 'win' : '', line);
      if (ok) { const bar = add('section', '', '', r); add('i', '', 'l', bar).style.flex = x || .01; add('i', '', 'r', bar).style.flex = y || .01; }
      r.append(title);
    });
    const box = add('div', '', 'box', body);
    add('h3', wa === wb ? '비겼어! ' + wa + ' 대 ' + wb : (wa > wb ? a : b).name + ' 승리! ' + Math.max(wa, wb) + ' 대 ' + Math.min(wa, wb), '', box);
    add('p', '숫자 대결일 뿐, 작은 학교도 좋은 점이 많아!', 'note', box);
    add('button', '🎲 아무 학교나 뽑기', 'big', body).onclick = () => { shuffle(); drawBattle(); };
  }

  // ── 둘이 퀴즈 ──
  let duel = null;
  if (FEATURES.duel) screen('duel', '둘이 퀴즈', '<div id="duel-page" class="page"></div>', startDuel);
  function startDuel() { duel = { list: mix(QUIZ).slice(0, 10), n: 0, score: [0, 0] }; askDuel(); }
  function duelTop(body, who) {
    const p = add('div', '', 'players', body);
    ['💙 파랑', '❤️ 빨강'].forEach((name, k) => add('div', name + ' ' + duel.score[k], k === who ? 'on' : '', p));
  }
  function askDuel() {
    const body = clear(page('duel')), who = duel.n % 2, [question, answers, why] = duel.list[duel.n];
    duelTop(body, who); emit('duelask', { n: duel.n, all: 10, who, score: [...duel.score], body });
    const box = add('div', '', 'box', body);
    add('p', (Math.floor(duel.n / 2) + 1) + '번째 문제 · ' + ['파랑', '빨강'][who] + ' 차례!', 'note', box); add('h3', question, '', box);
    const buttons = mix(answers).map(a => {
      const b = add('button', a, 'answer', body);
      b.onclick = () => {
        const right = a === answers[0]; if (right) duel.score[who]++; emit(right ? 'ding' : 'wrong'); emit('duelsay', { ok: right, score: [...duel.score] });
        buttons.forEach(o => { o.disabled = true; if (o.textContent === answers[0]) o.classList.add('good'); }); if (!right) b.classList.add('bad');
        const r = add('div', '', 'box', body);
        add('h3', right ? '딩동댕!' : '아쉬워! 정답은 ' + answers[0], '', r); add('p', why, '', r);
        const next = add('button', duel.n < 9 ? '다음: ' + ['빨강', '파랑'][who] + '에게 폰 넘기기' : '결과 보기', 'big', r); next.style.margin = '12px 0 0';
        next.onclick = () => { duel.n++; duel.n < 10 ? askDuel() : endDuel(); };
        r.scrollIntoView({ block: 'end' });
      };
      return b;
    });
  }
  function endDuel() {
    const body = clear(page('duel')), [a, b] = duel.score; duelTop(body, a > b ? 0 : b > a ? 1 : -1); emit('duelsay', { end: a === b ? '비겼어!' : (a > b ? '파랑' : '빨강') + ' 승리!', who: a > b ? 0 : b > a ? 1 : -1, good: true, score: [a, b], body });
    const box = add('div', '', 'box', body);
    add('h3', a === b ? '비겼어! 둘 다 대단해' : (a > b ? '💙 파랑' : '❤️ 빨강') + ' 승리!', '', box); add('p', '둘이 같이 해서 별사탕 5개!', '', box); earn(5, '둘이 퀴즈'); emit('done', 'duel'); emit('win');
    add('button', '한 판 더', 'big', body).onclick = startDuel;
  }

  // ── 오늘의 도전 ──
  const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let days = load('daily', []);
  function todayQuiz() {  // 날짜로 문제를 정해서, 같은 날에는 누구나 같은 문제
    let seed = [...dayKey()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const list = [...QUIZ], out = [];
    while (out.length < 3) { seed = (seed * 1103515245 + 12345) >>> 0; out.push(list.splice((seed >>> 8) % list.length, 1)[0]); }
    return out;
  }
  if (FEATURES.daily) screen('daily', '오늘의 도전', '<div id="daily-page" class="page"></div>', () => {
    const body = clear(page('daily')), done = days.includes(dayKey()), box = add('div', '', 'box', body); if (App.cover) App.cover(body, 'daily');
    let run = 0; while (days.includes(dayKey(run + (done ? 0 : 1)))) run++;
    add('h3', done ? '오늘의 도전을 끝냈어! 🎉' : '오늘의 문제 3개', '', box);
    add('p', run > 1 ? run + '일 동안 이어서 하고 있어!' : done ? '내일은 새로운 문제가 나와' : '다 풀면 별사탕 5개를 더 줄게', '', box);
    const row = add('div', '', 'days', box);
    for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); const s = add('span', '일월화수목금토'[d.getDay()], days.includes(dayKey(k)) ? 'on' : '', row); add('div', days.includes(dayKey(k)) ? '⭐' : '·', '', s); }
    add('button', done ? '다시 풀어보기 (별사탕은 없어)' : '도전하기', 'big', body).onclick = () => { startQuiz(todayQuiz, '오늘의 도전', 'daily-best'); go('quiz'); };
  });
  on('right', key => { if (key !== 'daily-best' || !days.includes(dayKey())) earn(1, '딩동댕!'); });
  on('quizend', key => { if (key === 'daily-best' && !days.includes(dayKey())) { days = [...days, dayKey()].slice(-400); save('daily', days); earn(5, '오늘의 도전 끝!'); } });
  on('game', score => earn(Math.min(10, Math.floor(score / 1000)), '우주게임'));

  // ── 게임에 내가 그린 적 넣기 (사진은 이 폰에만 저장) ──
  function usePicture(data) { if (!data) return Game.setPicture(null); const img = new Image(); img.onload = () => Game.setPicture(img); img.src = data; }
  if (FEATURES.myFoe) {
    usePicture(load('my-foe', null));
    screen('foe', '내가 그린 적', '<div id="foe-page" class="page"></div>', drawFoePage);
    const b = document.createElement('button'); b.className = 'head-btn'; b.textContent = '🎨'; b.setAttribute('aria-label', '내가 그린 적 넣기'); b.style.marginRight = '6px'; b.onclick = () => go('foe');
    $('sound').before(b);
  }
  function drawFoePage() {
    const body = clear(page('foe')), box = add('div', '', 'box', body), data = load('my-foe', null); if (App.cover && !data) App.cover(body, 'foe');
    add('h3', '종이에 적을 그려서 사진을 찍어봐!', '', box); add('p', '지우개 적이 내 그림으로 바뀌어. 가운데에 크게 그리면 잘 보여. 사진은 이 휴대폰에만 저장돼.', '', box);
    if (data) { const i = new Image(); i.src = data; i.alt = '내가 그린 적'; i.style.cssText = 'width:120px;height:120px;border-radius:50%;margin-top:12px'; box.append(i); }
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.hidden = true; body.append(input);
    input.onchange = () => {
      const f = input.files[0]; if (!f) return;
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'), n = Math.min(img.width, img.height); c.width = c.height = 128;
        c.getContext('2d').drawImage(img, (img.width - n) / 2, (img.height - n) / 2, n, n, 0, 0, 128, 128); URL.revokeObjectURL(url);
        const d = c.toDataURL('image/jpeg', .8); save('my-foe', d); usePicture(d); drawFoePage();
      };
      img.onerror = () => { add('p', '이 사진은 열 수 없어. 다른 사진을 골라줘', '', box); };
      img.src = url;
    };
    add('button', data ? '다른 그림 고르기' : '그림 사진 고르기', 'big', body).onclick = () => input.click();
    if (data) add('button', '원래 지우개로 돌리기', 'big soft', body).onclick = () => { save('my-foe', null); usePicture(null); drawFoePage(); };
  }

  // ── 첫 화면 버튼 ── (묶음: go 탐험, play 놀이, book 도감, me 내 건빵)
  if (FEATURES.where) tile('📍', '위치 맞히기', () => go('where'), 'go', 4, '이 학교는 어디?');
  if (FEATURES.conquest) tile('🚩', '정복 지도', () => go('conquest'), 'go', 5, '229곳을 채워봐');
  if (FEATURES.battle) tile('⚖️', '학교 대결', () => go('battle'), 'go', 6, '두 학교 비교');
  if (FEATURES.daily) tile('📅', '오늘의 도전', () => go('daily'), 'play', 5, '매일 새 문제 3개');
  if (FEATURES.duel) tile('👨‍👦', '둘이 퀴즈', () => go('duel'), 'play', 6, '번갈아 풀기');
  if (FEATURES.army) tile('🪖', '탱크·비행기·배', () => go('book:army'), 'book', 5, '68가지');
  if (FEATURES.dress) tile('👒', '건빵 꾸미기', () => go('dress'), 'me', 1, '별사탕으로 사기');
  if (FEATURES.myFoe) tile('🎨', '내가 그린 적', () => go('foe'), 'me', 4, '우주게임에 넣기');

  // 버전 28: 파일이 빠져서 평면으로 굳은 3D를 한 번 풀어 줌
  if (!load('fix-3d', 0)) { ['sport-3d', 'chess-3d', 'world-3d'].forEach(k => { if (load(k, true) === false) save(k, true); }); save('fix-3d', 28); }
  // plus.js에서 같이 쓰는 도구
  window.App = { load, save, on, screen, tile, page, clear, earn, spend, say: say2, searchBox, schools, sidoShort, BODY, partsOf, drawBuddy,
    get wearing() { return FEATURES.dress ? wearing : {}; }, get total() { return total; }, get stars() { return stars; }, get been() { return been; }, get owned() { return owned; }, get days() { return days; } };
})();
