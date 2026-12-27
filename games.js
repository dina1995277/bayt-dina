/* games.js — الألعاب الصغيرة جوه اللعبة (الدفعة الأولى: تنظيف، بازل، اجمع الاختلاف). */
'use strict';
const Games = (function () {
  let API = null;          // { addMoney, addStars, show, say, room, roomState, paint }
  const P4_KEY = 'bayt-puzzle4';

  const LIST = [
    { id: 'clean', name: 'تنظيف الغرفة', desc: 'امسح البقع ولمّي الحاجات المرمية', reward: 60 },
    { id: 'puzzle', name: 'بازل الغرفة', desc: 'ركّب صورة الغرفة في مكانها', reward: 70 },
    { id: 'diff', name: 'اجمع الاختلاف', desc: '5 فروق صغيرة بين الصورتين', reward: 80 },
    { id: 'blocks', name: 'كمّل السطر', desc: 'اختر الكلمة اللي تكمّل الجملة', reward: 70 },
    { id: 'badge', name: 'لعبة نشان', desc: 'اجمع النشان بسرعة', reward: 70 },
    { id: 'quiz', name: 'المليونير', desc: 'أسئلة وأجوبة — كل مستوى فيه شوية أسئلة', reward: 100 },
    { id: 'riddles', name: 'ألغاز', desc: '٤ ألغاز تفكير', reward: 90 },
    { id: 'arrange', name: 'ترتيب أثاث', desc: 'حطّ كل قطعة في مكانها', reward: 70 },
    { id: 'memory', name: 'لعبة ذاكرة', desc: 'اقلب الكروت وواجه المتشابه', reward: 80 },
    { id: 'shop', name: 'بيتزا وحلويات', desc: 'في ناس واقفة بتشتري — جهّزي وقدّم', reward: 90 },
    { id: 'farm', name: 'المزرعة', desc: 'بقرة وفراخ، ولبن وجبنة للناس', reward: 90 },
    { id: 'math', name: 'احسب بسرعة', desc: 'ألعاب ذكاء — حسابات على السريع', reward: 80, brain: true },
    { id: 'pattern', name: 'كمّل النمط', desc: 'ألعاب ذكاء — أرقام ورا بعضها', reward: 80, brain: true },
    { id: 'odd', name: 'الغريب', desc: 'ألعاب ذكاء — اختار الحاجة الغريبة', reward: 80, brain: true },
    { id: 'blocks8', name: 'مكعبات', desc: 'حط القطع في الشبكة وكمّل الصفوف', reward: 90 },
    { id: 'sudoku', name: 'سودوكو', desc: 'املا الشبكة بالأرقام من ١ لـ٩', reward: 90 },
    { id: 'color', name: 'تلوين', desc: 'لوّن الصورة بالأرقام', reward: 70 },
    { id: 'reading', name: 'تحدي القراءة', desc: 'اقرا قطعة وجاوب — معلومات وحكايات وقرآن', reward: 90 },
  ];

  const $ = id => document.getElementById(id);
  const ar = n => String(n);
  const money = n => (window.fmtMoney ? window.fmtMoney(n) : ar(n));

  function names() { return LIST.map(g => g.name); }

  function init(api) {
    API = api;
    $('btn-games-back').onclick = () => { API.show('s-home'); };
    $('btn-game-back').onclick = () => { openList(); API.show('s-games'); };
    $('btn-games-home').onclick = () => { openList(); API.show('s-games'); };
  }

  /* ---------------- قائمة الألعاب ---------------- */
  function openList() {
    let headShown = false;
    const html = LIST.map(g => {
      if (g.locked) {
        return `<div class="game-card locked">
          <div class="game-ico">🔒</div>
          <div class="game-meta"><div class="game-title">${g.name}</div>
          <div class="game-desc">قريبًا في الدفعة الجاية</div></div>
          <div class="game-tag">مقفولة</div></div>`;
      }
      const head = g.brain && !headShown ? (headShown = true, '<p class="list-head">ألعاب ذكاء</p>') : '';
      return `${head}<button class="game-card" data-game="${g.id}">
        <div class="game-ico">${icon(g.id)}</div>
        <div class="game-meta"><div class="game-title">${g.name}</div>
        <div class="game-desc">${g.desc}</div></div></button>`;
    }).join('');
    $('games-list').innerHTML = html;
    $('games-list').querySelectorAll('[data-game]').forEach(b => b.onclick = () => play(b.dataset.game));
    API.paint();
  }

  function icon(id) {
    if (id === 'clean') return ART.spotIcon('stain');
    if (id === 'puzzle') return `<svg viewBox="0 0 48 48"><rect x="6" y="6" width="16" height="16" rx="3" fill="#c9a97e"/><rect x="26" y="6" width="16" height="16" rx="3" fill="#9fb59c"/><rect x="6" y="26" width="16" height="16" rx="3" fill="#cfdae2"/><rect x="26" y="26" width="16" height="16" rx="3" fill="#e6cdc9"/></svg>`;
    if (id === 'diff') return `<svg viewBox="0 0 48 48"><rect x="4" y="10" width="18" height="28" rx="3" fill="#e3d7c3"/><rect x="26" y="10" width="18" height="28" rx="3" fill="#d9c3a5"/><circle cx="14" cy="22" r="4" fill="#8d7a5e"/></svg>`;
    if (id === 'blocks') return `<svg viewBox="0 0 48 48"><rect x="6" y="14" width="16" height="16" rx="3" fill="#9fb59c"/><rect x="26" y="14" width="16" height="16" rx="3" fill="#cfdae2"/><rect x="16" y="30" width="16" height="10" rx="3" fill="#e6cdc9"/></svg>`;
    if (id === 'badge') return ART.albumIcon('star', '#e0b45c');
    if (id === 'quiz' || id === 'riddles') return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#cfdae2"/><text x="24" y="31" font-size="20" text-anchor="middle" fill="#3c5a50" font-family="sans-serif">؟</text></svg>`;
    if (id === 'arrange') return `<svg viewBox="0 0 48 48"><rect x="6" y="26" width="18" height="12" rx="3" fill="#9aa3a6"/><rect x="28" y="14" width="14" height="10" rx="3" fill="#c9a97e"/><rect x="28" y="28" width="14" height="10" rx="3" fill="#9fb59c"/></svg>`;
    if (id === 'memory') return `<svg viewBox="0 0 48 48"><rect x="8" y="10" width="14" height="28" rx="3" fill="#cfdae2"/><rect x="26" y="10" width="14" height="28" rx="3" fill="#e6cdc9"/></svg>`;
    if (id === 'quiz') return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#cfdae2"/><path d="M19 19 a5 5 0 1 1 6 5 v3" stroke="#4e6b58" stroke-width="3" fill="none"/><circle cx="25" cy="33" r="2" fill="#4e6b58"/></svg>`;
    if (id === 'riddles') return `<svg viewBox="0 0 48 48"><rect x="12" y="10" width="24" height="28" rx="4" fill="#e6dcc9"/><path d="M18 18 h12 M18 24 h12 M18 30 h8" stroke="#8b6f4e" stroke-width="2.5"/></svg>`;
    if (id === 'shop') return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#e6c79a"/><circle cx="18" cy="20" r="3" fill="#c98d6a"/><circle cx="30" cy="20" r="3" fill="#c98d6a"/><circle cx="24" cy="30" r="3" fill="#c98d6a"/></svg>`;
    if (id === 'blocks8') return `<svg viewBox="0 0 48 48"><rect x="6" y="6" width="11" height="11" rx="2" fill="#c9a97e"/><rect x="19" y="6" width="11" height="11" rx="2" fill="#9fb59c"/><rect x="6" y="19" width="11" height="11" rx="2" fill="#cfdae2"/><rect x="31" y="19" width="11" height="11" rx="2" fill="#d9a8a8"/><rect x="19" y="31" width="11" height="11" rx="2" fill="#e6c79a"/></svg>`;
    if (id === 'color') return `<svg viewBox="0 0 48 48"><circle cx="18" cy="18" r="10" fill="#d9a8a8"/><circle cx="32" cy="24" r="9" fill="#9fb59c"/><path d="M12 36 l14 -6 l6 12z" fill="#e6c79a"/></svg>`;
    if (id === 'sudoku') return `<svg viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="36" rx="4" fill="#f2efe4" stroke="#9aa3a6" stroke-width="2"/><path d="M18 6 v36 M30 6 v36 M6 18 h36 M6 30 h36" stroke="#9aa3a6" stroke-width="2"/></svg>`;
    if (id === 'math') return `<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="8" fill="#cfdae2"/><path d="M16 18 h8 M20 14 v8 M16 32 h8 M24 28 h8" stroke="#3c5a50" stroke-width="3" stroke-linecap="round"/></svg>`;
    if (id === 'pattern') return `<svg viewBox="0 0 48 48"><circle cx="12" cy="34" r="5" fill="#9fb59c"/><circle cx="24" cy="26" r="6" fill="#c9a97e"/><circle cx="36" cy="16" r="7" fill="#d9a8a8"/></svg>`;
    if (id === 'odd') return `<svg viewBox="0 0 48 48"><circle cx="14" cy="24" r="6" fill="#9fb59c"/><circle cx="24" cy="24" r="6" fill="#9fb59c"/><circle cx="34" cy="24" r="6" fill="#d9a8a8"/></svg>`;
    if (id === 'reading') return `<svg viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="32" rx="5" fill="#e6dcc9"/><path d="M14 18 h20 M14 25 h20 M14 32 h12" stroke="#8b6f4e" stroke-width="3" stroke-linecap="round"/></svg>`;
    if (id === 'farm') return `<svg viewBox="0 0 48 48"><rect x="6" y="26" width="36" height="14" rx="3" fill="#9fb59c"/><path d="M6 26 l18 -14 l18 14z" fill="#b5705a"/><rect x="20" y="30" width="8" height="10" fill="#f4efe6"/></svg>`;
    return `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#e3d7c3"/></svg>`;
  }

  const ENTRY = 20;   // فتح أي لعبة بـ٢٠ نجمة
  let curId = 'clean';
  function gate(id, g) {
    $('game-title').textContent = g.name;
    API.show('s-game');
    $('game-body').innerHTML = `<div class="game-done">
      <h3>محتاج ${ar(ENTRY)} نجوم</h3>
      <p class="lead center">فتح اللعبة بـ${ar(ENTRY)} نجوم، ومعاك ${ar(API.stars ? API.stars() : 0)}.</p>
      <button class="btn primary" id="btn-gate-ad">شاهد إعلان +${ar(API.adStars || 3)} نجوم</button>
      <button class="btn ghost small" id="btn-gate-back">كل الألعاب</button></div>`;
    $('btn-gate-ad').onclick = async (e) => { e.currentTarget.disabled = true; await API.watchAd('s-game'); play(id); };
    $('btn-gate-back').onclick = () => { openList(); API.show('s-games'); };
  }

  function play(id) {
    curId = id;
    const g = LIST.find(x => x.id === id);
    if (API.spendStars && !API.spendStars(ENTRY)) { gate(id, g); return; }
    const go = () => {
      $('game-title').textContent = g.name;
      if (API.rememberGame) API.rememberGame(id);
      API.show('s-game');
      renderLevels(id);
    };
    // إعلان عند فتح كل لعبة (قبل قائمة المستويات)
    if (API.adGate) API.adGate().then(go); else go();
  }

  /* ---------------- المستويات ---------------- */
  const LEVELS = 100;                                // كل لعبة ١٠٠ مستوى بالترتيب
  const levelsOf = () => LEVELS;
  const TIERS = [1, 2, 4, 1, 3, 2, 4, 1, 2, 3, 4, 3];
  const TIER_NAME = { 1: 'سهل', 2: 'متوسط', 3: 'صعب', 4: 'صعب جدًا' };
  let curLvl = 1, curTier = 1;
  const tierOf = l => TIERS[(l - 1) % TIERS.length];
  const doneList = id => (API.doneLevels ? API.doneLevels(id) : []) || [];
  function nextOpen(id) {
    const d = doneList(id);
    const n = levelsOf(id);
    for (let l = 1; l <= n; l++) if (d.indexOf(l) < 0) return l;
    return null;
  }

  function levelBar(id, l) {
    const bar = document.getElementById('lvl-bar');
    if (!bar) return;
    if (!l) { bar.hidden = true; bar.innerHTML = ''; return; }
    const t = tierOf(l);
    bar.hidden = false;
    bar.innerHTML = `<span>المستوى ${l} من ${levelsOf(id)}</span><span class="tier t${t}">${TIER_NAME[t]}</span>`;
  }

  function renderLevels(id) {
    curLvl = 0; curTier = 0;
    levelBar(id, 0);
    const g = LIST.find(x => x.id === id) || { name: '' };
    const done = doneList(id);
    const open = nextOpen(id) || (levelsOf(id) + 1);      // أول مستوى مفتوح
    const body = $('game-body');
    body.innerHTML = `
      ${window.dhikrCardHTML ? `<div class="dhikr-slot">${window.dhikrCardHTML(true)}</div>` : ''}
      <p class="hint">${g.name}: ${ar(levelsOf(id))} مستوى بالترتيب — بتفتح مستوى واحد ورا التاني. المستوى اللي تخلصه بيقفل.</p>
      <div class="lv-grid many">${Array.from({ length: levelsOf(id) }, (_, k) => {
        const l = k + 1, d = done.indexOf(l) >= 0, t = tierOf(l), locked = !d && l > open;
        return `<button class="lv t${t} ${d ? 'done' : ''} ${locked ? 'locked' : ''}" data-lv="${l}" ${(d || locked) ? 'disabled' : ''}>
          <b>${locked ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2"/></svg>' : l}</b><small>${d ? '✓ خلص' : locked ? 'مقفول' : TIER_NAME[t]}</small></button>`;
      }).join('')}</div>
      <p class="task-count">خلصت ${done.length} من ${levelsOf(id)}</p>
      <button class="btn ghost small" id="btn-game-list">كل الألعاب</button>`;
    if (window.dhikrWire) window.dhikrWire(body, false);
    body.querySelectorAll('.lv:not(.done):not(.locked)').forEach(b => b.onclick = () => startLevel(id, +b.dataset.lv));
    const bl = body.querySelector('#btn-game-list');
    if (bl) bl.onclick = () => { openList(); API.show('s-games'); };
    API.paint();
  }

  function startLevel(id, l) {
    curId = id; curLvl = l; curTier = tierOf(l);
    if (API.getGameLv && API.getGameLv(id) !== l) {
      if (API.clearGame) API.clearGame(id);
      if (API.setGameLv) API.setGameLv(id, l);
    }
    $('game-body').innerHTML = '';
    levelBar(id, l);
    const ctx = { body: $('game-body'), reward: (n, lb) => reward(n, lb), fail: lb => failCard(lb),
      wireEnd, api: API, lvl: l, tier: curTier };
    if (id === 'clean') return startClean();
    if (id === 'puzzle') return startPuzzle(curTier <= 1 ? 3 : curTier === 2 ? 4 : curTier === 3 ? 5 : 6);
    if (id === 'diff') return startDiff();
    if (window.MINI && window.MINI[id]) return window.MINI[id](ctx);
    $('game-body').innerHTML = '<p class="hint">اللعبة دي لسه مش جاهزة.</p>';
  }

  function failCard(label) {
    setTimeout(wireAd, 0);
    return `<div class="game-done"><h3>لسه!</h3>
      <p class="lead center">${label || 'جرّب تاني.'}</p>
      <button class="btn primary" id="btn-game-again">جرّب المستوى تاني</button>
      <button class="btn ghost small" id="btn-levels">المستويات</button>
      <button class="btn ghost small" id="btn-game-list">كل الألعاب</button>
      <div class="game-ad-wrap">${adBtn()}</div></div>`;
  }

  function fmtCents(c) { return (c % 100 === 0) ? `$${c / 100}` : `${c}¢`; }

  function adBtn() {
    return `<button class="btn ghost small" id="btn-game-ad">شاهد إعلان +${ar(API.adStars || 3)} نجوم</button>`;
  }

  function wireAd() {
    const b = $('btn-game-ad');
    if (!b) return;
    b.onclick = async () => {
      b.disabled = true;
      await API.watchAd('s-game');
      const wrap = b.parentElement;
      if (wrap) {
        const again = document.createElement('div');
        again.innerHTML = adBtn();
        wrap.replaceChild(again.firstElementChild, b);
        wireAd();
      }
    };
  }

  function reward(amount, label) {
    const id = curId, lvl = curLvl;
    const first = !(API.levelDone && API.levelDone(id, lvl));
    if (first && API.markLevel) API.markLevel(id, lvl);
    if (API.clearGame) API.clearGame(id);
    if (first && API.addStars) API.addStars(1);
    setTimeout(wireAd, 0);
    const nxt = nextOpen(id);
    return `<div class="game-done">
      <div class="game-done-emoji">${ART.starIcon("#e0b45c")}</div>
      <h3>خلصت المستوى ${ar(lvl)}!</h3>
      <p class="lead center">${label || ''}</p>
      <p class="level-star">${first ? '+١ نجمة' : 'المستوى ده كان مخلص'} ⭐</p>
      ${nxt ? '' : `<p class="lead center">خلصت كل المستويات! 🎉</p>`}
      <button class="btn primary" id="btn-levels">المستويات</button>
      <button class="btn ghost small" id="btn-game-list">كل الألعاب</button>
      <div class="game-ad-wrap">${adBtn()}</div>
    </div>`;
  }

  /* ---------------- ١) تنظيف الغرفة ---------------- */
  const SPOTS = [
    { x: 66, y: 16, k: 'stain' }, { x: 84, y: 26, k: 'stain' }, { x: 46, y: 12, k: 'stain' },
    { x: 18, y: 74, k: 'sock' }, { x: 30, y: 88, k: 'cup' }, { x: 44, y: 80, k: 'box' },
    { x: 56, y: 90, k: 'toy' }, { x: 70, y: 78, k: 'cup' }, { x: 84, y: 88, k: 'box' },
    { x: 12, y: 88, k: 'toy' }, { x: 62, y: 66, k: 'sock' }, { x: 88, y: 66, k: 'stain' },
  ];
  function startClean() {
    const savedC = API.loadGame('clean') || {};
    const gone = new Set(savedC.gone || []);
    const need = Math.min(SPOTS.length, 5 + curTier * 2);          // ٧ / ٩ / ١١ / ١٢
    const use = SPOTS.slice(0, need);
    const sizeCls = curTier >= 4 ? ' xs' : curTier === 3 ? ' sm' : '';
    const spots = use.map((s, i) =>
      `<button class="spot${sizeCls}" data-i="${i}" style="left:${s.x}%;top:${s.y}%" aria-label="نظّف">${ART.spotIcon(s.k)}</button>`).join('');
    $('game-body').innerHTML = `
      <p class="hint">دوس على كل بقعة وحاجة مرمية عشان تختفي.</p>
      <div class="clean-scene">${ART.messyRoom()}${spots}</div>
      <p class="task-count">نظفت <span id="clean-n">٠</span> من ${ar(need)}</p>`;
    let n = 0;
    $('game-body').querySelectorAll('.spot').forEach(b => {
      const si = +b.dataset.i;
      if (gone.has(si)) { b.classList.add('gone'); n++; }
      b.onclick = () => {
        if (b.classList.contains('gone')) return;
        b.classList.add('gone');
        gone.add(si); API.saveGame('clean', { gone: [...gone] });
        n++;
        $('clean-n').textContent = ar(n);
        if (n === need) {
          setTimeout(() => {
            $('game-body').insertAdjacentHTML('beforeend', reward(60, 'نظفت الغرفة كلها.'));
            wireEnd(() => startClean());
          }, 350);
        }
      };
    });
    $('clean-n').textContent = ar(n);
    API.paint();
  }

  function wireEnd(again) {
    const a = $('btn-game-again'), nx = $('btn-next-lv'), lv = $('btn-levels'), b = $('btn-game-list');
    if (nx) nx.onclick = () => startLevel(curId, +nx.dataset.lv);
    if (lv) lv.onclick = () => renderLevels(curId);
    if (a) a.onclick = () => startLevel(curId, curLvl || 1);
    if (b) b.onclick = () => { openList(); API.show('s-games'); };
  }

  /* ---------------- ٢) البازل ---------------- */
  let puzzleN = 3;
  function puzzleURI(l) {
    // كل مستوى له صورة مختلفة
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(ART.puzzlePic((l || 1) - 1));
  }
  function startPuzzle(n) {
    puzzleN = n;
    const uri = puzzleURI(curLvl);
    const total = n * n;
    const order = Array.from({ length: total }, (_, i) => i).sort(() => Math.random() - 0.5);
    const bg = (i) => {
      const r = Math.floor(i / n), c = i % n;
      const px = n === 1 ? 0 : c * 100 / (n - 1), py = n === 1 ? 0 : r * 100 / (n - 1);
      return `background-image:url('${uri}');background-size:${n * 100}% ${n * 100}%;background-position:${px}% ${py}%`;
    };
    const slots = Array.from({ length: total }, (_, i) => `<div class="pslot" data-slot="${i}"></div>`).join('');
    const pieces = order.map(i => `<button class="ppiece" data-piece="${i}" style="${bg(i)}"></button>`).join('');
    $('game-body').innerHTML = `
      <p class="hint">اختر قطعة من تحت، وبعدين دوس على مكانها في الصورة.</p>
      <div class="pboard" style="grid-template-columns:repeat(${n},1fr)">${slots}</div>
      <div class="ptray" id="ptray" style="grid-template-columns:repeat(${n},1fr)">${pieces}</div>
      <p class="task-count">ركّبت <span id="pz-n">٠</span> من ${ar(total)}</p>`;
    let placed = 0, sel = null;
    const body = $('game-body');
    const placedMap = {};
    const savedP = API.loadGame('puzzle');
    body.querySelectorAll('.ppiece').forEach(p => p.onclick = () => {
      body.querySelectorAll('.ppiece').forEach(x => x.classList.remove('sel'));
      p.classList.add('sel'); sel = p;
    });
    body.querySelectorAll('.pslot').forEach(slot => slot.onclick = () => {
      if (!sel) { API.say('اختر قطعة من تحت الأول.'); return; }
      const idx = +sel.dataset.piece, target = +slot.dataset.slot;
      if (slot.classList.contains('filled')) return;
      if (idx !== target) {
        slot.classList.add('bad');
        setTimeout(() => slot.classList.remove('bad'), 400);
        API.say('مش مكانها. جرّب مكان تاني.');
        return;
      }
      slot.classList.add('filled');
      slot.style.cssText += bg(idx);
      sel.classList.add('used');
      sel.classList.remove('sel');
      sel = null; placed++;
      placedMap[target] = idx;
      API.saveGame('puzzle', { n, placed: placedMap });
      $('pz-n').textContent = ar(placed);
      if (placed === total) {
        localStorage.setItem(P4_KEY, '1');
        setTimeout(() => {
          body.insertAdjacentHTML('beforeend', reward(n === 3 ? 70 : 110, 'ركّبت البازل.'));
          wireEnd(() => startPuzzle(n));
        }, 300);
      }
    });
    if (savedP && savedP.n === n && savedP.placed) {
      Object.keys(savedP.placed).forEach(k => {
        const pi = savedP.placed[k];
        const slot = body.querySelector(`.pslot[data-slot="${k}"]`);
        const pc = body.querySelector(`.ppiece[data-piece="${pi}"]`);
        if (slot && pc) {
          slot.classList.add('filled'); slot.style.cssText += bg(pi);
          pc.classList.add('used'); placedMap[k] = pi; placed++;
        }
      });
      $('pz-n').textContent = ar(placed);
    }
    API.paint();
  }

  /* ---------------- ٣) اجمع الاختلاف ---------------- */
  const DIFFS = [
    { x: 29.5, y: 18.7, label: 'العصفورة في الشباك' },
    { x: 26.8, y: 41.7, label: 'لون الكوباية' },
    { x: 68, y: 24.7, label: 'شمس اللوحة' },
    { x: 9, y: 77.3, label: 'لوح الأرضية' },
    { x: 50, y: 28, label: 'لمبة الأباجورة' },
  ];
  function startDiff() {
    const a = ART.diffScene(0), b = ART.diffScene(1);
    const hit = curTier >= 4 ? 28 : curTier === 3 ? 32 : curTier === 2 ? 38 : 46;
    const spots = side => DIFFS.map((d, i) =>
      `<button class="dspot" data-side="${side}" data-i="${i}" style="left:${d.x}%;top:${d.y}%;width:${hit}px;height:${hit}px"></button>`).join('');
    $('game-body').innerHTML = `
      <p class="hint">فيه ${DIFFS.length} فروق صغيرة بين الصورتين. دوس على الفرق في أي صورة.</p>
      <div class="diff-wrap">
        <div class="diff-img">${a}${spots('a')}</div>
        <div class="diff-img">${b}${spots('b')}</div>
      </div>
      <p class="task-count">لقيت <span id="df-n">0</span> من ${DIFFS.length}</p>`;
    let found = 0; const done = new Set((API.loadGame('diff') || {}).found || []);
    if (done.size) {
      found = done.size;
      $('df-n').textContent = found;
      done.forEach(i => $('game-body').querySelectorAll(`[data-i="${i}"]`).forEach(x => x.classList.add('found')));
    }
    $('game-body').querySelectorAll('.dspot').forEach(s => s.onclick = () => {
      const i = +s.dataset.i;
      if (done.has(i)) return;
      done.add(i); found++;
      API.saveGame('diff', { found: [...done] });
      $('df-n').textContent = found;
      $('game-body').querySelectorAll(`[data-i="${i}"]`).forEach(x => x.classList.add('found'));
      if (found === DIFFS.length) {
        setTimeout(() => {
          $('game-body').insertAdjacentHTML('beforeend', reward(80, 'لقيت الفروق الخمسة.'));
          wireEnd(() => startDiff());
        }, 350);
      }
    });
    API.paint();
  }


  /* ---------------- ألعاب ذكاء ---------------- */
  const CATS = [
    ['تفاح', 'موز', 'عنب', 'خوخ', 'برتقان'],
    ['كنبة', 'سرير', 'كرسي', 'دولاب', 'ترابيزة'],
    ['حلة', 'طبق', 'معلقة', 'كوباية', 'سكينة'],
    ['قميص', 'بنطلون', 'جاكيت', 'جورب', 'طرحة'],
    ['قطة', 'كلب', 'عصفورة', 'بقرة', 'حصان'],
    ['عربية', 'أتوبيس', 'قطر', 'طيارة', 'مركب'],
  ];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuf = a => a.slice().sort(() => Math.random() - 0.5);

  function brainGame(ctx, gen, hint) {
    const T = ctx.tier || 1, total = 35;            // ٣٥ سؤال في كل مستوى
    const saved = ctx.api.loadGame(curId) || {};
    let i = saved.i || 0, right = saved.right || 0;
    if (i >= total) { i = 0; right = 0; }
    const keep = () => ctx.api.saveGame(curId, { i, right });
    function draw() {
      const cur = gen(T);
      ctx.body.innerHTML = `
        <p class="hint">${hint}</p>
        <div class="sent-card q-card">${cur.q}</div>
        <div class="q-options">${cur.options.map(o => `<button class="q-opt" data-a="${o}">${o}</button>`).join('')}</div>
        <p class="task-count">سؤال ${ar(i + 1)} من ${ar(total)} · صح ${ar(right)}</p>`;
      ctx.body.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const ok = b.dataset.a === String(cur.answer);
        if (ok) { b.classList.add('ok'); right++; }
        else {
          b.classList.add('no');
          ctx.body.querySelectorAll('[data-a]').forEach(x => { if (x.dataset.a === String(cur.answer)) x.classList.add('ok'); });
        }
        ctx.body.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
        i++; keep();
        setTimeout(() => {
          if (i >= total) {
            ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, `جاوبت ${ar(right)} من ${ar(total)} صح.`));
            ctx.wireEnd(() => {});
          } else draw();
        }, ok ? 620 : 1050);
      });
      ctx.api.paint();
    }
    draw();
    ctx.api.paint();
  }

  function mathGen(T, lvl) {
    const L = Math.max(1, Math.min(100, lvl || 1));
    const band = L <= 6 ? 0 : L <= 18 ? 1 : L <= 34 ? 2 : L <= 55 ? 3 : L <= 78 ? 4 : 5;
    const pickOp = arr => arr[rnd(0, arr.length - 1)];
    let a, b, c, op, ans;
    if (band === 0) {                                   // ٢–٣ أرقام، ضرب رقمين × رقم
      op = pickOp(['+', '−', '×']);
      if (op === '×') { a = rnd(12, 29); b = rnd(3, 9); }
      else { a = rnd(45, 320); b = rnd(24, 190); }
    } else if (band === 1) {                            // ٣ أرقام + قِسمة ٣ أرقام
      op = pickOp(['+', '−', '×', '÷']);
      if (op === '×') { a = rnd(14, 49); b = rnd(4, 12); }
      else if (op === '÷') { b = rnd(4, 12); ans = rnd(12, 60); a = b * ans; }
      else { a = rnd(120, 760); b = rnd(45, 340); }
    } else if (band === 2) {                            // ٣ أرقام × رقم، قِسمة ٣ أرقام
      op = pickOp(['+', '−', '×', '÷']);
      if (op === '×') { a = rnd(105, 480); b = rnd(3, 9); }
      else if (op === '÷') { b = rnd(3, 9); ans = rnd(20, 120); a = b * ans; }
      else { a = rnd(180, 980); b = rnd(60, 440); }
    } else if (band === 3) {                            // ٣ أرقام × رقمين
      op = pickOp(['×', '÷', '+', '−']);
      if (op === '×') { a = rnd(120, 480); b = rnd(12, 39); }
      else if (op === '÷') { b = rnd(12, 24); ans = rnd(20, 140); a = b * ans; }
      else { a = rnd(340, 980); b = rnd(120, 640); }
    } else if (band === 4) {                            // ٣ × ٢ كبير، قِسمة ٤ أرقام، جمع ٣ أرقام
      op = pickOp(['×', '÷', '+']);
      if (op === '×') { a = rnd(130, 420); b = rnd(24, 89); }
      else if (op === '÷') { b = rnd(12, 36); ans = rnd(30, 190); a = b * ans; }
      else { a = rnd(1200, 4800); b = rnd(340, 1900); c = rnd(90, 640); }
    } else {                                            // ٣ × ٣، قِسمة ٥ أرقام
      op = pickOp(['×', '÷', '−']);
      if (op === '×') { a = rnd(160, 480); b = rnd(35, 96); }
      else if (op === '÷') { b = rnd(18, 48); ans = rnd(40, 240); a = b * ans; }
      else { a = rnd(4000, 9800); b = rnd(1200, 3800); }
    }
    if ((op === '−') && b > a) { const t = a; a = b; b = t; }
    if (ans === undefined) {
      ans = op === '+' ? (c ? a + b + c : a + b) : op === '−' ? a - b : a * b;
    }
    const q = '\u2066' + (op === '+' && c ? `${a} + ${b} + ${c} = ؟` : `${a} ${op} ${b} = ؟`) + '\u2069';
    const opts = new Set([ans]);
    let guard = 0;
    const spread = Math.max(3, Math.round(Math.abs(ans) * 0.12));
    while (opts.size < 4 && guard++ < 80) {
      const d = ans + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * spread));
      if (d >= 0) opts.add(d);
    }
    return { q, answer: String(ans), options: shuf([...opts]).map(String) };
  }

  function patternGen(T) {
    const start = rnd(1, T === 1 ? 5 : 9);
    let terms = [], ans = 0;
    if (T === 1) {
      // فرق متزايد: +٣ +٤ +٥ ...
      const base = rnd(2, 9); let v = start; terms = [];
      for (let k = 1; k <= 4; k++) { terms.push(v); v += base + k; }
      ans = v;
    } else if (T === 2) {
      // ضرب في رقم ثابت
      const m = rnd(3, 4); terms = [0, 1, 2, 3].map(k => start * Math.pow(m, k)); ans = start * Math.pow(m, 4);
    } else if (T === 3) {
      // ×٢ + رقم
      const add = rnd(1, 5); let v = start; terms = [];
      for (let k = 0; k < 4; k++) { terms.push(v); v = v * 2 + add; }
      ans = v;
    } else {
      // مجموع الحدين اللي قبله
      let a = start, b = start + rnd(1, 4); terms = [a, b];
      while (terms.length < 4) { const c = a + b; terms.push(c); a = b; b = c; }
      ans = a + b;
    }
    const opts = new Set([ans]);
    let guard = 0;
    while (opts.size < 4 && guard++ < 60) {
      const d = ans + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * Math.max(2, Math.round(Math.abs(ans) * 0.2))));
      if (d !== ans) opts.add(d);
    }
    return { q: `${terms.map(x => ar(x)).join(' · ')} · ؟`, answer: String(ans), options: shuf([...opts]).map(String) };
  }

  function oddGen(T) {
    // مجموعات متقاربة عشان الاختيار يبقى أصعب
    const GROUPS = [
      ['حلة', 'طاسة', 'مقلوبة', 'صنية', 'كسرولة'],
      ['كنبة', 'فوتيه', 'كرسي', 'بوف', 'سرير'],
      ['قطر', 'مترو', 'ترام', 'أتوبيس', 'ميكروباص'],
      ['تفاح', 'كمثرى', 'خوخ', 'مشمش', 'برقوق'],
      ['قميص', 'بلوزة', 'جاكيت', 'بالطو', 'معطف'],
      ['مفتاح', 'قفل', 'كالون', 'سلك', 'مسمار'],
    ];
    const gi = Math.floor(Math.random() * GROUPS.length);
    let oi = Math.floor(Math.random() * GROUPS.length);
    while (oi === gi) oi = Math.floor(Math.random() * GROUPS.length);
    const n = T <= 1 ? 3 : T === 2 ? 4 : 5;      // عدد عناصر المجموعة نفسها
    const same = shuf(GROUPS[gi].slice()).slice(0, n);
    const odd = GROUPS[oi][Math.floor(Math.random() * GROUPS[oi].length)];
    const items = same.concat([odd]);
    return { q: 'إيه الحاجة الغريبة؟', answer: odd, options: shuf(items) };
  }

  window.MINI = window.MINI || {};
  window.MINI.math = ctx => brainGame(ctx, T => mathGen(T, ctx.lvl), 'اختر الإجابة الصح — بسرعة');
  window.MINI.pattern = ctx => brainGame(ctx, patternGen, 'كمّل النمط: اختار الرقم اللي بعده');
  window.MINI.odd = ctx => brainGame(ctx, oddGen, 'تلاتة من نفس النوع وواحد غريب');


  /* ---------------- مكعبات ٨×٨ ---------------- */
  const SHAPES = [
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]],
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [0, 1], [1, 0]],
    [[0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[0, 1], [1, 0], [1, 1], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  ];
  const BCOLORS = ['#c9a97e', '#9fb59c', '#cfdae2', '#d9a8a8', '#e6c79a', '#a9b8c8', '#d9c3a5'];
  window.MINI.blocks8 = function (ctx) {
    const T = ctx.tier || 1;
    const GOAL = [3, 6, 9, 12][Math.min(3, T - 1)];
    const N = 8;
    let board = Array.from({ length: N }, () => Array(N).fill(null));
    let tray = [], sel = -1, lines = 0, over = false;
    const fill = () => {
      tray = Array.from({ length: 3 }, () => ({ s: SHAPES[Math.floor(Math.random() * SHAPES.length)], c: BCOLORS[Math.floor(Math.random() * BCOLORS.length)] }));
    };
    fill();
    const fits = (sh, r, c) => sh.every(([dr, dc]) => {
      const rr = r + dr, cc = c + dc;
      return rr >= 0 && rr < N && cc >= 0 && cc < N && !board[rr][cc];
    });
    const anyFit = () => tray.some(p => {
      if (!p) return false;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(p.s, r, c)) return true;
      return false;
    });
    function draw() {
      const cells = board.map((row, r) => row.map((v, c) =>
        `<button class="b8c ${v ? 'on' : ''}" data-r="${r}" data-c="${c}" style="${v ? `background:${v}` : ''}"></button>`).join('')).join('');
      const trayHtml = tray.map((p, i) => {
        if (!p) return `<span class="b8p empty"></span>`;
        const maxR = Math.max(...p.s.map(x => x[0])) + 1, maxC = Math.max(...p.s.map(x => x[1])) + 1;
        const mini = Array.from({ length: maxR }, (_, r) => Array.from({ length: maxC }, (_, c) =>
          p.s.some(([dr, dc]) => dr === r && dc === c) ? `<i style="background:${p.c}"></i>` : '<i></i>').join('')).join('');
        return `<button class="b8p ${i === sel ? 'sel' : ''}" data-p="${i}" style="grid-template-columns:repeat(${maxC},1fr)">${mini}</button>`;
      }).join('');
      ctx.body.innerHTML = `
        <p class="hint">اختار قطعة من تحت ودوس على الشبكة — كمّل صف أو عمود يفضلوا يختفوا.</p>
        <div class="b8board">${cells}</div>
        <div class="b8tray">${trayHtml}</div>
        <p class="task-count">صفوف خلصتها <span id="b8n">${ar(lines)}</span> من ${ar(GOAL)}</p>`;
      ctx.body.querySelectorAll('.b8p').forEach(b => b.onclick = () => { const i = +b.dataset.p; if (i >= 0 && tray[i]) { sel = i; draw(); } });
      ctx.body.querySelectorAll('.b8c').forEach(b => b.onclick = () => place(+b.dataset.r, +b.dataset.c));
      ctx.api.paint();
    }
    function place(r, c) {
      if (over || sel < 0) { if (sel < 0) ctx.api.say('اختار قطعة من تحت الأول.'); return; }
      const p = tray[sel];
      if (!p) { sel = -1; draw(); return; }
      if (!fits(p.s, r, c)) { ctx.api.say('مش فاضية هنا — جرّب مكان تاني.'); return; }
      p.s.forEach(([dr, dc]) => { board[r + dr][c + dc] = p.c; });
      tray[sel] = null; sel = -1;
      // امسح الصفوف والأعمدة الكاملة
      const rows = [], cols = [];
      for (let i = 0; i < N; i++) if (board[i].every(Boolean)) rows.push(i);
      for (let j = 0; j < N; j++) if (board.every(row => row[j])) cols.push(j);
      rows.forEach(i => board[i] = Array(N).fill(null));
      cols.forEach(j => board.forEach(row => { row[j] = null; }));
      lines += rows.length + cols.length;
      if (tray.every(x => !x)) fill();
      draw();
      if (lines >= GOAL) {
        over = true;
        ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, `خلصت ${ar(lines)} صف.`));
        ctx.wireEnd(() => {});
        return;
      }
      if (!anyFit()) {
        over = true;
        ctx.body.insertAdjacentHTML('beforeend', ctx.fail('مفيش مكان للقطع — جرّب المستوى تاني.'));
        ctx.wireEnd(() => {});
      }
    }
    draw();
  };

  /* ---------------- سودوكو ---------------- */
  function sudokuFull() {
    const b = Array.from({ length: 9 }, () => Array(9).fill(0));
    const ok = (r, c, v) => {
      for (let i = 0; i < 9; i++) if (b[r][i] === v || b[i][c] === v) return false;
      const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (b[br + i][bc + j] === v) return false;
      return true;
    };
    (function fill(pos) {
      if (pos === 81) return true;
      const r = Math.floor(pos / 9), c = pos % 9;
      const vals = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const v of vals) {
        if (ok(r, c, v)) {
          b[r][c] = v;
          if (fill(pos + 1)) return true;
          b[r][c] = 0;
        }
      }
      return false;
    })(0);
    return b;
  }
  function okCell(b, r, c, v) {
    for (let i = 0; i < 9; i++) if (b[r][i] === v || b[i][c] === v) return false;
    const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (b[br + i][bc + j] === v) return false;
    return true;
  }
  function countSol(b, limit) {
    let best = -1, bestC = null;
    for (let i = 0; i < 81; i++) {
      const r = (i / 9) | 0, c = i % 9;
      if (b[r][c]) continue;
      const cand = [];
      for (let v = 1; v <= 9; v++) if (okCell(b, r, c, v)) cand.push(v);
      if (!cand.length) return 0;
      if (!bestC || cand.length < bestC.length) { best = i; bestC = cand; if (cand.length === 1) break; }
    }
    if (best < 0) return 1;
    const br = (best / 9) | 0, bc = best % 9;
    let total = 0;
    for (const v of bestC) {
      b[br][bc] = v;
      total += countSol(b, limit - total);
      b[br][bc] = 0;
      if (total >= limit) break;
    }
    return total;
  }
  function sudokuPuzzle(target) {
    const sol = sudokuFull();
    const puz = sol.map(r => r.slice());
    let blanks = 0;
    for (const i of shuf(Array.from({ length: 81 }, (_, k) => k))) {
      if (blanks >= target) break;
      const r = (i / 9) | 0, c = i % 9, v = puz[r][c];
      puz[r][c] = 0;
      if (countSol(puz.map(x => x.slice()), 2) !== 1) puz[r][c] = v;
      else blanks++;
    }
    return { sol, given: puz };
  }
  window.MINI.sudoku = function (ctx) {
    const T = ctx.tier || 1;
    const BLANKS = [50, 54, 57, 60][Math.min(3, T - 1)];
    const saved = ctx.api.loadGame('sudoku') || {};
    let sol, given, cur;
    if (saved.sol) {
      sol = saved.sol; given = saved.given; cur = saved.cur;
    } else {
      const pz = sudokuPuzzle(BLANKS);
      sol = pz.sol; given = pz.given;
      cur = given.map(r => r.slice());
      ctx.api.saveGame('sudoku', { sol, given, cur });
    }
    let sel = null;
    const keep = () => ctx.api.saveGame('sudoku', { sol, given, cur });
    const bad = (r, c, v) => {
      if (!v) return false;
      for (let i = 0; i < 9; i++) if (i !== c && cur[r][i] === v) return true;
      for (let i = 0; i < 9; i++) if (i !== r && cur[i][c] === v) return true;
      const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const rr = br + i, cc = bc + j;
        if ((rr !== r || cc !== c) && cur[rr][cc] === v) return true;
      }
      return false;
    };
    const filled = () => cur.every(r => r.every(Boolean));
    function draw() {
      const cells = cur.map((row, r) => row.map((v, c) => {
        const fix = !!given[r][c];
        const cls = ['sdc', fix ? 'fix' : '', sel && sel[0] === r && sel[1] === c ? 'sel' : '',
          !fix && bad(r, c, v) ? 'bad' : ''].join(' ');
        return `<button class="${cls}" data-r="${r}" data-c="${c}" style="border-right-width:${(c + 1) % 3 === 0 && c !== 8 ? 2 : 1}px;border-bottom-width:${(r + 1) % 3 === 0 && r !== 8 ? 2 : 1}px">${v ? ar(v) : ''}</button>`;
      }).join('')).join('');
      const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="sdnum" data-n="${n}">${ar(n)}</button>`).join('');
      ctx.body.innerHTML = `
        <p class="hint">دوس على خانة فاضية وبعدين على الرقم — كل صف وعمود ومربع فيه ١ لـ٩ مرة واحدة.</p>
        <div class="sdgrid">${cells}</div>
        <div class="sdpad">${pad}<button class="sdnum erase" data-n="0">امسح</button></div>
        <p class="task-count">فاضل <span id="sdn">${ar(cur.flat().filter(v => !v).length)}</span> خانة</p>`;
      ctx.body.querySelectorAll('.sdc').forEach(b => b.onclick = () => {
        const r = +b.dataset.r, c = +b.dataset.c;
        if (given[r][c]) return;
        sel = [r, c]; draw();
      });
      ctx.body.querySelectorAll('.sdnum').forEach(b => b.onclick = () => {
        if (!sel) { ctx.api.say('اختار خانة الأول.'); return; }
        const v = +b.dataset.n;
        cur[sel[0]][sel[1]] = v;
        keep(); draw();
        if (filled() && cur.every((row, r) => row.every((v2, c) => !bad(r, c, v2)))) {
          ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, 'حلّيت السودوكو.'));
          ctx.wireEnd(() => {});
        }
      });
      ctx.api.paint();
    }
    draw();
  };


  /* ---------------- تلوين بالأرقام ---------------- */
  const CCOLS = ['', '#d9a8a8', '#9fb59c', '#cfdae2', '#e6c79a', '#d9a8d8', '#a9b8c8', '#f2d98a'];
  const CPICS = [
    { name: 'وردة', regions: [
      { c: 1, s: '<circle cx="160" cy="86" r="26"/>', t: [160, 86] },
      { c: 1, s: '<circle cx="126" cy="112" r="24"/>', t: [126, 112] },
      { c: 1, s: '<circle cx="194" cy="112" r="24"/>', t: [194, 112] },
      { c: 7, s: '<circle cx="160" cy="128" r="20"/>', t: [160, 128] },
      { c: 2, s: '<rect x="155" y="148" width="10" height="60"/>', t: [168, 175] },
      { c: 2, s: '<ellipse cx="132" cy="176" rx="22" ry="11"/>', t: [132, 176] },
      { c: 2, s: '<ellipse cx="188" cy="190" rx="22" ry="11"/>', t: [188, 190] },
      { c: 4, s: '<path d="M126 208 h68 l-8 34 h-52z"/>', t: [160, 226] },
    ] },
    { name: 'بيت', regions: [
      { c: 1, s: '<path d="M60 110 L160 40 L260 110z"/>', t: [160, 96] },
      { c: 4, s: '<rect x="80" y="110" width="160" height="100"/>', t: [160, 150] },
      { c: 6, s: '<rect x="140" y="150" width="42" height="60"/>', t: [161, 190] },
      { c: 3, s: '<rect x="96" y="126" width="34" height="30"/>', t: [113, 144] },
      { c: 3, s: '<rect x="192" y="126" width="34" height="30"/>', t: [209, 144] },
      { c: 7, s: '<circle cx="272" cy="60" r="24"/>', t: [272, 60] },
      { c: 2, s: '<rect x="0" y="210" width="320" height="50"/>', t: [40, 236] },
    ] },
    { name: 'سمكة', regions: [
      { c: 4, s: '<ellipse cx="150" cy="120" rx="76" ry="46"/>', t: [150, 120] },
      { c: 1, s: '<path d="M226 120 l54 -30 v60z"/>', t: [250, 120] },
      { c: 1, s: '<path d="M140 74 l20 -30 l20 30z"/>', t: [160, 58] },
      { c: 6, s: '<circle cx="112" cy="108" r="10"/>', t: [112, 108] },
      { c: 3, s: '<circle cx="196" cy="70" r="9"/>', t: [196, 70] },
      { c: 3, s: '<circle cx="216" cy="52" r="6"/>', t: [216, 52] },
      { c: 2, s: '<path d="M0 190 q80 -20 160 0 t160 0 v70 H0z"/>', t: [40, 226] },
    ] },
    { name: 'قطة', regions: [
      { c: 4, s: '<circle cx="160" cy="92" r="46"/>', t: [160, 92] },
      { c: 4, s: '<path d="M124 60 l-6 -34 l30 18z"/>', t: [128, 48] },
      { c: 4, s: '<path d="M196 60 l6 -34 l-30 18z"/>', t: [192, 48] },
      { c: 3, s: '<ellipse cx="160" cy="176" rx="56" ry="40"/>', t: [160, 186] },
      { c: 6, s: '<circle cx="144" cy="84" r="7"/>', t: [144, 84] },
      { c: 6, s: '<circle cx="176" cy="84" r="7"/>', t: [176, 84] },
      { c: 1, s: '<path d="M152 104 l8 8 l8 -8z"/>', t: [160, 106] },
      { c: 2, s: '<rect x="0" y="212" width="320" height="48"/>', t: [40, 236] },
    ] },
  ];
  window.MINI.color = function (ctx) {
    const picIdx = (curLvl - 1) % CPICS.length;
    const pic = CPICS[picIdx];
    const savedC = ctx.api.loadGame('color') || {};
    const filledMap = savedC.filled || {};
    let selC = 0;
    const total = pic.regions.length;
    const doneCount = () => Object.keys(filledMap).length;
    function draw() {
      const shapes = pic.regions.map((r, i) => {
        const done = filledMap[i];
        const fill = done ? CCOLS[r.c] : '#ffffff';
        return `<g class="cgrp" data-i="${i}">
          <g fill="${fill}" stroke="#b9b2a4" stroke-width="2">${r.s}</g>
          <text x="${r.t[0]}" y="${r.t[1]}" text-anchor="middle" dominant-baseline="middle" font-size="15" font-weight="700" fill="${done ? '#ffffff' : '#8b8a80'}" pointer-events="none">${ar(r.c)}</text>
        </g>`;
      }).join('');
      const pal = [1, 2, 3, 4, 5, 6, 7].map(n =>
        `<button class="cpal ${selC === n ? 'sel' : ''}" data-c="${n}" style="background:${CCOLS[n]}">${ar(n)}</button>`).join('');
      ctx.body.innerHTML = `
        <p class="hint">اختار لون، وبعدين دوس على الجزء اللي فيه نفس الرقم.</p>
        <div class="cwrap"><svg viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg">${shapes}</svg></div>
        <div class="cpalette">${pal}</div>
        <p class="task-count">لوّنت <span id="cn">${ar(doneCount())}</span> من ${ar(total)}</p>`;
      ctx.body.querySelectorAll('.cpal').forEach(b => b.onclick = () => { selC = +b.dataset.c; draw(); });
      ctx.body.querySelectorAll('.cgrp').forEach(g => g.onclick = () => {
        const i = +g.dataset.i, r = pic.regions[i];
        if (filledMap[i]) return;
        if (!selC) { ctx.api.say('اختار لون من تحت الأول.'); return; }
        if (selC !== r.c) { ctx.api.say('اللون مش هو — شوف الرقم اللي على الجزء.'); return; }
        filledMap[i] = true;
        ctx.api.saveGame('color', { filled: filledMap });
        draw();
        if (doneCount() === total) {
          ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, 'لوّنت الصورة كلها.'));
          ctx.wireEnd(() => {});
        }
      });
      ctx.api.paint();
    }
    draw();
  };

  return { names, init, openList, play };
})();
/* games2.js — كمّل السطر، نشان، أسئلة، ألغاز، ترتيب أثاث. */
'use strict';
window.MINI = window.MINI || {};
(function () {
  const ar = n => String(n);
  const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
  let QD = null;
  const data = async () => { if (!QD) QD = await fetch('data/quiz.json').then(r => r.json()); return QD; };
  const restart = (ctx, id) => window.MINI[id](ctx);

  /* ---------- كمّل السطر ---------- */
  window.MINI.blocks = async function (ctx) {
    const d = await data();
    let i = (ctx.api.loadGame('blocks') || {}).i || 0;
    const TOTAL = 35;                                // ٣٥ سطر في كل مستوى
    // كل مستوى له مجموعة جمل مختلفة (مفيش تكرار بين المستويات)
    const lvl = Math.max(1, ctx.lvl || 1);
    const TP = [1, 2, 4, 1, 3, 2, 4, 1, 2, 3, 4, 3];
    let OFF = 0;
    for (let k = 1; k < lvl; k++) OFF += 35;
    OFF = OFF % Math.max(1, d.sentences.length);
    function draw() {
      const s = d.sentences[(OFF + i) % d.sentences.length];
      ctx.body.innerHTML = `
        <p class="hint">اختر الكلمة اللي تكمّل السطر</p>
        <div class="sent-card">${s.text.replace('___', '<span class="blank">؟ ؟</span>')}</div>
        <div class="blocks">${shuffle(s.options).map(o => `<button class="block" data-w="${o}">${o}</button>`).join('')}</div>
        <p class="task-count">${ar(i)} من ${ar(TOTAL)}</p>`;
      ctx.body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
        if (b.dataset.w === s.answer) {
          b.classList.add('ok'); i++;
          ctx.api.saveGame('blocks', { i });
          if (i >= TOTAL) { done(); return; }
          setTimeout(draw, 500);
        } else {
          b.classList.add('no');
          setTimeout(() => b.classList.remove('no'), 420);
        }
      });
    }
    function done() {
      ctx.body.insertAdjacentHTML('beforeend', ctx.reward(70, 'كمّلتي كل السطور.'));
      ctx.wireEnd(() => restart(ctx, 'blocks'));
    }
    draw();
    ctx.api.paint();
  };

  /* ---------- أسئلة / ألغاز ---------- */
  function qgame(ctx, id, key, total, reward) {
    const saved = ctx.api.loadGame(id) || {};
    let i = saved.i || 0, right = saved.right || 0;
    data().then(d => {
      const items = d[key];
      function draw() {
        const q = items[i % items.length];
        ctx.body.innerHTML = `
          <p class="hint">${key === 'riddles' ? 'فكّر شوية وبعدين اختر' : 'اختر الإجابة الصح'}</p>
          <div class="sent-card q-card">${q.q}</div>
          <div class="q-options">${shuffle(q.options).map(o => `<button class="q-opt" data-a="${o}">${o}</button>`).join('')}</div>
          <p class="task-count">سؤال ${ar(i + 1)} من ${ar(total)} · صح ${ar(right)}</p>`;
        ctx.body.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
          if (b.dataset.a === q.answer) { b.classList.add('ok'); right++; }
          else {
            b.classList.add('no');
            ctx.body.querySelectorAll('[data-a]').forEach(x => { if (x.dataset.a === q.answer) x.classList.add('ok'); });
          }
          ctx.body.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
          i++; ctx.api.saveGame(id, { i, right });
          setTimeout(() => { if (i >= total) fin(); else draw(); }, 900);
        });
      }
      function fin() {
        const bonus = Math.round(reward * (right / total));
        ctx.body.insertAdjacentHTML('beforeend', ctx.reward(bonus, `جاوبت ${ar(right)} من ${ar(total)} صح.`));
        ctx.wireEnd(() => restart(ctx, id));
      }
      draw();
      ctx.api.paint();
    });
  }
  /* أسئلة: عدد الأسئلة على حسب صعوبة المستوى */
  window.MINI.quiz = function (ctx) {
    const T = ctx.tier || 1;
    const total = 35;                                 // ٣٥ سؤال في كل مستوى
    data().then(d => {
      const want = T <= 1 ? [1] : T === 2 ? [2] : T === 3 ? [2, 3] : [3];
      const picked = d.questions.filter(q => want.indexOf(q.tier || 1) >= 0);
      const bank = picked.length >= total ? picked : d.questions;
      const saved = ctx.api.loadGame('quiz') || {};
      const lvlOff = ((ctx.lvl || 1) * 29) % Math.max(1, bank.length);
      const rotated = bank.slice(lvlOff).concat(bank.slice(0, lvlOff));
      let order = (saved.order && saved.order.length === total) ? saved.order : shuffle(rotated.map((_, k) => k)).slice(0, total);
      let i = saved.i || 0, right = saved.right || 0;
      if (i >= total) { i = 0; right = 0; }
      const keep = () => ctx.api.saveGame('quiz', { order, i, right });
      function draw() {
        const q = rotated[order[i]];
        ctx.body.innerHTML = `
          <p class="hint">اختر الإجابة الصح</p>
          <div class="sent-card q-card">${q.q}</div>
          <div class="q-options">${shuffle(q.options).map(o => `<button class="q-opt" data-a="${o}">${o}</button>`).join('')}</div>
          <p class="task-count">سؤال ${ar(i + 1)} من ${ar(total)} · صح ${ar(right)}</p>`;
        ctx.body.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
          const ok = b.dataset.a === q.answer;
          if (ok) { b.classList.add('ok'); right++; }
          else {
            b.classList.add('no');
            ctx.body.querySelectorAll('[data-a]').forEach(x => { if (x.dataset.a === q.answer) x.classList.add('ok'); });
          }
          ctx.body.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
          i++; keep();
          setTimeout(() => {
            if (i >= total) {
              ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, `جاوبت ${ar(right)} من ${ar(total)} صح.`));
              ctx.wireEnd(() => {});
            } else draw();
          }, ok ? 650 : 1100);
        });
        ctx.api.paint();
      }
      draw();
      ctx.api.paint();
    });
  };
  window.MINI.riddles = ctx => qgame(ctx, 'riddles', 'riddles', 3 + (ctx.tier || 1), 90);

  /* ---------- نشان ---------- */
  window.MINI.badge = function (ctx) {
    const T = ctx.tier || 1;
    const NEED = 4 + T * 2, TOTAL = NEED + 4;
    const LIFE = 1750 - T * 220, GAP = 950 - T * 110;
    let got = (ctx.api.loadGame('badge') || {}).got || 0, spawned = got, live = null;
    ctx.body.innerHTML = `
      <p class="hint">النشان بيظهر وبيختفي بسرعة — دوس عليه قبل ما يغيب.</p>
      <div class="badge-zone" id="bz"></div>
      <p class="task-count">جمعت <span id="bd-n">${ar(got)}</span> من ${ar(NEED)}</p>`;
    const zone = document.getElementById('bz');
    function spawn() {
      if (spawned >= TOTAL || got >= NEED) return end();
      spawned++;
      const b = document.createElement('button');
      b.className = 'badge';
      b.style.left = (10 + Math.random() * 70) + '%';
      b.style.top = (12 + Math.random() * 62) + '%';
      b.innerHTML = ART.albumIcon('star', '#e0b45c');
      b.onclick = () => {
        if (b.dataset.got) return;
        b.dataset.got = '1';
        b.classList.add('got');
        got++;
        ctx.api.saveGame('badge', { got });
        document.getElementById('bd-n').textContent = ar(got);
        if (got >= NEED) setTimeout(end, 300);
      };
      zone.appendChild(b);
      setTimeout(() => { if (!b.dataset.got) b.remove(); }, LIFE);
      setTimeout(spawn, GAP);
    }
    function end() {
      if (zone.dataset.ended) return;
      zone.dataset.ended = '1';
      zone.querySelectorAll('.badge').forEach(b => b.remove());
      if (got >= NEED) {
        ctx.body.insertAdjacentHTML('beforeend', ctx.reward(70, `جمعت ${ar(got)} نشان.`));
      } else {
        ctx.body.insertAdjacentHTML('beforeend', `<div class="game-done"><h3>فاتك ${ar(NEED - got)} نشان</h3>
          <p class="lead center">جرّب تاني، بسرعة شوية.</p>
          <button class="btn primary" id="btn-game-again">العب تاني</button>
          <button class="btn ghost small" id="btn-game-list">كل الألعاب</button></div>`);
      }
      ctx.wireEnd(() => restart(ctx, 'badge'));
    }
    spawn();
    ctx.api.paint();
  };

  /* ---------- ترتيب أثاث: أوضة مقلوبة ترتبها ---------- */
  const FURN = [
    { id: 'sofa', name: 'الكنبة', x: 52, y: 72, w: 132, rot: -14 },
    { id: 'table', name: 'الطاولة', x: 78, y: 76, w: 84, rot: 22 },
    { id: 'lamp', name: 'اللمبة', x: 52, y: 16, w: 54, rot: 118 },
    { id: 'rug', name: 'السجادة', x: 50, y: 88, w: 150, rot: -8 },
    { id: 'plant', name: 'النبات', x: 88, y: 66, w: 60, rot: 96 },
    { id: 'picture', name: 'اللوحة', x: 70, y: 22, w: 60, rot: -70 },
    { id: 'chair', name: 'الكرسي', x: 22, y: 78, w: 64, rot: 140 },
    { id: 'shelf', name: 'الرف', x: 22, y: 24, w: 64, rot: 62 },
  ];
  window.MINI.arrange = function (ctx) {
    const T = ctx.tier || 1;
    const need = Math.min(FURN.length, 4 + T);        // ٥ / ٦ / ٧ / ٨
    const items = FURN.slice(0, need);
    const savedA = ctx.api.loadGame('arrange') || {};
    const placedSet = new Set(savedA.placed || []);
    let sel = null;
    const total = items.length;
    const done = () => placedSet.size;
    function draw() {
      const slots = items.map(it => `<button class="tidy-slot ${placedSet.has(it.id) ? 'done' : ''}" data-zone="${it.id}"
        style="left:${it.x}%;top:${it.y}%;width:${it.w}px">
        ${placedSet.has(it.id) ? `<span class="tidy-piece">${ART.furn(it.id)}</span>` : `<span class="tidy-ghost">${it.name}</span>`}
      </button>`).join('');
      const pile = items.filter(it => !placedSet.has(it.id)).map(it =>
        `<button class="tidy-item ${sel === it.id ? 'sel' : ''}" data-item="${it.id}"
          style="transform:rotate(${it.rot}deg)">${ART.furn(it.id)}</button>`).join('');
      ctx.body.innerHTML = `
        <p class="hint">الأوضة مقلوبة — اختار قطعة من الأرض ودوس على مكانها الصح.</p>
        <div class="tidy-room">${ART.tidyRoom()}${slots}</div>
        <div class="tidy-pile">${pile || '<span class="tidy-empty">الأوضة بقت مرتبة ✓</span>'}</div>
        <p class="task-count">رتّبت <span id="tidy-n">${ar(done())}</span> من ${ar(total)}</p>`;
      ctx.body.querySelectorAll('.tidy-item').forEach(b => b.onclick = () => {
        sel = (sel === b.dataset.item) ? null : b.dataset.item;
        draw();
      });
      ctx.body.querySelectorAll('.tidy-slot').forEach(z => z.onclick = () => {
        if (placedSet.has(z.dataset.zone)) return;
        if (!sel) { ctx.api.say('اختار قطعة من الأرض الأول.'); return; }
        if (sel !== z.dataset.zone) {
          z.classList.add('bad');
          setTimeout(() => z.classList.remove('bad'), 420);
          ctx.api.say('مش المكان ده — جرّب مكان تاني.');
          return;
        }
        placedSet.add(sel); sel = null;
        ctx.api.saveGame('arrange', { placed: [...placedSet] });
        draw();
        if (placedSet.size === total) {
          setTimeout(() => {
            ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, 'رتّبت الأوضة كلها.'));
            ctx.wireEnd(() => {});
          }, 350);
        }
      });
      ctx.api.paint();
    }
    draw();
  };
})();
/* games3.js — لعبة ذاكرة، بيتزا وحلويات، مزرعة. */
'use strict';
window.MINI = window.MINI || {};
(function () {
  const ar = n => String(n);
  const money = n => (window.fmtMoney ? window.fmtMoney(n) : ar(n));
  const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
  const restart = (ctx, id) => window.MINI[id](ctx);

  /* ---------- لعبة ذاكرة ---------- */
  const PAIRS = [
    ['key', '#c9a86a'], ['vase', '#cfdae2'], ['pan', '#8d9694'], ['toy', '#e6cdc9'],
    ['mirror', '#cfdae2'], ['plate', '#e0a86a'], ['cup', '#9fb59c'], ['star', '#e0b45c'],
  ];
  window.MINI.memory = function (ctx) {
    const savedM = ctx.api.loadGame('memory') || {};
    const pool = ART.memoryPool();                       // ٢٤ صورة مختلفة
    const pairs = Math.min(pool.length, 6 + (ctx.tier || 1) * 2);   // ٨ / ١٠ / ١٢ / ١٤ زوج
    const deck = shuffle(pool.slice()).slice(0, pairs);
    const cards = savedM.order
      ? savedM.order.map(pid => ({ id: pid, svg: pool[pid].svg }))
      : shuffle(deck.concat(deck).map((p, i) => ({ id: i % pairs, svg: p.svg })));
    const doneSet = new Set(savedM.done || []);
    if (!savedM.order) ctx.api.saveGame('memory', { order: cards.map(c => c.id), done: [], tries: 0 });
    let open = [], lock = false, matched = doneSet.size, tries = savedM.tries || 0;
    ctx.body.innerHTML = `
      <p class="hint">اقلب كرتين — لو نفس الحاجة تفضل مكشوفة.</p>
      <div class="mem-grid">${cards.map((c, i) => `<button class="mem-card" data-i="${i}">
        <span class="mem-face">?</span><span class="mem-ico">${c.svg}</span></button>`).join('')}</div>
      <p class="task-count">لقيت <span id="mm-n">${ar(matched)}</span> من ${ar(pairs)} · محاولات ${ar(tries)}</p>`;
    ctx.body.querySelectorAll('.mem-card').forEach(b => {
      if (doneSet.has(+b.dataset.i)) b.classList.add('done', 'open');
    });
    ctx.body.querySelectorAll('.mem-card').forEach(b => b.onclick = () => {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open');
      open.push(b);
      if (open.length === 2) {
        lock = true; tries++;
        const [a, c] = open;
        if (cards[+a.dataset.i].id === cards[+c.dataset.i].id) {
          a.classList.add('done'); c.classList.add('done');
          matched++; open = []; lock = false;
          doneSet.add(+a.dataset.i); doneSet.add(+c.dataset.i);
          ctx.api.saveGame('memory', { order: cards.map(x => x.id), done: [...doneSet], tries });
          document.getElementById('mm-n').textContent = ar(matched);
          document.querySelector('.task-count').textContent = `لقيت ${ar(matched)} من ${ar(pairs)} · محاولات ${ar(tries)}`;
          if (matched === pairs) {
            setTimeout(() => {
              ctx.body.insertAdjacentHTML('beforeend', ctx.reward(80, 'لقيت كل الكروت.'));
              ctx.wireEnd(() => restart(ctx, 'memory'));
            }, 350);
          }
        } else {
          setTimeout(() => {
            a.classList.remove('open'); c.classList.remove('open');
            open = []; lock = false;
            document.querySelector('.task-count').textContent = `لقيت ${ar(matched)} من ${ar(pairs)} · محاولات ${ar(tries)}`;
          }, 700);
        }
      }
    });
    ctx.api.paint();
  };

  /* ---------- بيتزا وحلويات: محل واسع وطابور ناس ---------- */
  const MENU = [
    { id: 'pizza', name: 'بيتزا', needs: ['عجين', 'جبنة'], color: '#d9825f' },
    { id: 'cake', name: 'كيك', needs: ['دقيق', 'سكر'], color: '#e6c79a' },
    { id: 'donut', name: 'دونات', needs: ['عجين', 'سكر'], color: '#d9a86a' },
    { id: 'juice', name: 'عصير', needs: ['برتقان', 'سكر'], color: '#e6a24a' },
  ];
  const ING = ['عجين', 'جبنة', 'دقيق', 'سكر', 'برتقان', 'شوكولاتة', 'طماطم'];
  const PEOPLE = ['#d9a8a8', '#9fb59c', '#cfdae2', '#e6c79a', '#b9a8d9', '#d9c3a5'];
  window.MINI.shop = function (ctx) {
    const T = ctx.tier || 1;
    const orders = 50;                                       // ٥٠ طلب في كل مستوى
    const savedS = ctx.api.loadGame('shop') || {};
    const makeQueue = () => Array.from({ length: orders }, (_, k) => MENU[(k + Math.floor(Math.random() * MENU.length)) % MENU.length])
      .map((m, i) => ({ dish: m.id, color: PEOPLE[i % PEOPLE.length], needs: m.needs.slice(0, T >= 3 ? 3 : 2).concat(T >= 3 ? ['شوكولاتة'] : []) }));
    let queue = savedS.queue && savedS.queue.length ? savedS.queue : makeQueue();
    let served = savedS.served || 0, picked = savedS.picked || [], baked = !!savedS.baked, baking = false;
    const keep = () => ctx.api.saveGame('shop', { queue, served, picked, baked });
    const cur = () => queue[0];
    const dishOf = id => MENU.find(m => m.id === id) || MENU[0];
    function draw() {
      const people = queue.map((q, i) => {
        const d = dishOf(q.dish);
        const left = 12 + i * 17;                            // الطابور واقف
        return `<div class="shop-person ${i === 0 ? 'front' : ''}" style="left:${left}%">
          ${i === 0 ? `<div class="shop-bubble"><b>${d.name}</b><span>${q.needs.join(' + ')}</span></div>` : ''}
          <div class="shop-fig">${ART.person(q.color, 'hijab')}</div>
        </div>`;
      }).join('');
      const ing = ING.map(n => `<button class="shop-ing ${picked.includes(n) ? 'on' : ''}" data-ing="${n}">${n}</button>`).join('');
      const mixed = cur() && cur().needs.every(n => picked.includes(n)) && picked.length === cur().needs.length;
      const ready = mixed && baked;
      ctx.body.innerHTML = `
        <p class="hint">فيه طابور ناس في المحل — جهّز طلب اللي قدامك وقدّمه.</p>
        <div class="shop-scene">${ART.shopScene()}
          <button class="shop-oven ${mixed ? 'hot' : ''} ${baked ? 'done' : ''}" id="oven">
            <span class="oven-ico">${baked ? '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 12l8 8 8-8" stroke="#3c5a50" stroke-width="3" fill="none"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2c3 5 6 6 6 10a6 6 0 1 1-12 0c0-4 3-5 6-10z" fill="#d9825f"/></svg>'}</span>
            <span class="oven-txt">${baking ? 'بيتعمل…' : baked ? 'الطلب جاهز' : mixed ? 'دوس على الفرن' : 'الفرن'}</span>
          </button>
          <div class="shop-queue">${people}</div></div>
        <div class="shop-ing-row">${ing}</div>
        <button class="btn primary" id="serve" ${ready ? '' : 'disabled'}>قدّم الطلب</button>
        <p class="task-count">خدمت ${served} من ${orders}</p>`;
      ctx.body.querySelectorAll('.shop-ing').forEach(b => b.onclick = () => {
        const n = b.dataset.ing;
        if (picked.includes(n)) picked = picked.filter(x => x !== n);
        else if (cur() && picked.length < cur().needs.length) picked.push(n);
        keep(); draw();
      });
      const ov = document.getElementById('oven');
      if (ov) ov.onclick = () => {
        if (baked || baking) return;
        if (!mixed) { ctx.api.say('لسه محتاج المكونات الأول.'); return; }
        baking = true; draw();
        setTimeout(() => {
          baking = false; baked = true; keep(); draw();
        }, 1400);
      };
      const s = document.getElementById('serve');
      if (s) s.onclick = () => {
        served++; queue.shift(); picked = []; baked = false; keep();
        if (!queue.length) {
          ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, `خدمت ${orders} زباين.`));
          ctx.wireEnd(() => {});
          return;
        }
        draw();
      };
      ctx.api.paint();
    }
    draw();
  };

  window.MINI.farm = function (ctx) {
    const T = ctx.tier || 1, LVL = ctx.lvl || 1;
    const ORDERS = 100;                                  // كل مستوى ١٠٠ طلب
    const s = ctx.api.loadGame('farm') || {};
    const now = () => Date.now();
    const stock = Object.assign({ milk: 0, eggs: 0, eggsB: 0, wool: 0, wheat: 0, flowers: 0, cheese: 0, butter: 0, flour: 0, ghee: 0 }, s.stock || {});
    const t = Object.assign({ cow: 0, hen: 0, henB: 0, sheep: 0, wheat: 0, flowers: 0 }, s.t || {});
    const served = s.served || 0;
    // اللي بيفتح مع المستويات: لبن وبيض من الأول، وبعدها حاجات جديدة كل مستوى
    const unlockAt = { milk: 1, eggs: 1, eggsB: 2, flowers: 3, cheese: 2, wool: 3, wheat: 4, butter: 5, flour: 6, ghee: 7 };
    const unlocked = k => LVL >= (unlockAt[k] || 1);
    const PROD = {
      milk: { name: 'لبن', icon: '🥛', price: 20, every: 300000 },   // البقرة: أزازة كل ٥ دقايق
      eggs: { name: 'بيض أبيض', icon: '🥚', price: 15, every: 20000 },
      eggsB: { name: 'بيض بني', icon: '🥚', price: 18, every: 25000 },
      wool: { name: 'صوف', icon: '🧶', price: 30, every: 40000 },
      wheat: { name: 'قمح', icon: '🌾', price: 25, every: 900000 },   // ١٥ دقيقة
      cheese: { name: 'جبنة', icon: '🧀', price: 45, every: 0 },
      butter: { name: 'زبدة', icon: '🧈', price: 50, every: 0 },
      flour: { name: 'دقيق', icon: '🌾', price: 55, every: 0 },
      ghee: { name: 'سمن', icon: '🫕', price: 70, every: 0 },
      flowers: { name: 'ورد', icon: '🌷', price: 40, every: 900000 },  // ١٥ دقيقة
    };
    const ORDER_POOL = ['milk', 'eggs', 'eggsB', 'cheese', 'wool', 'wheat', 'flowers', 'butter', 'flour', 'ghee'].filter(unlocked);
    const pickOrder = () => ORDER_POOL[Math.floor(Math.random() * ORDER_POOL.length)];
    let want = s.want && s.want.length ? s.want : Array.from({ length: ORDERS }, pickOrder);
    let served0 = served;
    const keep = () => ctx.api.saveGame('farm', { stock, t, served: served0, want });
    // منتجات البهيمة جاهزة؟
    const ready = k => !PROD[k].every || (now() - (t[k] || 0) >= PROD[k].every);
    const left = k => Math.max(0, PROD[k].every - (now() - (t[k] || 0)));
    const mmss = ms => { const m = Math.floor(ms / 60000), sec = Math.floor((ms % 60000) / 1000); return m + ':' + String(sec).padStart(2, '0'); };

    function draw() {
      const cur = want[0];
      const have = cur ? stock[cur] : 0;
      const animals = `
        <button class="animal cow" id="p-cow" ${ready('milk') ? '' : 'disabled'}>${ART.animal('cow')}<span>بقرة</span>
          <small>${ready('milk') ? 'لبن جاهز' : mmss(left('milk'))}</small></button>
        <button class="animal hen" id="p-eggs" ${ready('eggs') ? '' : 'disabled'}>${ART.animal('chicken')}<span>فرخة بيضة</span>
          <small>${ready('eggs') ? 'بيض أبيض جاهز' : mmss(left('eggs'))}</small></button>
        ${unlocked('eggsB') ? `<button class="animal hen" id="p-eggsB" ${ready('eggsB') ? '' : 'disabled'}>${ART.animal('chicken')}<span>فرخة بني</span>
          <small>${ready('eggsB') ? 'بيض بني جاهز' : mmss(left('eggsB'))}</small></button>` : ''}
        ${unlocked('wool') ? `<button class="animal cow2" id="p-wool" ${ready('wool') ? '' : 'disabled'}>${ART.animal('sheep')}<span>خروف</span>
          <small>${ready('wool') ? 'صوف جاهز' : mmss(left('wool'))}</small></button>` : ''}`;
      ctx.body.innerHTML = `
        <p class="hint">البقرة بتدي أزازة لبن كل ٥ دقايق، والفرخة بيض، والخروف صوف. ازرع قمح وورد واحصدهم، وبيّع للزباين.</p>
        <div class="farm-scene">${ART.farmScene()}</div>
        <div class="farm-animals">${animals}</div>
        <div class="farm-stock">${ORDER_POOL.map(k => `<span class="stock">${PROD[k].name}: <b>${ar(stock[k] || 0)}</b></span>`).join('')}</div>
        <div class="farm-acts">
          <button class="btn ghost small" id="plant" ${unlocked('wheat') ? '' : 'hidden'}>${ready('wheat') ? 'احصد القمح' : 'القمح بينمو ' + mmss(left('wheat'))}</button>
          <button class="btn ghost small" id="plant-flower" ${unlocked('flowers') ? '' : 'hidden'}>${ready('flowers') ? 'احصد الورد' : 'الورد بينمو ' + mmss(left('flowers'))}</button>
          <button class="btn ghost small" id="rush">استعجل بإعلان ⏩</button>
          <button class="btn ghost small" id="mk-cheese" ${stock.milk >= 2 ? '' : 'disabled'}>جبنة (٢ لبن)</button>
          ${unlocked('butter') ? `<button class="btn ghost small" id="mk-butter" ${stock.milk >= 3 ? '' : 'disabled'}>زبدة (٣ لبن)</button>` : ''}
          ${unlocked('flour') ? `<button class="btn ghost small" id="mk-flour" ${stock.wheat >= 2 ? '' : 'disabled'}>دقيق (٢ قمح)</button>` : ''}
          ${unlocked('ghee') ? `<button class="btn ghost small" id="mk-ghee" ${stock.butter >= 2 ? '' : 'disabled'}>سمن (٢ زبدة)</button>` : ''}
        </div>
        ${cur ? `<div class="order-card"><span class="order-name">عايز ${PROD[cur].name}</span><span class="order-needs">مطلوب</span></div>
        <button class="btn primary" id="sell" ${have > 0 ? '' : 'disabled'}>بيّع ${PROD[cur].name}</button>` : ''}
        <p class="task-count">خدمت ${ar(served0)} من ${ar(ORDERS)} طلب</p>`;
      const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
      bind('p-cow', () => take('milk'));
      bind('p-eggs', () => take('eggs'));
      bind('p-eggsB', () => take('eggsB'));
      bind('p-wool', () => take('wool'));
      bind('plant', () => {
        if (!ready('wheat')) return;
        stock.wheat += 3; t.wheat = now(); keep(); draw();
      });
      bind('rush', () => {
        const b = document.getElementById('rush');
        if (b) b.disabled = true;
        (ctx.api.adGate ? ctx.api.adGate() : Promise.resolve()).then(() => {
          ctx.api.show('s-game');
          const n = now();
          [['cow', 'milk'], ['hen', 'eggs'], ['henB', 'eggsB'], ['sheep', 'wool'], ['wheat', 'wheat'], ['flowers', 'flowers']]
            .forEach(([tk, pk]) => { if (unlocked(pk)) t[tk] = n - PROD[pk].every; });
          keep(); draw();
        });
      });
      bind('plant-flower', () => {
        if (!ready('flowers')) return;
        stock.flowers += 3; t.flowers = now(); keep(); draw();
      });
      bind('mk-cheese', () => { if (stock.milk < 2) return; stock.milk -= 2; stock.cheese += 1; keep(); draw(); });
      bind('mk-butter', () => { if (stock.milk < 3) return; stock.milk -= 3; stock.butter += 1; keep(); draw(); });
      bind('mk-flour', () => { if (stock.wheat < 2) return; stock.wheat -= 2; stock.flour += 1; keep(); draw(); });
      bind('mk-ghee', () => { if (stock.butter < 2) return; stock.butter -= 2; stock.ghee += 1; keep(); draw(); });
      bind('sell', () => {
        if (stock[cur] < 1) return;
        stock[cur] -= 1; served0++; want = want.slice(1); keep();
        if (!want.length) {
          ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, `خدمت ${ar(ORDERS)} طلب في المزرعة.`));
          ctx.wireEnd(() => {});
          return;
        }
        draw();
      });
      ctx.api.paint();
    }
    function take(k) {
      if (!ready(k)) return;
      stock[k] = (stock[k] || 0) + 1;
      t[k] = now();
      keep(); draw();
    }
    draw();
    const timer = setInterval(() => {
      if (!document.body.contains(ctx.body.querySelector('.farm-wrap'))) { clearInterval(timer); return; }
      const b = document.getElementById('p-cow');
      if (b) { const r = ready('milk'); b.disabled = !r; const sm = b.querySelector('small'); if (sm) sm.textContent = r ? 'لبن جاهز' : mmss(left('milk')); }
      const e = document.getElementById('p-eggs');
      if (e) { const r = ready('eggs'); e.disabled = !r; const sm = e.querySelector('small'); if (sm) sm.textContent = r ? 'بيض أبيض جاهز' : mmss(left('eggs')); }
      const eb = document.getElementById('p-eggsB');
      if (eb) { const r = ready('eggsB'); eb.disabled = !r; const sm = eb.querySelector('small'); if (sm) sm.textContent = r ? 'بيض بني جاهز' : mmss(left('eggsB')); }
      const w = document.getElementById('plant');
      if (w) w.textContent = ready('wheat') ? 'احصد القمح' : 'القمح بينمو ' + mmss(left('wheat'));
      const f = document.getElementById('plant-flower');
      if (f) f.textContent = ready('flowers') ? 'احصد الورد' : 'الورد بينمو ' + mmss(left('flowers'));
    }, 1000);
  };

})();

