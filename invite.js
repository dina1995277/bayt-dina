/* invite.js — دعوة صاحبك: كود مشاركة، ومكافأة ١٠٠ نجمة بعد ما الصاحب يسجّل دخول ٢٠ يوم. */
(function () {
  'use strict';
  var DAYS_NEEDED = 20, REWARD = 100;
  var TOKEN_KEY = 'hikayat-bayt-token', REF_KEY = 'hikayat-bayt-ref', CRED_KEY = 'hikayat-bayt-credited';

  function cfg() { return window.SUPA || {}; }
  function on() { return !!(cfg().url && cfg().anon); }
  function base() { return String(cfg().url || '').replace(/\/+$/, ''); }
  function hdrs(extra) {
    var h = { 'apikey': cfg().anon, 'Authorization': 'Bearer ' + cfg().anon, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  // بصمة الجهاز: تفضل زي ما هي حتى لو المستخدم مسح بيانات المتصفح،
  // فمفيش حساب تاني على نفس التليفون ومفيش دعوة لنفسه.
  function device() {
    var t = null;
    try { t = localStorage.getItem(TOKEN_KEY); } catch (e) { }
    if (t && t.indexOf('fp_') === 0) return t;
    var raw = [navigator.userAgent, screen.width, screen.height, screen.colorDepth,
      navigator.language, navigator.platform, (new Date()).getTimezoneOffset(),
      navigator.hardwareConcurrency || 0].join('|');
    var fp = 'fp_' + hash(raw).toString(36) + hash(raw.split('').reverse().join('')).toString(36);
    try { localStorage.setItem(TOKEN_KEY, fp); } catch (e) { }
    return fp;
  }
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function myCode() {
    var n = hash(device()).toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '');
    while (n.length < 6) n += 'X';
    return n.slice(0, 6);
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function refFromUrl() {
    try {
      var m = /[?&]ref=([A-Za-z0-9]{4,10})/.exec(location.search);
      if (m) { localStorage.setItem(REF_KEY, m[1].toUpperCase()); return m[1].toUpperCase(); }
      return localStorage.getItem(REF_KEY) || '';
    } catch (e) { return ''; }
  }
  function credited() { try { return JSON.parse(localStorage.getItem(CRED_KEY) || '[]'); } catch (e) { return []; } }
  function markCredited(id) { try { var a = credited(); a.push(id); localStorage.setItem(CRED_KEY, JSON.stringify(a)); } catch (e) { } }

  var api = null, ref = '';
  var friends = [];   // كل صاحب دعوته: {days, credited}

  function registerDay() {
    if (!on()) return Promise.resolve();
    var row = { device_key: device(), invite_code: ref || null, day: todayISO() };
    return fetch(base() + '/rest/v1/player_days?on_conflict=device_key,day', {
      method: 'POST',
      headers: hdrs({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify([row]),
    }).catch(function () { });
  }

  // حساب واحد لكل تليفون: لو الجهاز ده كان عليه حساب فيه نجوم، والحساب الحالي جديد وفاضي → النجوم تتصفّر
  function guardSingleAccount() {
    if (!on()) return Promise.resolve();
    var key = device();
    return fetch(base() + '/rest/v1/devices?device_key=eq.' + encodeURIComponent(key) + '&select=best_stars,resets', { headers: hdrs() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var row = (rows && rows[0]) || null;
        var st = api && api.state ? api.state() : null;
        if (!st) return;
        var resetFlag = false;
        try { resetFlag = localStorage.getItem('bayt-reset') === '1'; if (resetFlag) localStorage.removeItem('bayt-reset'); } catch (e) { }
        var fresh = (st.stars || 0) <= 1000 && !(st.levelsDone && Object.keys(st.levelsDone).length);
        if (row && row.best_stars >= 500 && fresh && !resetFlag) {
          st.stars = 0;
          st.money = 0;
          if (api.save) api.save();
          if (api.paint) api.paint();
          if (api.toast) api.toast('حساب واحد بس لكل تليفون — نجوم وفلوس الحساب الجديد اتصفّروا');
          return;
        }
        var best = Math.max(row ? row.best_stars : 0, st.stars || 0);
        return fetch(base() + '/rest/v1/devices?on_conflict=device_key', {
          method: 'POST',
          headers: hdrs({ 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
          body: JSON.stringify([{ device_key: key, best_stars: best, updated_at: new Date().toISOString() }]),
        });
      })
      .catch(function () { });
  }

  function checkInvites() {
    if (!on()) return Promise.resolve();
    var code = myCode();
    return fetch(base() + '/rest/v1/player_days?invite_code=eq.' + encodeURIComponent(code) + '&select=device_key,day', { headers: hdrs() })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var byDev = {};
        (rows || []).forEach(function (r) {
          if (!r.device_key || r.device_key === device()) return;   // مفيش دعوة لنفسه
          byDev[r.device_key] = (byDev[r.device_key] || 0) + 1;
        });
        var done = credited();
        friends = Object.keys(byDev).map(function (d) {
          return { key: d, days: byDev[d], credited: done.indexOf(d) >= 0 };
        }).sort(function (a, b) { return b.days - a.days; });
        render();
        var ready = Object.keys(byDev).filter(function (d) { return byDev[d] >= DAYS_NEEDED && done.indexOf(d) < 0; });
        return ready.reduce(function (p, d) {
          return p.then(function () { return credit(d); });
        }, Promise.resolve());
      })
      .catch(function () { });
  }

  function credit(invitedDevice) {
    return fetch(base() + '/rest/v1/invite_credits?on_conflict=inviter_code,invited_key', {
      method: 'POST',
      headers: hdrs({ 'Prefer': 'resolution=ignore-duplicates,return=representation' }),
      body: JSON.stringify([{ inviter_code: myCode(), invited_key: invitedDevice, stars: REWARD }]),
    }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (rows) {
      if (rows && rows.length) {
        markCredited(invitedDevice);
        if (api && api.state) {
          var st = api.state();
          st.stars = (st.stars || 0) + REWARD;
          if (api.save) api.save();
          if (api.paint) api.paint();
        }
        if (api && api.toast) api.toast('+' + REWARD + ' نجمة — صاحبك كمّل 20 يوم!');
      }
    }).catch(function () { });
  }

  function shareLink() {
    return location.origin + location.pathname + '?ref=' + myCode();
  }
  function share() {
    var text = 'العب «تحدي الأبطال» معايا 🎮\n' + shareLink();
    if (navigator.share) {
      navigator.share({ title: 'تحدي الأبطال', text: text }).catch(function () { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareLink()).then(function () {
        if (api && api.toast) api.toast('اتنسخ لينك الدعوة ✓');
      }).catch(function () { });
    }
  }

  function render() {
    var slot = document.getElementById('invite-home');
    if (!slot) return;
    slot.innerHTML =
      '<section class="invite-card">' +
      '  <div class="invite-top"><span class="invite-title">ادعُ صاحبك</span><span class="invite-code">كودك: ' + myCode() + '</span></div>' +
      '  <p class="invite-note">لما صاحبك يفتح اللعبة بكودك ويسجّل دخول 20 يوم، تاخد ' + REWARD + ' نجمة.</p>' +
      '  <button class="btn primary invite-btn" id="btn-invite">شارك اللينك</button>' +
      (friends.length ? '<div class="invite-list">' + friends.map(function (f, i) {
        var pct = Math.min(100, Math.round(f.days / DAYS_NEEDED * 100));
        return '<div class="invite-friend">' +
          '<span class="invite-fname">صاحب ' + (i + 1) + '</span>' +
          (f.credited
            ? '<span class="invite-done">خلص ✓ +' + REWARD + ' نجمة</span>'
            : '<span class="invite-days">' + f.days + ' من ' + DAYS_NEEDED + '</span>') +
          '<span class="invite-bar"><i style="width:' + pct + '%"></i></span>' +
          '</div>';
      }).join('') + '</div>' : '') +
      '</section>';
    var b = document.getElementById('btn-invite');
    if (b) b.onclick = share;
  }

  window.Invite = {
    init: function (gameApi) {
      api = gameApi || null;
      ref = refFromUrl();
      if (ref && ref === myCode()) { ref = ''; try { localStorage.removeItem(REF_KEY); } catch (e) { } }  // مفيش دعوة لنفسه
      render();
      registerDay().then(checkInvites);
      guardSingleAccount();
      return this;
    },
    refresh: function () { render(); checkInvites(); },
    code: myCode,
    link: shareLink,
    daysNeeded: DAYS_NEEDED,
    reward: REWARD,
  };
})();
