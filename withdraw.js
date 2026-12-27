/* withdraw.js — طلب السحب: فورم بيبعت لسوبابيز، والطلب بيظهر في صفحة الإدارة.
   بيشتغل لوحده: بيعمل شاشته وبيربط زرار «اطلب سحب» في المحفظة. */
(function () {
  'use strict';

  var MIN = 100; // ١ دولار بالسنات
  var TOKEN_KEY = 'hikayat-bayt-token';
  var NAME_KEY = 'hikayat-bayt-name';
  var ACC_KEY = 'hikayat-bayt-acc-';

  var METHODS = [
    { id: 'vodafone', name: 'فودافون كاش', hint: 'رقم الموبايل اللي عليه المحفظة', ph: '01xxxxxxxxx' },
    { id: 'etisalat', name: 'اتصالات كاش', hint: 'رقم الموبايل اللي عليه المحفظة', ph: '01xxxxxxxxx' },
    { id: 'orange', name: 'أورانج كاش', hint: 'رقم الموبايل اللي عليه المحفظة', ph: '01xxxxxxxxx' },
    { id: 'wepay', name: 'WE Pay', hint: 'رقم الموبايل أو رقم المحفظة', ph: '01xxxxxxxxx' },
    { id: 'instapay', name: 'انستاباي', hint: 'عنوان انستاباي (IPA)', ph: 'name@instapay' },
    { id: 'bank', name: 'حساب بنكي', hint: 'اسم البنك + رقم الحساب أو IBAN', ph: 'EG… / رقم الحساب' }
  ];

  var S = null;         // حالة اللعبة (من BAYT)
  var chosen = null;    // الطريقة المختارة
  var busy = false;
  var root = null;

  /* ---------- أدوات ---------- */
  function cfg() { return window.SUPA || {}; }
  function configured() { return !!(cfg().url && cfg().anon); }
  function base() { return String(cfg().url || '').replace(/\/+$/, ''); }
  function fmt(n) { return window.fmtMoney ? window.fmtMoney(n) : (n < 100 ? n + '¢' : '$' + (n / 100).toFixed(2)); }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function token() {
    var t = localStorage.getItem(TOKEN_KEY);
    if (!t) { t = uid(); try { localStorage.setItem(TOKEN_KEY, t); } catch (e) { } }
    return t;
  }
  function methodOf(id) {
    for (var i = 0; i < METHODS.length; i++) if (METHODS[i].id === id) return METHODS[i];
    return METHODS[0];
  }
  function hdrs(extra) {
    var h = {
      'apikey': cfg().anon,
      'Authorization': 'Bearer ' + cfg().anon,
      'Content-Type': 'application/json'
    };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function state() { return (window.BAYT && window.BAYT.state) || S; }

  /* ---------- الشاشة ---------- */
  function build() {
    var sec = document.createElement('section');
    sec.className = 'screen';
    sec.id = 's-withdraw';
    sec.innerHTML =
      '<header class="bar">' +
      '  <button class="icon-btn" id="wd-back" aria-label="رجوع">→</button>' +
      '  <div class="bar-title">طلب سحب</div>' +
      '  <div class="wallet"><div class="chip"><span class="coin" aria-hidden="true"></span><span data-money>٠</span></div></div>' +
      '</header>' +
      '<div id="wd-body"></div>';
    document.getElementById('app').appendChild(sec);

    var st = document.createElement('style');
    st.textContent =
      '#s-withdraw .wd-amount{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;text-align:center}' +
      '#s-withdraw .wd-amount .big{font-size:32px;font-weight:800;color:var(--green);line-height:1.2}' +
      '#s-withdraw .wd-amount .sub{font-size:14px;color:var(--ink-soft)}' +
      '#s-withdraw .wd-label{font-size:15px;font-weight:700;margin:2px 0 -4px}' +
      '#s-withdraw input[type=text],#s-withdraw input[type=tel]{font:inherit;width:100%;padding:14px 16px;border-radius:16px;border:1.6px solid var(--line);background:var(--card);color:var(--ink)}' +
      '#s-withdraw input:focus{outline:none;border-color:var(--green)}' +
      '#s-withdraw .wd-methods{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '#s-withdraw .wd-m{font:inherit;cursor:pointer;text-align:center;background:var(--card);border:1.6px solid var(--line);border-radius:16px;padding:12px 8px;color:var(--ink);font-size:16px;font-weight:700}' +
      '#s-withdraw .wd-m.sel{border-color:var(--green);background:var(--green-soft)}' +
      '#s-withdraw .wd-m small{display:block;font-weight:400;font-size:12px;color:var(--ink-soft);margin-top:2px}' +
      '#s-withdraw .wd-note{font-size:13px;color:var(--ink-soft);text-align:center;margin:0}' +
      '#s-withdraw .wd-ok{background:var(--green-soft);border:1px solid var(--green);border-radius:18px;padding:16px;text-align:center}' +
      '#s-withdraw .wd-ok b{display:block;font-size:19px;color:var(--green);margin-bottom:4px}' +
      '#s-withdraw .wd-err{background:#f8e6e6;border:1px solid var(--rose);border-radius:16px;padding:12px;font-size:14px;color:#8a4a4a;text-align:center}' +
      '#s-withdraw .wd-list{display:flex;flex-direction:column;gap:8px}' +
      '#s-withdraw .wd-item{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px}' +
      '#s-withdraw .wd-item .st{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px}' +
      '#s-withdraw .wd-item .st.new{background:#fdf1d8;color:#8a6a20}' +
      '#s-withdraw .wd-item .st.paid{background:var(--green-soft);color:var(--green)}';
    document.head.appendChild(st);

    root = sec;
    document.getElementById('wd-back').onclick = close;
  }

  function paintWallet() {
    if (!root) return;
    var s = state();
    var n = root.querySelector('[data-money]');
    if (n && s) n.textContent = fmt(s.money);
  }

  function open() {
    var s = state();
    if (!s) return;
    if (s.money < MIN) { if (window.BAYT) BAYT.toast('السحب يبدأ من ١ دولار'); return; }
    chosen = null;
    renderForm();
    showScreen();
    syncList(false);
  }

  function showScreen() {
    document.querySelectorAll('.screen').forEach(function (x) { x.classList.toggle('on', x.id === 's-withdraw'); });
    if (window.BAYT) BAYT.show && BAYT.show('s-withdraw');
    window.scrollTo(0, 0);
    paintWallet();
  }

  function close() {
    if (window.BAYT && BAYT.show) { BAYT.renderCash(); BAYT.show('s-cash'); }
    else document.querySelectorAll('.screen').forEach(function (x) { x.classList.toggle('on', x.id === 's-cash'); });
    window.scrollTo(0, 0);
  }

  function renderForm() {
    var s = state();
    var amount = Math.floor(s.money / 100) * 100;
    var lastName = localStorage.getItem(NAME_KEY) || '';
    root.querySelector('#wd-body').innerHTML =
      '<div class="wd-amount"><div class="sub">هنسحب</div><div class="big">' + fmt(amount) + '</div>' +
      '<div class="sub">من رصيد ' + fmt(s.money) + ' — السنات بتفضل في المحفظة</div></div>' +
      '<p class="wd-label">اسمك</p>' +
      '<input type="text" id="wd-name" placeholder="الاسم اللي تحب يتكتب" value="' + esc(lastName) + '" autocomplete="name">' +
      '<p class="wd-label">تسحب على إيه؟</p>' +
      '<div class="wd-methods" id="wd-methods">' + METHODS.map(function (m) {
        return '<button type="button" class="wd-m" data-m="' + m.id + '">' + m.name + '<small>' + m.hint + '</small></button>';
      }).join('') + '</div>' +
      '<p class="wd-label" id="wd-acc-label">الرقم أو الحساب</p>' +
      '<input type="text" id="wd-acc" inputmode="text" placeholder="اختر الطريقة الأول" dir="auto">' +
      '<div id="wd-msg"></div>' +
      '<button class="btn primary" id="wd-send" disabled>اختر طريقة السحب</button>' +
      '<p class="wd-note">الرقم ده بيوصل لصاحبة اللعبة بس، عشان تحوّليلك. مش بيظهر لحد تاني.</p>' +
      '<div class="divider">طلباتك</div>' +
      '<div class="wd-list" id="wd-list"><p class="fine">بنجيب طلباتك…</p></div>';

    var nameEl = root.querySelector('#wd-name');
    var accEl = root.querySelector('#wd-acc');
    var sendEl = root.querySelector('#wd-send');

    root.querySelectorAll('.wd-m').forEach(function (b) {
      b.onclick = function () {
        chosen = b.dataset.m;
        root.querySelectorAll('.wd-m').forEach(function (x) { x.classList.toggle('sel', x === b); });
        var m = methodOf(chosen);
        root.querySelector('#wd-acc-label').textContent = m.name + ' — ' + m.hint;
        accEl.placeholder = m.ph;
        var saved = localStorage.getItem(ACC_KEY + chosen);
        if (saved) accEl.value = saved;
        check();
      };
    });
    function check() {
      var ok = !!chosen && nameEl.value.trim().length >= 2 && accEl.value.trim().length >= 4;
      sendEl.disabled = !ok || busy;
      sendEl.textContent = busy ? 'بنبعت…' : (ok ? 'ابعتلي الطلب' : (chosen ? 'كمّل الاسم والرقم' : 'اختر طريقة السحب'));
    }
    nameEl.oninput = check;
    accEl.oninput = check;
    sendEl.onclick = function () {
      if (busy) return;
      submit(nameEl.value.trim(), accEl.value.trim(), amount);
    };
    check();
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function msg(html, cls) {
    var box = root.querySelector('#wd-msg');
    if (box) box.innerHTML = html ? '<div class="' + (cls || 'wd-note') + '">' + html + '</div>' : '';
  }

  function submit(name, acc, amount) {
    if (!configured()) {
      msg('السحب لسه مش متفعّل. جرّب تاني بعد شوية.', 'wd-err');
      return;
    }
    var s = state();
    busy = true;
    var btn = root.querySelector('#wd-send');
    if (btn) { btn.disabled = true; btn.textContent = 'بنبعت…'; }
    msg('');

    var row = {
      player_name: name,
      method: chosen,
      account: acc,
      amount_cents: amount,
      device_id: token(),
      token: token(),
      balance_cents: s.money
    };

    fetch(base() + '/rest/v1/withdrawals', {
      method: 'POST',
      headers: hdrs({ 'Prefer': 'return=minimal' }),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 160)); });
      }
      // الطلب وصل: نخصم من المحفظة ونسجّل محليًا
      s.money -= amount;
      try { localStorage.setItem(NAME_KEY, name); localStorage.setItem(ACC_KEY + chosen, acc); } catch (e) { }
      if (window.BAYT) BAYT.save();
      return syncList(true).then(function () {
        busy = false;
        paintWallet();
        var m = methodOf(chosen);
        root.querySelector('#wd-body').innerHTML =
          '<div class="wd-ok"><b>وصلنا طلبك ✓</b>' +
          '<div>' + fmt(amount) + ' على ' + m.name + '</div>' +
          '<div class="fine" style="margin-top:8px">هنحوّلك على ' + esc(acc) + '، وأول ما يتم التحويل حالة الطلب هنا تبقى «مدفوع».</div></div>' +
          '<button class="btn primary" id="wd-done">تمام</button>' +
          '<div class="divider">طلباتك</div>' +
          '<div class="wd-list" id="wd-list"></div>';
        root.querySelector('#wd-done').onclick = close;
        paintWallet();
        renderList(syncCache);
        if (window.BAYT) BAYT.toast('طلب السحب وصل');
      });
    }).catch(function (e) {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = 'ابعتلي الطلب'; }
      var offline = (e && e.name === 'TypeError') || !navigator.onLine;
      msg(offline
        ? 'محتاجة نت عشان الطلب يوصل. شغّلي النت وجرّب تاني — رصيدك زي ما هو.'
        : 'الطلب مابعتش. جرّب تاني بعد شوية.', 'wd-err');
    });
  }

  /* ---------- طلباتي ---------- */
  function shortDate(v) {
    try { return new Date(v).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }); }
    catch (e) { return String(v).slice(0, 10); }
  }
  var syncCache = [];

  function syncList(silent) {
    if (!configured()) { syncCache = []; renderList([]); return Promise.resolve([]); }
    return fetch(base() + '/rest/v1/rpc/my_withdrawals', {
      method: 'POST',
      headers: hdrs(),
      body: JSON.stringify({ p_token: token() })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      syncCache = Array.isArray(rows) ? rows : [];
      // نحدّث سجل المحفظة بحالة كل طلب
      var s = state();
      if (s) {
        s.withdrawals = syncCache.map(function (w) {
          return { amount: w.amount_cents, date: shortDate(w.created_at), status: w.status, id: w.id };
        });
        if (window.BAYT) BAYT.save();
      }
      renderList(syncCache);
      return syncCache;
    }).catch(function (e) {
      if (!silent) renderList(null);
      return [];
    });
  }

  function renderList(rows) {
    var box = root && root.querySelector('#wd-list');
    if (!box) return;
    if (rows === null) { box.innerHTML = '<p class="fine">معرفناش نجيب الطلبات. محتاجة نت.</p>'; return; }
    if (!rows.length) { box.innerHTML = '<p class="fine">مفيش طلبات سحب لسه.</p>'; return; }
    box.innerHTML = rows.map(function (w) {
      var m = methodOf(w.method);
      var d = shortDate(w.created_at);
      var st = w.status === 'paid' ? '<span class="st paid">مدفوع</span>' : '<span class="st new">جديد</span>';
      return '<div class="wd-item"><div><b>' + fmt(w.amount_cents) + '</b> · ' + m.name + '<div class="fine" style="text-align:right">' + d + '</div></div>' + st + '</div>';
    }).join('');
  }

  /* ---------- الربط ---------- */
  function hook() {
    var btn = document.getElementById('btn-withdraw');
    if (!btn || !window.BAYT || !window.BAYT.state) { setTimeout(hook, 250); return; }
    btn.onclick = function (e) { e.preventDefault(); open(); };
  }

  function boot() {
    build();
    hook();
    // مزامنة حالة الطلبات مع السيرفر (لو في نت)
    var wait = setInterval(function () {
      if (window.BAYT && window.BAYT.state) { clearInterval(wait); syncList(true); }
    }, 400);
    setTimeout(function () { clearInterval(wait); }, 15000);
    window.addEventListener('online', function () { syncList(true); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