/* games4.js — تحدي القراءة */
window.MINI = window.MINI || {};
(function () {
  const ar = n => String(n);
  const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
  let CACHE = null;
  const loadReading = () => CACHE ? Promise.resolve(CACHE)
    : fetch('data/reading.json').then(r => r.json()).then(d => (CACHE = d)).catch(() => ({ passages: [] }));

  window.MINI.reading = function (ctx) {
    const T = ctx.tier || 1;
    const LIMIT = 150 + T * 45;                       // ثواني لكل مستوى
    loadReading().then(d => {
      const pool = d.passages || [];
      if (!pool.length) { ctx.body.innerHTML = '<p class="hint">القطع لسه بتتحمّل — جرّب تاني.</p>'; return; }
      const p = pool[((ctx.lvl || 1) - 1) % pool.length];
      const qs = shuffle(p.questions || []);
      let qi = 0, right = 0, left = LIMIT, over = false, readSecs = 0;
      const timer = setInterval(() => {
        const card = ctx.body.querySelector('#rd-card');
        if (!card || over) { clearInterval(timer); return; }
        left--; readSecs++;
        const t = ctx.body.querySelector('#rd-time');
        if (t) t.textContent = Math.max(0, left) + ' ث';
        if (readSecs > 0 && readSecs % 300 === 0) {     // كل ٥ دقايق قراءة = نجمتين
          ctx.api.addStars(2);
          ctx.api.say('+٢ نجوم — ٥ دقايق قراءة!');
        }
        if (left <= 0) {
          over = true; clearInterval(timer);
          ctx.body.insertAdjacentHTML('beforeend', ctx.fail('خلص الوقت — جرّب المستوى تاني.'));
          ctx.wireEnd(() => {});
          ctx.api.paint();
        }
      }, 1000);

      function finish() {
        over = true; clearInterval(timer);
        ctx.body.insertAdjacentHTML('beforeend', ctx.reward(0, 'قرأت وجاوبت ' + ar(right) + ' من ' + ar(qs.length) + ' صح.'));
        ctx.wireEnd(() => {});
        ctx.api.paint();
      }

      function drawQ() {
        const q = qs[qi];
        ctx.body.innerHTML = `
          <p class="hint">اقرا القطعة وجاوب — الوقت بيعدّ.</p>
          <div class="rd-card" id="rd-card">
            <div class="rd-head"><span class="rd-kind">${p.kind}</span><span class="rd-title">${p.title}</span><span class="rd-time" id="rd-time">${Math.max(0, left)} ث</span></div>
            <div class="rd-text">${p.lines.map(l => `<p>${l}</p>`).join('')}</div>
          </div>
          <div class="sent-card q-card">${q.q}</div>
          <div class="q-options">${shuffle(q.options).map(o => `<button class="q-opt" data-a="${o}">${o}</button>`).join('')}</div>
          <p class="task-count">سؤال ${ar(qi + 1)} من ${ar(qs.length)} · صح ${ar(right)}</p>`;
        ctx.body.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
          if (over) return;
          const ok = b.dataset.a === q.answer;
          if (ok) { b.classList.add('ok'); right++; }
          else {
            b.classList.add('no');
            ctx.body.querySelectorAll('[data-a]').forEach(x => { if (x.dataset.a === q.answer) x.classList.add('ok'); });
          }
          ctx.body.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
          qi++;
          setTimeout(() => { if (qi >= qs.length) finish(); else drawQ(); }, ok ? 600 : 1000);
        });
        ctx.api.paint();
      }
      drawQ();
      ctx.api.paint();
    });
  };
})();
