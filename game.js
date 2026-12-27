/* game.js — منطق اللعبة: غرف، اختيارات، فلوس ونجوم، طبخ، مهام، حكاية. */
'use strict';
(function () {
  const SAVE = 'hikayat-bayt-v2';
  const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const ar = n => String(n).replace(/[0-9]/g, d => AR[+d]);
  /* الفلوس بالدولار والسنات: أقل من دولار تتكتب سنت، وأكتر من كده دولار. */
  const fmt = n => n < 100 ? `\u2066${n}¢\u2069` : `\u2066$${(n / 100).toFixed(2)}\u2069`;
  const MIN_WITHDRAW = 100; // ١ دولار
  window.fmtMoney = fmt;
  const AD_SECONDS = 5, AD_STARS = 3, ADS_PER_DAY = 5, ROOM_STARS = 2, STARS_PER_DOLLAR = 5000;

  const STORY = [
    { title: 'البيت القديم', lines: [
      'البيت ده فضل سنين مقفول، والمفتاح كان معلق على مسمار في المطبخ.',
      'أول ما الباب اتفتح، دخلت الشمس على تراب وحاجات مكسّرة.',
      'قررت تبدأ بالصالة، لأنها أول حاجة العين بتحب عليها.'] },
    { title: 'الصالة بقت صالة', lines: [
      'الصالة بقت شكل تاني، والكنبة بقت مكان يتقعد عليه بجد.',
      'بس أوضة النوم لسه زي ما هي، والسرير بيروح في نص الليل.',
      '«النهاردة الأوضة، وبعدها المطبخ».'] },
    { title: 'نامت نومة كاملة', lines: [
      'نامت أول مرة من سنين من غير ما تقلب.',
      'الصبح قامت على ريحة حاجة قديمة في المطبخ.',
      'فتحت الدولاب، ولقت جواه حاجات البيت الأولانية.'] },
    { title: 'ريحة أكل', lines: [
      'المطبخ بقى فيه مكان يتعمل فيه أكل بجد، والبيت بقى فيه صوت تاني.',
      'بس أوضة العيال لسه فاضية، والحيطة فيها رسم بالقلم.',
      'قالت: «هي دي اللي ناقصة».'] },
    { title: 'ضحك في البيت', lines: [
      'أوضة العيال بقت جاهزة، والبيت بقى فيه ضحك.',
      'فضل مكان واحد صغير، محدش بيدخله غير بالليل.',
      'فتحت باب الحمام وقالت: «آخر حاجة، وأقفل المفتاح».'] },
    { title: 'الباب اللي برّه', lines: [
      'الحمام خلص، والبيت بقى كامل من جوه.',
      'بس فيه باب صغير في آخر الصالة، محدش فتحه من سنين.',
      'فتحته، ولقت البلكونة، والشمس داخلة عليها.'] },
    { title: 'البيت رجع بيت', lines: [
      'الحمام بقى فيه ماية سخنة ومراية نضيفة، والبيت بقى كامل.',
      'فتحت الشباك، ودخل هوا جديد على بيت قديم.',
      'وعلّقت المفتاح على نفس المسمار، بس المرة دي الباب مش مقفول.'] },
  ];

  let DATA = null, COOK = null, MASCOT = null, S = null;
  const E = {};
  const $ = id => document.getElementById(id);

  /* ---------- حالة ---------- */
  function todayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fresh() {
    return {
      money: DATA.moneyStart, stars: 1000, room: 0,   // رصيد بداية كبير للتجربة
      rooms: DATA.rooms.map(r => { const o = {}; r.elements.forEach(e => o[e.key] = 'old'); return o; }),
      finished: DATA.rooms.map(() => false),
      paid: DATA.rooms.map(() => false),
      seenIntro: false, ended: false, cooked: 0,
      startDate: Date.now(), lastOpen: null, streak: 0,
      album: [], albumDone: false, withdrawals: [],
      rate: { done: false, nextAt: 0 },
      games: {}, levelsDone: {}, gameLv: {},
      ads: { date: todayKey(), count: 0 },
    };
  }
  function load() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { } }

  /* ---------- الأرقام دايمًا لاتينية (٥ العربي بيتقري زي ٠) ---------- */
  const AR_D = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  function latinizeDigits(node) {
    if (!node) return;
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = walk.nextNode())) {
      const t = n.nodeValue;
      if (t && /[٠-٩]/.test(t)) n.nodeValue = t.replace(/[٠-٩]/g, d => AR_D[d]);
    }
  }
  window.latinizeDigits = latinizeDigits;

  /* ---------- مساعدات ---------- */
  function show(id) {
    // لو نافذة التقييم مفتوحة وحد فتح لعبة أو شاشة تانية — تتقفل فورًا
    const rateOv = document.getElementById('rate-overlay');
    if (rateOv && !rateOv.hidden && id !== 's-daily' && id !== 's-home') rateOv.hidden = true;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    if (E.mascot) {
      const onGame = ['s-room', 's-choice', 's-cook'].includes(id);
      E.mascot.hidden = !onGame;
      if (!onGame) E.mascotBubble.hidden = true;
    }
    if (id === 's-home' && typeof renderHome === 'function') renderHome();
    window.scrollTo(0, 0);
  }

  /* ---------- بندق (الشخصية المساعدة) ---------- */
  let sayTimer = null, idleTimer = null;
  function say(text, ms) {
    if (!E.mascot || E.mascot.hidden || !text) return;
    E.mascotText.textContent = text;
    E.mascotBubble.hidden = false;
    clearTimeout(sayTimer);
    if (ms !== 0) sayTimer = setTimeout(() => { E.mascotBubble.hidden = true; }, ms || 9000);
  }
  function armIdle(ms, fn) { clearTimeout(idleTimer); idleTimer = setTimeout(fn, ms); }
  function openFaq() {
    if (!MASCOT) return;
    E.faqList.innerHTML = MASCOT.faq.map((f, i) => `<button class="faq-q" data-i="${i}">${f.q}</button>`).join('');
    E.faqList.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const f = MASCOT.faq[+b.dataset.i];
      E.faqList.innerHTML = `<div class="faq-a">${f.a}</div><button class="faq-q" id="faq-back">رجوع للأسئلة</button>`;
      document.getElementById('faq-back').onclick = openFaq;
    });
    E.faqSheet.hidden = false;
  }
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 1200);
    setTimeout(() => t.remove(), 1700);
  }
  function paintWallet() {
    document.querySelectorAll('[data-money]').forEach(n => n.textContent = fmt(S.money));
    document.querySelectorAll('[data-stars]').forEach(n => n.textContent = String(S.stars));
  }
  function room() { return DATA.rooms[S.room]; }
  function elementOf(key) { return room().elements.find(e => e.key === key); }
  function optionOf(key, id) { const e = elementOf(key); return e.options.find(o => o.id === id) || e.options[0]; }
  function roomDone(i) { return DATA.rooms[i].elements.every(e => S.rooms[i][e.key] !== 'old'); }
  function roomUnlocked(i) {
    const u = DATA.rooms[i].unlock;
    if (u.type === 'free') return true;
    if (u.type === 'after') return S.finished[i - 1];
    if (u.type === 'weekly') return weeksSinceStart() >= (u.week || 1);
    return S.paid[i];
  }
  function weeksSinceStart() { return Math.floor((Date.now() - (S.startDate || Date.now())) / (7 * 86400000)); }
  function daysToWeek(w) { return Math.max(0, Math.ceil(((w || 1) * 7 * 86400000 - (Date.now() - (S.startDate || Date.now()))) / 86400000)); }
  function balance(cur) { return cur === 'stars' ? S.stars : S.money; }
  function priceTag(cur, val) { return `<span class="tag ${cur}">${cur === 'stars' ? '★ ' + ar(val) : fmt(val)}</span>`; }
  function adsLeft() { return Infinity; }   // مفيش حد يومي على الإعلانات

  /* ---------- مكافأة يومية + ألبوم ---------- */
  let pendingDaily = null;
  function yesterdayKey() { const d = new Date(Date.now() - 86400000); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  let dailyOffered = false;
  function checkDaily() {
    if (dailyOffered) return false;
    dailyOffered = true;
    return openDaily();
  }
  function openDaily() {
    const t = todayKey();
    if (S.lastOpen === t) { pendingDaily = null; renderDaily(); show('s-daily'); return true; }
    if (!pendingDaily) {
      S.streak = (S.lastOpen === yesterdayKey()) ? (S.streak || 0) + 1 : 1;
      pendingDaily = DATA.daily[(S.streak - 1) % DATA.daily.length];
    }
    renderDaily();
    show('s-daily');
    setTimeout(maybeAskRate, 700);   // التقييم بيظهر قبل ما ياخد المكافأة
    return true;
  }

  function renderDaily() {
    const list = DATA.daily || [];
    const total = list.length || 30;
    const claimed = S.lastOpen === todayKey();
    const dayNo = ((Math.max(1, S.streak || 1) - 1) % total) + 1;
    const grid = $('daily-grid');
    if (grid) {
      grid.innerHTML = list.map((d, i) => {
        const n = i + 1;
        const done = n < dayNo || (claimed && n === dayNo);
        const now = !claimed && n === dayNo;
        const val = d.stars ? `★ ${ar(d.stars)}` : `${ar(d.money)}¢`;
        return `<div class="daily-cell${done ? ' done' : ''}${now ? ' now' : ''}">
          <span class="dc-day">${ar(n)}</span><span class="dc-val">${val}</span>
          ${done ? '<span class="dc-tick">✓</span>' : ''}</div>`;
      }).join('');
    }
    if (E.dailyStreak) {
      E.dailyStreak.textContent = claimed
        ? `استلمت مكافأة يوم ${ar(dayNo)} من ${ar(total)} — تعال بكرة`
        : `يوم ${ar(dayNo)} من ${ar(total)} · سلسلة ${ar(S.streak || 1)}`;
    }
    if (E.btnDaily) {
      E.btnDaily.textContent = claimed ? 'تمام، ارجع للرئيسية' : 'خد المكافأة';
      E.btnDaily.dataset.claimed = claimed ? '1' : '';
    }
    paintWallet();
  }

  let dailyAdBusy = false;
  function claimDaily() {
    if (E.btnDaily && E.btnDaily.dataset.claimed === '1') { renderHome(); show('s-home'); return; }
    if (!pendingDaily || dailyAdBusy) { if (!pendingDaily) { renderHome(); show('s-home'); } return; }
    dailyAdBusy = true;
    if (E.btnDaily) E.btnDaily.disabled = true;
    AdProvider.show('gate').then(() => {
      dailyAdBusy = false;
      if (E.btnDaily) E.btnDaily.disabled = false;
      if (!pendingDaily) { renderHome(); show('s-home'); return; }
      if (pendingDaily.stars) S.stars += pendingDaily.stars; else S.money += pendingDaily.money;
      S.lastOpen = todayKey(); S.days = (S.days || 0) + 1; pendingDaily = null; save();
      renderHome(); renderDaily(); show('s-daily');
      setTimeout(maybeAskRate, 700);
    });
  }

  /* ---------- طلب التقييم (بييجي مع التسجيل اليومي) ---------- */
  let rateDismissed = false;   // «بعدين» بيخفيه للمرة دي بس، وبيرجع تاني يوم
  function maybeAskRate() {
    if (!S.rate) S.rate = { done: false };
    if (S.rate.done || rateDismissed) return;
    const ov = $('rate-overlay');
    if (ov) ov.hidden = false;
  }
  function closeRate(next) {
    const ov = $('rate-overlay');
    if (ov) ov.hidden = true;
    if (next === 'done') { S.rate = { done: true }; save(); }
    else rateDismissed = true;
  }
  /* ---------- السحب ---------- */
  function renderCash() {
    const dollars = Math.floor(S.money / 100) * 100;
    const can = S.money >= MIN_WITHDRAW;
    E.cashBalance.textContent = fmt(S.money);
    E.cashNote.textContent = can
      ? `تقدر تسحب ${fmt(dollars)} دلوقتي.`
      : `السحب يبدأ من ١ دولار. فاضل ${fmt(MIN_WITHDRAW - S.money)} وتقدر تسحب.`;
    if (E.btnConvert) {
      const canConv = S.stars >= STARS_PER_DOLLAR;
      E.btnConvert.disabled = !canConv;
      E.btnConvert.textContent = canConv
        ? `حوّل ${STARS_PER_DOLLAR} نجمة لـ 1 دولار`
        : `محتاج ${STARS_PER_DOLLAR - S.stars} نجمة كمان`;
    }
    E.btnWithdraw.disabled = !can;
    E.btnWithdraw.textContent = can ? `اطلب سحب ${fmt(dollars)}` : 'لسه مش كفاية';
    E.cashHistory.innerHTML = (S.withdrawals || []).length
      ? S.withdrawals.slice().reverse().map(w => {
        const st = w.status === 'paid' ? 'مدفوع ✓' : (w.status === 'new' ? 'جديد' : '');
        return `<div class="wd-row"><span>${fmt(w.amount)}</span><span class="wd-st">${st}</span><span>${w.date}</span></div>`;
      }).join('')
      : '<p class="fine">مفيش طلبات سحب لسه.</p>';
    paintWallet();
  }
  function doConvert() {
    if (S.stars < STARS_PER_DOLLAR) { toast('محتاج ٥٠٠٠ نجمة'); return; }
    S.stars -= STARS_PER_DOLLAR; S.money += 100;
    save(); renderCash(); paintWallet();
    toast('اتحولت لـ$1.00 في المحفظة');
  }
  function doWithdraw() {
    if (S.money < MIN_WITHDRAW) { toast('السحب يبدأ من ١ دولار'); return; }
    const amount = Math.floor(S.money / 100) * 100;
    if (!confirm(`نسحب ${fmt(amount)} من المحفظة؟`)) return;
    S.money -= amount;
    S.withdrawals.push({ amount, date: todayKey() });
    save(); renderCash(); paintWallet();
    toast('اتسجل طلب سحب ' + fmt(amount));
  }

  /* ---------- الرئيسية ---------- */
  /* ---------- الأذكار والصلاة على النبي ---------- */
  let DHIKR = null;
  function loadDhikr() {
    return fetch('data/adhkar.json').then(r => r.json()).then(d => { DHIKR = d; }).catch(() => { DHIKR = null; });
  }
  function dhikrAll() {
    if (!DHIKR) return [];
    const all = [];
    DHIKR.cats.forEach(c => c.items.forEach(it => all.push({ cat: c.name, text: it.text, repeat: it.repeat, n: it.n })));
    return all;
  }
  function dhikrPick() {
    const all = dhikrAll();
    if (!all.length) return null;
    const d = new Date();
    const day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
    return all[day % all.length];
  }
  function salawatToday() {
    const t = todayKey();
    if (!S.salawat || S.salawat.date !== t) S.salawat = { date: t, n: 0 };
    return S.salawat.n;
  }
  function arabicVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices() || [];
    return vs.find(v => /^ar/i.test(v.lang)) || null;
  }
  function speakDhikr(text) {
    if (!text || !('speechSynthesis' in window)) return;
    if (S.soundOff) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = arabicVoice();
      u.lang = v ? v.lang : 'ar-EG';
      if (v) u.voice = v;
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) { }
  }
  function dhikrCatDefault() {
    const h = new Date().getHours();
    if (h >= 20 || h < 4) return 'sleep';
    return 'sabah';
  }
  function dhikrState() {
    if (!S.dhikr || !S.dhikr.cat) S.dhikr = { cat: dhikrCatDefault(), idx: 0 };
    const ids = DHIKR ? DHIKR.cats.map(c => c.id) : [];
    if (ids.length && ids.indexOf(S.dhikr.cat) < 0) { S.dhikr.cat = ids[0]; S.dhikr.idx = 0; }
    const c = DHIKR ? DHIKR.cats.find(x => x.id === S.dhikr.cat) : null;
    const total = c ? c.items.length : 0;
    if (total && S.dhikr.idx >= total) S.dhikr.idx = 0;
    return { cat: S.dhikr.cat, c, total, idx: S.dhikr.idx || 0 };
  }
  function dhikrCardHTML(compact) {
    if (!DHIKR) return '';
    const st = dhikrState();
    const fadl = (DHIKR.salawatFadl && DHIKR.salawatFadl[0]) ? DHIKR.salawatFadl[0].text : '';
    const n = salawatToday();
    const it = st.c ? st.c.items[st.idx] : null;
    const SHORT = { sabah: 'صباح ومساء', sleep: 'النوم', salah: 'بعد الصلاة', dua: 'أدعية' };
    const tabs = DHIKR.cats.map(c => `<button class="dhikr-tab ${c.id === st.cat ? 'on' : ''}" data-cat="${c.id}">${SHORT[c.id] || c.name}</button>`).join('');
    return `<section class="dhikr-card ${compact ? 'compact' : ''}">
      <div class="dhikr-top">
        <div class="dhikr-label">الصلاة على النبي ﷺ</div>
        <div class="dhikr-count"><b data-salawat>${n}</b> النهاردة</div>
        <button class="dhikr-snd" data-dhikr-sound aria-label="الصوت">${S.soundOff ? '🔇' : '🔊'}</button>
      </div>
      <button class="btn primary dhikr-btn" data-salawat-btn>صلّ على النبي ﷺ</button>
      ${compact ? '' : `<p class="dhikr-fadl">${fadl}</p>`}
      <div class="dhikr-tabs">${tabs}</div>
      ${it ? `<div class="dhikr-today">
        <div class="dhikr-nav">
          <button class="dhikr-arrow" data-dh-next aria-label="التالي">›</button>
          <span class="dhikr-cat">${st.idx + 1} من ${st.total}</span>
          <button class="dhikr-arrow" data-dh-prev aria-label="السابق">‹</button>
        </div>
        <p class="dhikr-text">${it.text}</p>
        <div class="dhikr-foot"><span class="dhikr-rep">التكرار: ${it.repeat}</span></div>
      </div>` : ''}
    </section>`;
  }
  function wireDhikr(root, autoSpeak) {
    const scope = root || document;
    const rerender = () => {
      const box = scope.querySelector('.dhikr-card');
      if (!box) return;
      const compact = box.classList.contains('compact');
      box.outerHTML = dhikrCardHTML(compact);
      wireDhikr(scope, false);
    };
    const snd = scope.querySelector('[data-dhikr-sound]');
    if (snd) snd.onclick = () => {
      S.soundOff = !S.soundOff; save();
      snd.textContent = S.soundOff ? '🔇' : '🔊';
      if (S.soundOff && 'speechSynthesis' in window) speechSynthesis.cancel();
    };
    const sb = scope.querySelector('[data-salawat-btn]');
    if (sb) sb.onclick = () => {
      const n = salawatToday() + 1;
      S.salawat = { date: (S.salawat && S.salawat.date) || todayKey(), n }; save();
      const el = scope.querySelector('[data-salawat]');
      if (el) { el.textContent = n; el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 320); }
      if (navigator.vibrate) navigator.vibrate(12);
    };
    scope.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
      S.dhikr = { cat: b.dataset.cat, idx: 0 }; save(); rerender();
    });
    const prev = scope.querySelector('[data-dh-prev]');
    const next = scope.querySelector('[data-dh-next]');
    if (prev) prev.onclick = () => {
      const st = dhikrState();
      S.dhikr = { cat: st.cat, idx: (st.idx - 1 + st.total) % st.total }; save(); rerender();
    };
    if (next) next.onclick = () => {
      const st = dhikrState();
      S.dhikr = { cat: st.cat, idx: (st.idx + 1) % st.total }; save(); rerender();
    };
    if (autoSpeak) {
      const st = dhikrState();
      const it = st.c ? st.c.items[st.idx] : null;
      if (it) setTimeout(() => speakDhikr('اللهم صل وسلم على نبينا محمد. ' + it.text), 700);
    }
  }
  window.dhikrCardHTML = dhikrCardHTML;
  window.dhikrWire = wireDhikr;

  function applyTheme(t, persist) {
    const dark = t === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const b = document.getElementById('btn-theme');
    if (b) { b.textContent = dark ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي'; b.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي'); }
    if (persist) {
      S.theme = dark ? 'dark' : 'light';
      save();
      try { localStorage.setItem('bayt-theme', S.theme); } catch (e) { }
    }
  }
  window.applyTheme = applyTheme;

  function renderPrayer() {
    const slot = document.getElementById('prayer-home');
    if (!slot || !window.PrayerTimes) return;
    if (!S.place || !S.place.lat) S.place = { id: window.PrayerTimes.DEFAULT_CITY.id, name: window.PrayerTimes.DEFAULT_CITY.name, lat: window.PrayerTimes.DEFAULT_CITY.lat, lng: window.PrayerTimes.DEFAULT_CITY.lng };
    const t = window.PrayerTimes.today(S.place);
    const cities = window.PrayerTimes.CITIES;
    const opts = cities.map(c => `<option value="${c.id}" ${c.id === S.place.id ? 'selected' : ''}>${c.name}</option>`).join('');
    const rows = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => {
      const on = t.next && t.next.key === k;
      const p = t.times[k];
      return `<div class="prayer-item ${on ? 'on' : ''}"><span class="prayer-name">${t.names[k]}</span>${p ? `<b>${p.time}</b><i class="prayer-mer">${p.mer}</i>` : '<b>—</b>'}</div>`;
    }).join('');
    let note = '';
    if (t.next) {
      const ms = t.next.date - new Date();
      const mins = Math.max(0, Math.round(ms / 60000));
      const hh = Math.floor(mins / 60), mm = mins % 60;
      note = `فاضل ${hh > 0 ? hh + ' ساعة و' : ''}${mm} دقيقة على ${t.next.name}`;
    } else note = 'خلصت صلوات النهاردة — تقبّل الله.';
    slot.innerHTML = `<section class="prayer-card">
      <div class="prayer-top"><span class="prayer-title">مواقيت الصلاة</span><select class="prayer-city" id="prayer-city">${opts}</select></div>
      <div class="prayer-note">${note}</div>
      <div class="prayer-row">${rows}</div>
    </section>`;
    const sel = document.getElementById('prayer-city');
    if (sel) sel.onchange = () => {
      const c = window.PrayerTimes.CITIES.find(x => x.id === sel.value) || window.PrayerTimes.DEFAULT_CITY;
      S.place = { id: c.id, name: c.name, lat: c.lat, lng: c.lng };
      save(); renderPrayer();
    };
  }
  function prayerReminder() {
    if (!window.PrayerTimes || !S) return;
    const t = window.PrayerTimes.today(S.place);
    const key = todayKey();
    if (!S.prayerSeen || S.prayerSeen.date !== key) S.prayerSeen = { date: key, keys: [] };
    const now = new Date();
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(k => {
      const p = t.times[k];
      if (!p) return;
      const at = new Date(now); at.setHours(p.h, p.mi, 0, 0);
      const diff = now - at;
      if (diff >= 0 && diff < 15 * 60000 && S.prayerSeen.keys.indexOf(k) < 0) {
        S.prayerSeen.keys.push(k); save();
        say('حان وقت صلاة ' + t.names[k] + ' 🕌');
        toast('حان وقت صلاة ' + t.names[k]);
      }
    });
  }

  function renderHome() {
    E.homeArt.innerHTML = ART.trophy();
    const claimedToday = (S.lastOpen === todayKey());
    if (E.btnDailyHome) { E.btnDailyHome.hidden = false; E.btnDailyHome.textContent = claimedToday ? 'التسجيل اليومي ✓' : 'التسجيل اليومي'; }
    if (E.dailyDoneNote) E.dailyDoneNote.hidden = !claimedToday;
    const done = S.finished.filter(Boolean).length;
    if (E.homeStatus) E.homeStatus.textContent = S.ended
      ? 'خلصتِ الحكاية — البيت كامل.'
      : done === 0 && !S.seenIntro
        ? 'لسه الباب مقفول. يلا نبدأ.'
        : `${room().name} · ${ar(done)} من ${ar(DATA.rooms.length)} أوض خلصت`;
    const slot = document.getElementById('dhikr-home');
    if (slot) { slot.innerHTML = dhikrCardHTML(false); wireDhikr(slot, true); }
    renderPrayer();
    prayerReminder();
    paintWallet();
  }

  /* ---------- غرفة ---------- */
  function openRoom(i) { S.room = i; save(); show('s-room'); renderRoom(); mascotRoomTip(); }

  function mascotRoomTip() {
    if (!MASCOT) return;
    const r = room(), sel = S.rooms[S.room];
    const basics = r.elements.filter(e => e.kind !== 'piece');
    const doneBasics = basics.filter(e => sel[e.key] !== 'old').length;
    if (doneBasics < basics.length) {
      say(MASCOT.tips.room[r.id] || MASCOT.tips.start);
    } else {
      const changed = r.elements.filter(e => sel[e.key] !== 'old').length;
      say(`غيّرتي ${ar(changed)} من ${ar(r.elements.length)} في ${r.name}. باقي العفش.`);
    }
    armIdle(16000, () => say(MASCOT.tips.stuck));
  }

  function renderRoom() {
    const r = room(), sel = S.rooms[S.room];
    E.roomName.textContent = r.name;
    E.scene.innerHTML = ART.scene(r, sel);
    E.scene.classList.remove('pop'); void E.scene.offsetWidth; E.scene.classList.add('pop');
    E.roomHint.textContent = r.hint;
    E.elements.innerHTML = '';
    const basics = r.elements.filter(e => e.kind !== 'piece');
    const pieces = r.elements.filter(e => e.kind === 'piece');
    const basicsDone = basics.every(e => sel[e.key] !== 'old');
    const rowFor = (el, locked) => {
      const opt = el.options.find(o => o.id === sel[el.key]) || el.options[0];
      const isOld = opt.id === 'old';
      const b = document.createElement('button');
      b.className = 'el-row' + (locked ? ' locked' : '');
      const valueText = locked ? 'الأول الأساسيات' : (isOld ? (el.kind === 'piece' ? 'فاضية' : 'لسه زي ما هي') : opt.name);
      b.innerHTML = `<span class="el-label">${el.label}</span>
        <span class="el-value ${!isOld && !locked ? 'done' : ''}">${valueText}</span>
        <span class="el-chev">${locked ? '🔒' : '‹'}</span>`;
      b.onclick = () => locked ? toast('خلّصي الأساسيات الأول: الشباك والحيطة والأرضية والكهربا') : openChoice(el.key);
      return b;
    };
    basics.forEach(el => E.elements.appendChild(rowFor(el, false)));
    const div = document.createElement('div');
    div.className = 'divider';
    div.textContent = basicsDone ? 'العفش — كل قطعة بتظهر في مكانها' : 'العفش — بعد ما تخلّص الأساسيات';
    E.elements.appendChild(div);
    pieces.forEach(el => E.elements.appendChild(rowFor(el, !basicsDone)));

    const acts = [];
    if (r.id === 'kitchen') acts.push(`<button class="btn ghost small" data-act="cook">اطبخ حاجة</button>`);
    const open = r.elements.filter(el => sel[el.key] === 'old' &&
      (el.kind !== 'piece' || r.elements.filter(e => e.kind !== 'piece').every(e => sel[e.key] !== 'old')));
    const cheapest = open.map(el => el.options[1] ? el.options[1].price : 0).sort((a, b) => a - b)[0];
    acts.push(`<button class="btn ghost small" data-act="ad">شاهد إعلان +${ar(AD_STARS)} نجوم</button>`);
    E.roomActions.innerHTML = acts.join('');
    E.roomActions.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'cook') openCook();
      if (a === 'earn') startTask(DATA.extraTaskReward, () => openRoom(S.room));
      if (a === 'ad') watchAd('s-room');
    });
    paintWallet();
    if (MASCOT && cheapest !== undefined && S.stars < cheapest) {
      setTimeout(() => say(MASCOT.tips.lowStars || MASCOT.tips.lowMoney), 1200);
    }
  }

  /* ---------- شاشة الاختيار ---------- */
  let choiceKey = null;
  function openChoice(key) {
    choiceKey = key;
    const el = elementOf(key), sel = S.rooms[S.room];
    E.choiceTitle.textContent = 'اختر ' + el.label;
    E.choiceHint.textContent = 'كل الاختيارات بالنجوم، وأقل حاجة ٣٠ نجمة. اللي تختاريه بيبان في الصورة على طول.';
    E.options.innerHTML = '';
    el.options.forEach((opt, i) => {
      if (opt.id === 'old') return;
      const tempSel = Object.assign({}, sel); tempSel[key] = opt.id;
      const isSel = sel[key] === opt.id;
      const can = balance(opt.currency) >= opt.price;
      const b = document.createElement('button');
      b.className = 'opt-card' + (isSel ? ' sel' : '');
      b.disabled = !can && !isSel;
      b.innerHTML = `<div class="opt-preview">${ART.scene(room(), tempSel)}</div>
        <div class="opt-body"><div class="opt-name">${opt.name}</div>
        <div class="opt-note">${isSel ? 'مختارة دلوقتي' : (can ? '' : 'مش كفاية')}</div></div>
        ${priceTag(opt.currency, opt.price)}`;
      b.onclick = () => {
        if (isSel) { openRoom(S.room); return; }
        if (!can) { toast('مش كفاية'); return; }
        if (opt.currency === 'stars') S.stars -= opt.price; else S.money -= opt.price;
        S.rooms[S.room][key] = opt.id;
        save();
        openRoom(S.room);
        const left = room().elements.filter(e => S.rooms[S.room][e.key] === 'old').length;
        if (MASCOT && left > 0) say(MASCOT.tips.afterBuy.replace('{n}', ar(left)));
        checkRoomDone();
      };
      E.options.appendChild(b);
    });
    paintWallet();
    show('s-choice');
    if (MASCOT) {
      say(MASCOT.tips.choice);
      armIdle(10000, () => {
        const starsOnly = el.options.slice(1).every(o => o.currency === 'stars' && S.stars < o.price);
        say(starsOnly ? MASCOT.tips.stuckStars : MASCOT.tips.stuck);
      });
    }
  }

  function checkRoomDone() {
    if (S.finished[S.room] || !roomDone(S.room)) return;
    S.finished[S.room] = true;
    S.stars += ROOM_STARS;
    if (MASCOT) say(MASCOT.tips.roomDone, 4000);
    save();
    setTimeout(() => startTask(DATA.taskReward, afterRoom), 650);
  }

  function afterRoom() {
    const i = S.room;
    const next = i + 1;
    if (next >= DATA.rooms.length) { S.ended = true; save(); showStory(STORY.length - 1, () => { renderEnd(); show('s-end'); }); return; }
    showStory(next, () => {
      S.room = next; save();
      if (roomUnlocked(next)) openRoom(next); else { renderRooms(); show('s-rooms'); }
    });
  }

  /* ---------- الحكاية ---------- */
  let storyNext = null;
  function showStory(i, next) {
    const s = STORY[Math.min(i, STORY.length - 1)];
    E.storyKicker.textContent = i === 0 ? 'البداية' : (i === STORY.length - 1 ? 'الآخر' : 'الحكاية');
    E.storyTitle.textContent = s.title;
    E.storyLines.innerHTML = s.lines.map(l => `<p>${l}</p>`).join('');
    storyNext = next; show('s-story');
  }

  /* ---------- مهمة ---------- */
  const TASK_ICONS = [
    `<svg viewBox="0 0 64 64"><rect x="8" y="22" width="48" height="34" rx="4" fill="#c9a97e"/><path d="M8 22 l10 -10 h28 l10 10z" fill="#b8935f"/><rect x="26" y="32" width="12" height="24" fill="#e6d6bb"/></svg>`,
    `<svg viewBox="0 0 64 64"><rect x="16" y="20" width="30" height="34" rx="6" fill="#dfe7e4"/><path d="M46 26 q10 6 4 16" stroke="#b9c8c2" stroke-width="4" fill="none"/><ellipse cx="31" cy="24" rx="15" ry="4" fill="#c8d4d0"/></svg>`,
    `<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="19" fill="#d8a7a7"/><path d="M14 28 q18 -14 36 0" stroke="#c98d8d" stroke-width="4" fill="none"/></svg>`,
  ];
  let taskCount = 0, taskDone = null, taskReward = 0;
  function startTask(reward, done) {
    taskReward = reward; taskDone = done; taskCount = 0;
    E.taskTitle.textContent = 'لمّي ٣ حاجات من الأرض';
    E.taskCount.textContent = `٠ / ٣`;
    E.rewardCard.hidden = true;
    E.rewardAmount.textContent = '+' + ar(reward) + ' ★';
    E.taskZone.innerHTML = '';
    const spots = [{ top: '14%', right: '10%' }, { top: '52%', left: '12%' }, { top: '34%', left: '44%' }];
    spots.forEach((pos, i) => {
      const b = document.createElement('button');
      b.className = 'task-item';
      b.style.cssText = Object.entries(pos).map(([k, v]) => `${k}:${v}`).join(';');
      b.innerHTML = TASK_ICONS[i];
      b.onclick = () => {
        if (b.classList.contains('taken')) return;
        b.classList.add('taken');
        taskCount++;
        E.taskCount.textContent = `${ar(taskCount)} / ٣`;
        if (taskCount === 3) setTimeout(finishTask, 420);
      };
      E.taskZone.appendChild(b);
    });
    paintWallet();
    show('s-task');
  }
  function finishTask() {
    S.stars += taskReward; save(); paintWallet();
    E.rewardCard.hidden = false;
    E.btnReward.onclick = () => { const f = taskDone; taskDone = null; if (f) f(); };
  }

  /* ---------- إعلان مكافأة (تجريبي) ---------- */
  const AdProvider = {
    seconds: AD_SECONDS,
    /* لو ركّبنا AdMob أو غيره بعدين: بدّل الدالة دي بنداء الـSDK، واستدعي resolve(true) بعد ما الإعلان يخلص. */
    show(mode) {
      const gate = mode === 'gate';          // إعلان إجباري: مفيش نجوم، بيكمّل بس
      return new Promise(resolve => {
        show('s-ad');
        let left = AdProvider.seconds;
        E.adTimer.textContent = ar(left);
        E.btnAdClaim.disabled = true;
        E.btnAdClaim.textContent = 'استنى…';
        const t = setInterval(() => {
          left--;
          E.adTimer.textContent = ar(Math.max(0, left));
          if (left <= 0) {
            clearInterval(t);
            E.btnAdClaim.disabled = false;
            E.btnAdClaim.textContent = gate ? 'تمام' : `خد ${ar(AD_STARS)} نجوم`;
            E.btnAdClaim.onclick = () => resolve(true);
          }
        }, 1000);
      });
    },
  };
  let adReturn = 's-room';
  async function watchAd(returnTo) {
    adReturn = returnTo;
    const ok = await AdProvider.show();
    if (!ok) return;
    S.stars += AD_STARS; S.ads.count++; save();
    if (returnTo === 's-room') renderRoom();
    if (returnTo === 's-rooms') renderRooms();
    if (returnTo === 's-cook') openCook();
    if (returnTo === 's-home') renderHome();
    if (returnTo === 's-cash') renderCash();
    if (returnTo === 's-games' && window.Games) Games.openList();
    show(returnTo);
  }

  /* ---------- الغرف ---------- */
  function renderRooms() {
    E.roomsList.innerHTML = '';
    DATA.rooms.forEach((r, i) => {
      const done = S.finished[i], unlocked = roomUnlocked(i), cur = i === S.room && unlocked;
      const card = document.createElement('button');
      card.className = 'room-card' + (cur ? ' cur' : '') + (unlocked ? '' : ' locked');
      const count = r.elements.filter(e => S.rooms[i][e.key] !== 'old').length;
      let tag = done ? 'خلصت ✓' : (cur ? 'شغالة' : (unlocked ? 'مفتوحة' : 'مقفولة'));
      card.innerHTML = `<div class="room-thumb">${ART.scene(r, S.rooms[i])}</div>
        <div class="room-meta"><div class="room-title">${r.name}</div>
        <div class="room-sub">${done ? 'كل حاجة اتغيرت' : 'اتغيّر ' + ar(count) + ' من ' + ar(r.elements.length)}</div></div>
        <div class="room-tag ${unlocked ? '' : 'lock'}">${tag}</div>`;
      if (!unlocked && r.unlock.type === 'stars') {
        const b = document.createElement('button');
        b.className = 'btn ghost small';
        b.style.marginTop = '6px';
        b.textContent = `افتح الغرفة بـ ${ar(r.unlock.price)} نجوم`;
        b.onclick = (ev) => {
          ev.stopPropagation();
          if (S.stars < r.unlock.price) { toast('مش معاك نجوم كفاية — شاهد إعلان'); return; }
          S.stars -= r.unlock.price; S.paid[i] = true; save(); renderRooms();
          toast('اتفتحت');
        };
        card.querySelector('.room-meta').appendChild(b);
      } else if (!unlocked && r.unlock.type === 'weekly') {
        const note = document.createElement('div');
        note.className = 'room-sub';
        note.style.marginTop = '6px';
        note.textContent = `بتفتح بعد ${ar(daysToWeek(r.unlock.week))} يوم`;
        card.querySelector('.room-meta').appendChild(note);
      } else if (unlocked) {
        card.onclick = () => openRoom(i);
      }
      E.roomsList.appendChild(card);
    });
    paintWallet();
  }

  /* ---------- الطبخ ---------- */
  let cookDish = null, cookPicked = [], cookStep = 0;
  function openCook() { show('s-cook'); E.cookTitle.textContent = 'المطبخ'; renderCookList(); }

  function renderCookList() {
    cookDish = null;
    E.cookTitle.textContent = 'المطبخ';
    let html = `<p class="hint">اختر أكلة، جهّزي مكوناتها، واطبخها في ٣ خطوات. الأكل بيجيب فلوس.</p><div class="options">`;
    COOK.dishes.forEach(d => {
      const cost = d.cost || null;
      const can = !cost || balance(cost.currency) >= cost.amount;
      html += `<button class="opt-card" data-dish="${d.id}" ${can ? '' : 'disabled'}>
        <div class="opt-preview">${ART.dishPlate(d)}</div>
        <div class="opt-body"><div class="opt-name">${d.name}</div>
        <div class="opt-note">${can ? 'بتكسب ' + ar(Math.max(5, Math.round(d.value / 10))) + ' نجوم' : 'مش كفاية'}</div></div>
        ${cost ? priceTag(cost.currency, cost.amount) : '<span class="tag money">مجانًا</span>'}</button>`;
    });
    html += `</div>`;
    E.cookBody.innerHTML = html;
    E.cookBody.querySelectorAll('[data-dish]').forEach(b => b.onclick = () => startCook(b.dataset.dish));
    paintWallet();
  }

  function startCook(id) {
    cookDish = COOK.dishes.find(d => d.id === id);
    cookPicked = []; cookStep = 0;
    E.cookTitle.textContent = cookDish.name;
    renderIngredients();
  }

  function renderIngredients() {
    let html = `<p class="hint">اختر ${ar(cookDish.needs.length)} مكوّنات للأكلة دي.</p>
      <div class="ingredients">`;
    COOK.ingredients.forEach(ing => {
      const on = cookPicked.includes(ing.id);
      html += `<button class="ing ${on ? 'on' : ''}" data-ing="${ing.id}">${ART.ingredient(ing.id, ing.color)}<span>${ing.name}</span></button>`;
    });
    html += `</div><p class="hint" id="cook-msg"></p>
      <button class="btn primary" id="btn-cook-go" ${cookPicked.length === cookDish.needs.length ? '' : 'disabled'}>يلا نطبخ</button>
      <button class="btn ghost small" id="btn-cook-cancel">رجوع</button>`;
    E.cookBody.innerHTML = html;
    E.cookBody.querySelectorAll('[data-ing]').forEach(b => b.onclick = () => {
      const id = b.dataset.ing;
      if (cookPicked.includes(id)) { cookPicked = cookPicked.filter(x => x !== id); renderIngredients(); return; }
      if (!cookDish.needs.includes(id)) { toast('المكوّن ده مش في الأكلة'); return; }
      if (cookPicked.length >= cookDish.needs.length) return;
      cookPicked.push(id); renderIngredients();
    });
    $('btn-cook-cancel').onclick = renderCookList;
    if (cookPicked.length === cookDish.needs.length) $('btn-cook-go').onclick = renderSteps;
  }

  function renderSteps() {
    const steps = cookDish.steps;
    if (cookStep >= steps.length) return cookResult();
    E.cookBody.innerHTML = `<div class="cook-step">
      <div class="cook-progress">${steps.map((s, i) => `<span class="${i <= cookStep ? 'on' : ''}"></span>`).join('')}</div>
      <div class="cook-dish">${ART.dishPlate(cookDish)}</div>
      <p class="lead center">الخطوة ${ar(cookStep + 1)} من ${ar(steps.length)}</p>
      <h3 class="cook-step-title">${steps[cookStep]}</h3>
      <button class="btn primary" id="btn-step">${cookStep === 0 ? 'اغسل وقطّع' : cookStep === 1 ? 'حط على النار' : 'قدّم الطبق'}</button>
    </div>`;
    $('btn-step').onclick = () => { cookStep++; renderSteps(); };
  }

  function cookResult() {
    const d = cookDish;
    S.stars += Math.max(5, Math.round(d.value / 10));
    if (d.cost) { if (d.cost.currency === 'stars') S.stars -= d.cost.amount; else S.money -= d.cost.amount; }
    S.cooked++; save(); paintWallet();
    E.cookBody.innerHTML = `<div class="cook-step">
      <div class="cook-dish">${ART.dishPlate(d)}</div>
      <h3 class="cook-step-title">${d.name} جاهزة</h3>
      <p class="lead center">كسبت ${ar(Math.max(5, Math.round(d.value / 10)))} نجوم ⭐</p>
      <button class="btn primary" id="btn-cook-again">اطبخ تاني</button>
      <button class="btn ghost small" id="btn-cook-room">رجوع للمطبخ</button>
    </div>`;
    $('btn-cook-again').onclick = renderCookList;
    $('btn-cook-room').onclick = () => { openRoom(S.room); };
  }

  /* ---------- الآخر ---------- */
  function renderEnd() {
    $('end-summary').textContent = `${ar(DATA.rooms.length)} أوض، ${ar(DATA.rooms.reduce((n, r) => n + r.elements.length, 0))} عنصر، ${ar(S.cooked)} أكلة، وبيت رجع بيت تاني.`;
    paintWallet();
  }

  /* ---------- ربط الأزرار ---------- */
  function cache() {
    ['home-art', 'home-status', 'btn-start', 'btn-rooms-home', 'room-name', 'scene', 'room-hint',
      'elements', 'room-actions', 'btn-home', 'choice-title', 'choice-hint', 'options',
      'btn-choice-back', 'cook-title', 'cook-body', 'btn-cook-back', 'task-title', 'task-zone',
      'task-count', 'reward-card', 'reward-amount', 'btn-reward', 'story-kicker', 'story-title',
      'story-lines', 'btn-story-next', 'rooms-list', 'btn-rooms-back', 'ad-timer', 'btn-ad-claim',
      'btn-restart', 'btn-album-home', 'btn-album-back', 'album-count', 'album-grid',
      'daily-streak', 'daily-reward', 'btn-daily', 'mascot', 'mascot-bubble', 'mascot-text',
      'mascot-close', 'mascot-btn', 'faq-sheet', 'faq-list', 'faq-close', 'btn-games-home',
      'btn-cash-home', 'btn-cash-back', 'cash-balance', 'cash-note', 'cash-history', 'btn-withdraw',
      'app-ver', 'btn-force-update', 'intro-house', 'intro-games', 'btn-intro-go',
      'rate-overlay', 'btn-rate-go', 'btn-rate-done', 'btn-rate-later', 'btn-daily-home', 'daily-done-note', 'btn-convert'].forEach(id => {
        const camel = id.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
        E[camel] = $(id);
      });
  }

  function wire() {
    if (E.btnStart) E.btnStart.onclick = () => {
      if (S.ended) { renderRooms(); show('s-rooms'); return; }
      if (!S.seenIntro) { S.seenIntro = true; save(); showStory(0, () => openRoom(S.room)); return; }
      openRoom(S.room);
    };
    if (E.btnRoomsHome) E.btnRoomsHome.onclick = () => { renderRooms(); show('s-rooms'); };
    E.btnCashHome.onclick = () => { renderCash(); show('s-cash'); };
    E.btnCashBack.onclick = () => { renderHome(); show('s-home'); };
    if (E.btnConvert) E.btnConvert.onclick = doConvert;
    E.btnWithdraw.onclick = doWithdraw;
    const meta = document.querySelector('meta[name="app-version"]');
    if (E.appVer && meta) E.appVer.textContent = 'نسخة ' + meta.content;
    if (E.btnForceUpdate) E.btnForceUpdate.onclick = async (ev) => {
      ev.preventDefault();
      try {
        const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k)));
        const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister()));
      } catch (_) { }
      location.replace(location.pathname + '?u=' + Date.now());
    };
    if (E.introHouse) E.introHouse.innerHTML = ART.trophy();
    if (E.introGames && Games.names) E.introGames.innerHTML = Games.names().map(n => `<span class="intro-chip">${n}</span>`).join('');
    if (E.btnIntroGo) E.btnIntroGo.onclick = () => { renderHome(); if (pendingDaily) show('s-daily'); else show('s-home'); };
    if (E.btnDailyHome) E.btnDailyHome.onclick = () => openDaily();
    if (E.btnRateGo) E.btnRateGo.onclick = () => {
      const u = window.STORE_URL || '';
      if (u) window.open(u, '_blank');
      else toast('لينك المتجر هيتضاف أول ما التطبيق يترفع');
      closeRate('done');
    };
    if (E.btnRateDone) E.btnRateDone.onclick = () => closeRate('done');
    if (E.btnRateLater) E.btnRateLater.onclick = () => closeRate('later');
    document.querySelectorAll('[data-ad]').forEach(b => {
      b.onclick = () => watchAd(b.dataset.ad || 's-home');
    });
    E.btnGamesHome.onclick = () => { Games.openList(); show('s-games'); };
    E.btnDaily.onclick = claimDaily;
    E.mascotBtn.onclick = openFaq;
    E.mascotClose.onclick = (e) => { e.stopPropagation(); E.mascotBubble.hidden = true; };
    E.faqClose.onclick = () => { E.faqSheet.hidden = true; };
    document.addEventListener('click', () => clearTimeout(idleTimer), true);
    E.btnHome.onclick = () => { renderHome(); show('s-home'); };
    E.btnChoiceBack.onclick = () => { openRoom(S.room); };
    E.btnCookBack.onclick = () => { openRoom(S.room); };
    E.btnRoomsBack.onclick = () => { renderHome(); show('s-home'); };
    E.btnStoryNext.onclick = () => { const f = storyNext; storyNext = null; if (f) f(); };
    E.btnRestart.onclick = () => {
      if (!confirm('نمسح التقدم ونبدأ من الأول؟')) return;
      localStorage.removeItem(SAVE); S = fresh(); save(); renderHome(); show('s-home');
    };
  }

  /* ---------- جسر لسكربت السحب ---------- */
  window.BAYT = {
    get state() { return S; },
    save, paintWallet, toast, show, renderCash, renderHome,
    initInvite() {
      if (!window.Invite) return;
      window.Invite.init({
        state: () => S, save, paint: paintWallet, toast,
      });
    },
  };

  /* ---------- تشغيل ---------- */
  /* تصفير من اللينك: ?reset=1 — مرة واحدة، وبعدها الباراميتر بيتشال من العنوان */
  function handleReset() {
    try {
      const u = new URL(location.href);
      if (u.searchParams.get('reset') !== '1') return;
      localStorage.removeItem(SAVE);
      localStorage.removeItem('hikayat-bayt-token');
      try { localStorage.setItem('bayt-reset', '1'); } catch (e) { }
      u.searchParams.delete('reset');
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
      toast('التقدم اتصفّر — بداية جديدة');
    } catch (e) { }
  }

  async function boot() {
    handleReset();
    cache();
    try {
      const [r, c, m] = await Promise.all([
        fetch('data/rooms.json').then(x => x.json()),
        fetch('data/dishes.json').then(x => x.json()),
        fetch('data/mascot.json').then(x => x.json()),
      ]);
      DATA = r; COOK = c; MASCOT = m;
    } catch (e) {
      document.body.innerHTML = '<p style="padding:24px;font-size:18px">اللعبة محتاجة تحمّل أول مرة. افتحها والنت شغال.</p>';
      return;
    }
    S = load() || fresh();
    if (!S.ads || S.ads.date !== todayKey()) S.ads = { date: todayKey(), count: 0 };
    S.startDate = S.startDate || Date.now();
    S.album = S.album || [];
    S.withdrawals = S.withdrawals || [];
    S.streak = S.streak || 0;
    S.lastOpen = S.lastOpen || null;
    wire();
    Games.init({
      addMoney: n => { S.stars += Math.max(5, Math.round(n / 10)); save(); paintWallet(); },   // الألعاب بقت بنجوم
      fmt: fmt,
      addStars: n => { S.stars += n; save(); paintWallet(); },
      addStarsOne: () => { S.stars += 1; save(); paintWallet(); },
      show: show,
      say: (t) => say(t),
      room: () => room(),
      roomState: () => S.rooms[S.room],
      paint: paintWallet,
      adsLeft: () => adsLeft(),
      stars: () => S.stars,
      spendStars: n => { if (S.stars < n) return false; S.stars -= n; save(); paintWallet(); return true; },
      adStars: AD_STARS,
      adGate: () => AdProvider.show('gate'),
      watchAd: (returnTo) => watchAd(returnTo || 's-game'),
      rememberGame: id => { S.lastGame = { id, at: Date.now() }; save(); },
      saveGame: (id, st) => { if (!S.games) S.games = {}; S.games[id] = st; save(); },
      loadGame: id => (S.games && S.games[id]) || null,
      clearGame: id => { if (S.games && S.games[id]) { delete S.games[id]; save(); } },
      doneLevels: id => (S.levelsDone && S.levelsDone[id]) || [],
      levelDone: (id, n) => !!(S.levelsDone && S.levelsDone[id] && S.levelsDone[id].indexOf(n) >= 0),
      markLevel: (id, n) => {
        if (!S.levelsDone) S.levelsDone = {};
        const a = S.levelsDone[id] || (S.levelsDone[id] = []);
        if (a.indexOf(n) < 0) { a.push(n); save(); }
      },
      getGameLv: id => (S.gameLv && S.gameLv[id]) || 0,
      setGameLv: (id, n) => { if (!S.gameLv) S.gameLv = {}; S.gameLv[id] = n; save(); },
      lastGame: () => S.lastGame || null,
    });
    // أي رقم عربي في أي نص بيتحوّل لاتيني أول ما يظهر
    const appEl = document.getElementById('app');
    if (appEl && window.MutationObserver) {
      new MutationObserver(muts => {
        for (const m of muts) {
          if (m.type === 'childList') { m.addedNodes.forEach(x => { if (x.nodeType === 1) latinizeDigits(x); }); }
          else if (m.type === 'characterData' && m.target.nodeValue && /[٠-٩]/.test(m.target.nodeValue)) {
            m.target.nodeValue = m.target.nodeValue.replace(/[٠-٩]/g, d => AR_D[d]);
          }
        }
      }).observe(appEl, { childList: true, subtree: true, characterData: true });
      latinizeDigits(appEl);
    }
    applyTheme((S && S.theme) || localStorage.getItem('bayt-theme') || 'light', false);
    const tb = document.getElementById('btn-theme');
    if (tb) tb.onclick = () => {
      const now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(now === 'dark' ? 'light' : 'dark', true);
    };
    renderHome();
    if (window.BAYT && window.BAYT.initInvite) window.BAYT.initInvite();
    setInterval(() => { renderPrayer(); prayerReminder(); }, 30000);
    loadDhikr().then(() => {
      renderHome();
      document.querySelectorAll('.dhikr-slot').forEach(slot => {
        if (!slot.querySelector('.dhikr-card')) { slot.innerHTML = dhikrCardHTML(true); wireDhikr(slot, false); }
      });
    });
    const dailyShown = checkDaily();
    const land = () => {
      if (!S.seenIntroApp) { S.seenIntroApp = true; save(); show('s-intro'); }
      else if (dailyShown) show('s-daily');
      else show('s-home');
    };
    // إعلان أول ما التطبيق يفتح (٥ ثواني وبعدها «تمام»)
    AdProvider.show('gate').then(land);
    // ضمانة: أي فتح جديد بيبدأ من الرئيسية (إلا لو المقدمة أو المكافأة لازم يظهروا)
    setTimeout(() => {
      const on = document.querySelector('.screen.on');
      if (on && !['s-intro', 's-daily', 's-home', 's-ad'].includes(on.id)) { renderHome(); show('s-home'); }
    }, 60);
    // لو المتصفح رجّع الصفحة من الكاش (زرار رجوع) — نبدأ من الرئيسية برضه
    window.addEventListener('pageshow', ev => {
      if (!ev.persisted) return;
      renderHome();
      if (pendingDaily) show('s-daily'); else show('s-home');
    });
    if ('serviceWorker' in navigator) {
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        reg.update().catch(() => { });
        let done = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (done || !hadController) return; done = true;   // أول تثبيت مايعملش ريفريش
          location.reload();
        });
      }).catch(() => { });
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
