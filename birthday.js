// 학교 정보(홈페이지, 주소, 생일)와 생일이 같은 학교 찾기
(() => {
  const { load, save, on, screen, tile, page, clear, earn, sidoShort } = App;
  const two = n => String(n).padStart(2, '0'), now = () => new Date(), key = d => two(d.getMonth() + 1) + two(d.getDate()), words = k => +k.slice(0, 2) + '월 ' + +k.slice(2) + '일';
  const infoOf = (g, i) => SCHOOL_INFO[g] && SCHOOL_INFO[g][i];
  function left(k) { const t = now(), a = new Date(t.getFullYear(), t.getMonth(), t.getDate()); let b = new Date(t.getFullYear(), +k.slice(0, 2) - 1, +k.slice(2)); if (b < a) b = new Date(t.getFullYear() + 1, +k.slice(0, 2) - 1, +k.slice(2)); return Math.round((b - a) / 864e5); }

  // ── 학교 화면 ──
  on('school', s => {
    const box = clear($('school-info')), i = GU_SCHOOLS[s.gu].schools.findIndex(x => x[0] === s.name), x = infoOf(s.gu, i); box.hidden = !x; if (!x) return;
    const [, address, home, birth] = x, n = left(birth), age = now().getFullYear() + (n && birth < key(now()) ? 1 : 0) - GU_SCHOOLS[s.gu].schools[i][4];
    const h = add('h3', '학교 생일 🎂', '', box); add('b', words(birth), '', h);
    add('p', n ? n + '일 뒤에 ' + age + '번째 생일이야' : '🎉 오늘이 ' + age + '번째 생일이야! 축하해!', 'note', box); box.classList.toggle('party', !n);
    const where = (GU_SCHOOLS[s.gu].sido === 'sejong' ? '' : sidoShort(GU_SCHOOLS[s.gu].sido) + ' ') + address; if (address) add('p', '📍 ' + where, 'where', box);
    const row = add('div', '', 'links', box), link = (name, url) => { const a = add('a', name, 'big', row); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; };
    if (address) link('🗺️ 지도', 'https://map.naver.com/p/search/' + encodeURIComponent(s.name + ' ' + address.split(' ')[0]));
    if (home) link('🏠 홈페이지', home.startsWith('s:') ? 'https://' + home.slice(2) : 'http://' + home);
    // 생일인 학교에 가면 하루 한 번 축하 선물
    if (!n && FEATURES.birth) { const day = now().getFullYear() + birth; if (load('birth-gift', '') !== day) { save('birth-gift', day); setTimeout(() => { earn(3, '생일 축하해!'); emit('win'); }, 900); } }
  });
  if (!FEATURES.birth) return;

  // ── 생일이 같은 학교 ──
  let month = 0, date = 0, only = '';
  screen('birth', '생일이 같은 학교', '<div id="birth-page" class="page"></div>', draw, 'sido');
  const same = k => { const l = []; for (const g in GU_SCHOOLS) GU_SCHOOLS[g].schools.forEach((s, i) => { const x = infoOf(g, i); if (x && x[3] === k) l.push({ g, i, name: s[0], year: s[4], where: sidoShort(GU_SCHOOLS[g].sido) + ' ' + (GU_SCHOOLS[g].sido === 'sejong' ? '' : GU_SCHOOLS[g].name) }); }); return l.sort((a, b) => a.year - b.year); };
  function draw() {
    if (!month) { month = now().getMonth() + 1; date = now().getDate(); }
    const body = clear(page('birth')), box = add('div', '', 'box', body); add('h3', '내 생일을 골라봐! 🎂', '', box);
    const row = add('div', '', 'pick-day', box), choose = (name, from, to, value, set) => { const s = document.createElement('select'); s.setAttribute('aria-label', name); for (let k = from; k <= to; k++) { const o = add('option', k + name, '', s); o.value = k; } s.value = value; s.onchange = () => { set(+s.value); draw(); }; row.append(s); };
    const last = new Date(2024, month, 0).getDate(); date = Math.min(date, last); choose('월', 1, 12, month, v => { month = v; }); choose('일', 1, last, date, v => { date = v; });
    add('p', '고른 생일은 저장하지 않아.', 'note', box);
    const k = two(month) + two(date), list = same(k), today = k === key(now()), out = add('div', '', 'box', body);
    add('h3', (today ? '🎉 오늘 ' : words(k) + ' ') + '생일인 학교 ' + list.length.toLocaleString() + '곳', '', out);
    if (!list.length) {
      add('p', '이날이 생일인 초등학교는 없어. 아주 특별한 날이네!', '', out);
      let d = new Date(2024, month - 1, date), next = k; do { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); next = key(d); } while (!same(next).length);
      const b = add('button', words(next) + ' 생일인 학교 보기', 'big', out); b.style.margin = '12px 0 0'; b.onclick = () => { month = +next.slice(0, 2); date = +next.slice(2); draw(); }; return;
    }
    add('p', today ? '들어가서 축하해주면 하루에 한 번 별사탕을 줘!' : '오래된 학교부터 보여줄게' + (list.length > 60 ? ' (60곳까지)' : ''), 'note', out);
    list.slice(0, 60).forEach(s => { const b = add('button', '', 'rank', out); add('em', '🏫', '', b); const d = add('div', s.name, '', b); add('small', s.where, '', d); add('b', s.year + '년', '', b); b.onclick = () => go('school:' + s.g + ':' + s.i); });
  }
  const n = same(key(now())).length; tile('🎂', '생일이 같은 학교', () => { month = 0; go('birth'); }, 'go', 1, n ? '오늘 생일은 ' + n + '곳!' : '내 생일로 찾기');
})();
