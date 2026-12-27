/* prayer.js — مواقيت الصلاة (حساب محلي على الجهاز، شغال أوفلاين) */
window.PrayerTimes = (function () {
  const deg = x => x * Math.PI / 180;
  const rad = x => x * 180 / Math.PI;
  const sinD = x => Math.sin(deg(x));
  const cosD = x => Math.cos(deg(x));
  const tanD = x => Math.tan(deg(x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sinD(g) + 0.020 * sinD(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = fix(rad(Math.atan2(cosD(e) * sinD(L), cosD(L))) / 15, 24);
    return { decl: rad(Math.asin(sinD(e) * sinD(L))), eqT: q / 15 - RA };
  }
  // القاهرة — طريقة الهيئة المصرية العامة للمساحة (١٩.٥ / ١٧.٥)
  const TZ = 2, FAJR = 19.5, ISHA = 17.5;
  // محافظات مصر — كل واحدة بإحداثياتها (الحساب بيتم على الجهاز)
  const CITIES = [
    { id: 'cairo', name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
    { id: 'giza', name: 'الجيزة', lat: 30.0131, lng: 31.2089 },
    { id: 'alex', name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
    { id: 'dakahlia', name: 'الدقهلية (المنصورة)', lat: 31.0409, lng: 31.3785 },
    { id: 'redsea', name: 'البحر الأحمر (الغردقة)', lat: 27.2579, lng: 33.8116 },
    { id: 'beheira', name: 'البحيرة (دمنهور)', lat: 31.0341, lng: 30.4682 },
    { id: 'fayoum', name: 'الفيوم', lat: 29.3084, lng: 30.8428 },
    { id: 'gharbia', name: 'الغربية (طنطا)', lat: 30.7865, lng: 31.0004 },
    { id: 'ismailia', name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715 },
    { id: 'menoufia', name: 'المنوفية (شبين الكوم)', lat: 30.5543, lng: 31.0100 },
    { id: 'minya', name: 'المنيا', lat: 28.1099, lng: 30.7503 },
    { id: 'qalyubia', name: 'القليوبية (بنها)', lat: 30.4596, lng: 31.1786 },
    { id: 'newvalley', name: 'الوادي الجديد (الخارجة)', lat: 25.4515, lng: 30.5464 },
    { id: 'suez', name: 'السويس', lat: 29.9668, lng: 32.5498 },
    { id: 'aswan', name: 'أسوان', lat: 24.0889, lng: 32.8998 },
    { id: 'assiut', name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
    { id: 'benisuef', name: 'بني سويف', lat: 29.0661, lng: 31.0994 },
    { id: 'portsaid', name: 'بورسعيد', lat: 31.2653, lng: 32.3019 },
    { id: 'damietta', name: 'دمياط', lat: 31.4165, lng: 31.8133 },
    { id: 'sharkia', name: 'الشرقية (الزقازيق)', lat: 30.5877, lng: 31.5020 },
    { id: 'southsinai', name: 'جنوب سيناء (شرم الشيخ)', lat: 27.9158, lng: 34.3300 },
    { id: 'kafrelsheikh', name: 'كفر الشيخ', lat: 31.1107, lng: 30.9388 },
    { id: 'matrouh', name: 'مطروح (مرسى مطروح)', lat: 31.3543, lng: 27.2373 },
    { id: 'luxor', name: 'الأقصر', lat: 25.6872, lng: 32.6396 },
    { id: 'qena', name: 'قنا', lat: 26.1551, lng: 32.7160 },
    { id: 'northsinai', name: 'شمال سيناء (العريش)', lat: 31.1316, lng: 33.7984 },
    { id: 'sohag', name: 'سوهاج', lat: 26.5591, lng: 31.6957 },
  ];
  const DEFAULT_CITY = CITIES[0];
  function compute(date, place) {
    const LAT = (place && place.lat) || DEFAULT_CITY.lat, LNG = (place && place.lng) || DEFAULT_CITY.lng;
    const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    const jd = julian(y, m, d) - LNG / (15 * 24);
    const { decl, eqT } = sunPos(jd);
    const dhuhr = 12 + TZ - LNG / 15 - eqT;
    const T = (angle, dir) => {
      const cosH = (-sinD(angle) - sinD(decl) * sinD(LAT)) / (cosD(decl) * cosD(LAT));
      if (cosH > 1 || cosH < -1) return null;
      return dir * rad(Math.acos(cosH)) / 15;
    };
    const asrAngle = rad(Math.atan(1 / (1 + tanD(Math.abs(LAT - decl)))));
    const raw = {
      fajr: dhuhr + T(FAJR, -1),
      sunrise: dhuhr + T(0.833, -1),
      dhuhr,
      asr: dhuhr + T(-asrAngle, 1),
      maghrib: dhuhr + T(0.833, 1),
      isha: dhuhr + T(ISHA, 1),
    };
    const out = {};
    Object.keys(raw).forEach(k => {
      const v = raw[k];
      if (v == null) { out[k] = null; return; }
      const t = fix(v + 0.5 / 60, 24);
      const h = Math.floor(t), mi = Math.floor((t - h) * 60);
      const h12 = h % 12 === 0 ? 12 : h % 12;
      out[k] = { h, mi, time: h12 + ':' + String(mi).padStart(2, '0'), mer: h < 12 ? 'ص' : 'م', label: h12 + ':' + String(mi).padStart(2, '0') + '\u00A0' + (h < 12 ? 'ص' : 'م') };
    });
    return out;
  }
  const NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  function today(place) {
    const t = compute(new Date(), place);
    const now = new Date();
    const at = p => { const d = new Date(now); d.setHours(p.h, p.mi, 0, 0); return d; };
    const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    let next = null, prev = null;
    order.forEach(k => {
      if (!t[k]) return;
      const d = at(t[k]);
      if (d > now && !next) next = { key: k, name: NAMES[k], time: t[k].label, date: d };
      if (d <= now) prev = { key: k, name: NAMES[k], time: t[k].label, date: d };
    });
    return { times: t, names: NAMES, next, prev, sunrise: t.sunrise };
  }
  return { today, compute, NAMES, CITIES, DEFAULT_CITY };
})();
