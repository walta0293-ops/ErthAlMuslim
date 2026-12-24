// حسابات أدوات «إرث المسلم» — تعمل كاملة في متصفح المستخدم، ولا تُرسل أي بيانات إلى الخادم.
// تُستخدم أيضاً في اختبارات Node (module.exports عند توفرها).
(function (global) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function fix360(a) { a = a % 360; return a < 0 ? a + 360 : a; }
  function fix24(a) { a = a % 24; return a < 0 ? a + 24 : a; }
  function num(v, name) { var n = Number(v); if (!isFinite(n) || n < 0) throw new Error('invalid_' + name); return n; }

  // ---------- زكاة المال ----------
  // النصاب: قيمة 85 غراماً من الذهب (دار الإفتاء المصرية، فتوى 7506، تعتمد عيار 21)،
  // والمقدار ربع العشر 2.5% عند بلوغ النصاب ومرور الحول وبقية الشروط.
  function zakat(input) {
    input = input || {};
    var cash = num(input.cash || 0, 'cash');
    var goldGrams = num(input.goldGrams || 0, 'goldGrams');
    var goldPrice = num(input.goldPrice || 0, 'goldPrice'); // سعر غرام الذهب بعيار النصاب المختار
    var trade = num(input.trade || 0, 'trade');
    var receivables = num(input.receivables || 0, 'receivables');
    var debts = num(input.debts || 0, 'debts');
    var silverGrams = num(input.silverGrams || 0, 'silverGrams');
    var silverPrice = num(input.silverPrice || 0, 'silverPrice'); // سعر غرام الفضة
    var nisabKarat = Number(input.nisabKarat || 21);
    var ownedKarat = Number(input.ownedKarat || nisabKarat);
    if ([18,21,22,24].indexOf(nisabKarat) < 0 || [18,21,22,24].indexOf(ownedKarat) < 0) throw new Error('invalid_karat');
    if (goldPrice <= 0) throw new Error('gold_price_required');
    // قيمة ذهب المستخدم بعياره هو، مشتقة من سعر غرام عيار النصاب بنسبة العيارين، فلا خلط بينهما
    var goldValue = goldGrams * goldPrice * (ownedKarat / nisabKarat);
    var silverValue = silverGrams * silverPrice;
    var total = cash + goldValue + silverValue + trade + receivables;
    var net = total - debts;
    var nisab = 85 * goldPrice; // 85 غراماً بعيار النصاب المختار (21 عند دار الإفتاء المصرية، 24 خالصاً عند جهات أخرى)
    var silverNisab = silverPrice > 0 ? 595 * silverPrice : null; // نصاب الفضة 595 غراماً (200 درهم)
    var reached = net >= nisab;
    return {
      total: total, goldValue: goldValue, silverValue: silverValue, net: net, nisab: nisab,
      silverNisab: silverNisab, nisabKarat: nisabKarat, ownedKarat: ownedKarat,
      reachedNisab: reached,
      zakatDue: reached ? net * 0.025 : 0,
      rate: 0.025, nisabGrams: 85, silverNisabGrams: 595
    };
  }

  // ---------- التاريخ الهجري / الميلادي ----------
  // تقويم أم القرى عبر Intl في المتصفح (islamic-umalqura)، وهو التقويم الرسمي السعودي؛
  // بدايات رمضان والعيدين تُعلن برؤية الهلال وقد تختلف يوماً عن الحساب.
  var hijriFmt = null;
  function formatter() {
    if (hijriFmt) return hijriFmt;
    var opts = { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' };
    try { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', opts); }
    catch (e) { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic', opts); }
    return hijriFmt;
  }
  var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الآخرة',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function gregorianToHijri(y, m, d) {
    y = Number(y); m = Number(m); d = Number(d);
    var date = new Date(Date.UTC(y, m - 1, d, 12));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) throw new Error('invalid_gregorian_date');
    var parts = {};
    formatter().formatToParts(date).forEach(function (p) { parts[p.type] = p.value; });
    var hy = parseInt(parts.year, 10), hm = parseInt(parts.month, 10), hd = parseInt(parts.day, 10);
    return { year: hy, month: hm, day: hd, monthName: HIJRI_MONTHS[hm - 1] };
  }
  function hijriOrdinal(h) { return h.year * 372 + h.month * 31 + h.day; }
  function hijriToGregorian(hy, hm, hd) {
    hy = Number(hy); hm = Number(hm); hd = Number(hd);
    if (!(hy >= 1 && hy <= 3000) || !(hm >= 1 && hm <= 12) || !(hd >= 1 && hd <= 30)) throw new Error('invalid_hijri_date');
    var target = hijriOrdinal({ year: hy, month: hm, day: hd });
    // بحث ثنائي على الأيام الميلادية؛ المقارنة عبر تحويل كل يوم إلى هجري بـ Intl نفسه
    var lo = Date.UTC(622, 6, 1, 12), hi = Date.UTC(622 + Math.ceil(hy * 0.98) + 3, 0, 1, 12);
    while (hi - lo > 86400000) {
      var mid = lo + Math.floor((hi - lo) / 172800000) * 86400000;
      var dt = new Date(mid);
      var h = gregorianToHijri(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
      if (hijriOrdinal(h) < target) lo = mid + 86400000; else hi = mid;
    }
    var out = new Date(lo);
    var back = gregorianToHijri(out.getUTCFullYear(), out.getUTCMonth() + 1, out.getUTCDate());
    if (back.year !== hy || back.month !== hm || back.day !== hd) { out = new Date(hi); back = gregorianToHijri(out.getUTCFullYear(), out.getUTCMonth() + 1, out.getUTCDate()); }
    if (back.year !== hy || back.month !== hm || back.day !== hd) throw new Error('invalid_hijri_date'); // مثل 30 صفر في شهر 29 يوماً
    return { year: out.getUTCFullYear(), month: out.getUTCMonth() + 1, day: out.getUTCDate() };
  }

  // ---------- مواقيت الصلاة (حساب فلكي محلي) ----------
  // موضع الشمس بالمعادلات الفلكية التقريبية المنشورة (USNO / PrayTimes.org)،
  // وزوايا الطرق كما توثقها الجهات المعتمدة (أم القرى، رابطة العالم الإسلامي...).
  // النتيجة تقريبية بحدود دقيقة أو دقيقتين عادة، ومسجد الحي هو المرجع العملي.
  var METHODS = {
    yemen: { name: 'اليمن (تقريبية)', fajrAngle: 18, ishaAngle: 16 },
    ummalqura: { name: 'أم القرى (مكة المكرمة)', fajrAngle: 18.5, ishaMinutes: 90 },
    mwl: { name: 'رابطة العالم الإسلامي', fajrAngle: 18, ishaAngle: 17 },
    egypt: { name: 'الهيئة المصرية العامة للمساحة', fajrAngle: 19.5, ishaAngle: 17.5 },
    karachi: { name: 'جامعة العلوم الإسلامية كراتشي', fajrAngle: 18, ishaAngle: 18 },
    isna: { name: 'أمريكا الشمالية', fajrAngle: 15, ishaAngle: 15 },
    dubai: { name: 'الإمارات (دبي)', fajrAngle: 18.2, ishaAngle: 18.2 }
  };
  function julianDay(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  }
  function sunPosition(jd) {
    var d = jd - 2451545.0;
    var g = fix360(357.529 + 0.98560028 * d) * D2R;
    var q = fix360(280.459 + 0.98564736 * d);
    var L = fix360(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R;
    var e = (23.439 - 0.00000036 * d) * D2R;
    var ra = fix24(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) * R2D / 15);
    var decl = Math.asin(Math.sin(e) * Math.sin(L)) * R2D;
    var eqt = q / 15 - ra; if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
    return { declination: decl, equation: eqt };
  }
  // وقت بلوغ الشمس ارتفاعاً معيناً (بالدرجات، سالب تحت الأفق)؛ direction: -1 قبل الزوال، +1 بعده
  function sunTime(jd, lat, lng, tz, altitude, direction) {
    var t = 12; // تخمين أولي (ساعات محلية)، ثم تكرار لتصحيح موضع الشمس عند الحدث نفسه
    for (var i = 0; i < 3; i++) {
      var sun = sunPosition(jd + (t - tz) / 24);
      var noon = 12 + tz - lng / 15 - sun.equation;
      var cosH = (Math.sin(altitude * D2R) - Math.sin(sun.declination * D2R) * Math.sin(lat * D2R)) /
        (Math.cos(sun.declination * D2R) * Math.cos(lat * D2R));
      if (cosH < -1 || cosH > 1) return null; // الشمس لا تبلغ هذا الارتفاع في هذا اليوم (خطوط عرض عالية)
      t = noon + direction * Math.acos(cosH) * R2D / 15;
    }
    return t;
  }
  function asrAltitude(jd, lat, factor) {
    var decl = sunPosition(jd).declination;
    return Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
  }
  function prayerTimes(opts) {
    opts = opts || {};
    var lat = Number(opts.lat), lng = Number(opts.lng), tz = Number(opts.tzOffset);
    if (!(lat >= -90 && lat <= 90)) throw new Error('invalid_lat');
    if (!(lng >= -180 && lng <= 180)) throw new Error('invalid_lng');
    if (!(tz >= -12 && tz <= 14)) throw new Error('invalid_tz');
    var method = METHODS[opts.method || 'ummalqura'];
    if (!method) throw new Error('invalid_method');
    var asrFactor = opts.asrFactor === 2 ? 2 : 1; // 1: الجمهور، 2: الحنفية
    var date = opts.date || new Date();
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    var jd = julianDay(y, m, d);
    var sun = sunPosition(jd);
    var noon = 12 + tz - lng / 15 - sun.equation;
    var fajr = sunTime(jd, lat, lng, tz, -method.fajrAngle, -1);
    var sunrise = sunTime(jd, lat, lng, tz, -0.833, -1);
    var sunset = sunTime(jd, lat, lng, tz, -0.833, 1);
    var asr = sunTime(jd, lat, lng, tz, asrAltitude(jd, lat, asrFactor), 1);
    var isha = method.ishaMinutes != null
      ? (sunset == null ? null : sunset + method.ishaMinutes / 60)
      : sunTime(jd, lat, lng, tz, -method.ishaAngle, 1);
    // خطوط العرض العالية: إن لم تبلغ الشمس زاوية الفجر/العشاء قُدّرا بنسبة الزاوية من الليل
    var highLatitudeAdjusted = false;
    if ((fajr == null || isha == null) && sunrise != null && sunset != null) {
      var night = 24 - (sunset - sunrise);
      if (fajr == null) { fajr = sunrise - (method.fajrAngle / 60) * night; highLatitudeAdjusted = true; }
      if (isha == null && method.ishaAngle != null) { isha = sunset + (method.ishaAngle / 60) * night; highLatitudeAdjusted = true; }
    }
    var out = { fajr: fajr, sunrise: sunrise, dhuhr: noon, asr: asr, maghrib: sunset, isha: isha };
    Object.keys(out).forEach(function (k) { out[k] = out[k] == null ? null : fix24(out[k]); });
    out.method = opts.method || 'ummalqura'; out.methodName = method.name;
    out.asrFactor = asrFactor; out.highLatitudeAdjusted = highLatitudeAdjusted;
    return out;
  }
  function formatTime(hours) {
    if (hours == null || !isFinite(hours)) return '—';
    var total = Math.round(fix24(hours) * 60) % 1440;
    var h = Math.floor(total / 60), m = total % 60;
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + suffix;
  }


  // ---------- اتجاه القبلة ----------
  // إحداثيات الكعبة المشرفة المعروفة (21.4225 شمالاً، 39.8262 شرقاً)،
  // والزاوية بالمعادلة الكروية القياسية للاتجاه الابتدائي على الدائرة العظمى، مقاسة من الشمال باتجاه عقارب الساعة.
  var KAABA = { lat: 21.4225, lng: 39.8262 };
  function qiblaBearing(lat, lng) {
    lat = Number(lat); lng = Number(lng);
    if (!(lat >= -90 && lat <= 90)) throw new Error('invalid_lat');
    if (!(lng >= -180 && lng <= 180)) throw new Error('invalid_lng');
    var dLng = (KAABA.lng - lng) * D2R;
    var y = Math.sin(dLng);
    var x = Math.cos(lat * D2R) * Math.tan(KAABA.lat * D2R) - Math.sin(lat * D2R) * Math.cos(dLng);
    return fix360(Math.atan2(y, x) * R2D);
  }
  function bearingName(deg) {
    var names = ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'];
    return names[Math.round(fix360(deg) / 45) % 8];
  }

  // ---------- التقويم الهجري الشهري ----------
  var HIJRI_EVENTS = {
    '1-1': 'بداية العام الهجري', '1-10': 'يوم عاشوراء',
    '9-1': 'بداية شهر رمضان (برؤية الهلال)', '9-21': 'من ليالي العشر الأواخر — تحرّي ليلة القدر',
    '9-23': 'من ليالي العشر الأواخر — تحرّي ليلة القدر', '9-25': 'من ليالي العشر الأواخر — تحرّي ليلة القدر',
    '9-27': 'من ليالي العشر الأواخر — تحرّي ليلة القدر', '9-29': 'من ليالي العشر الأواخر — تحرّي ليلة القدر',
    '10-1': 'عيد الفطر', '12-9': 'يوم عرفة', '12-10': 'عيد الأضحى',
    '12-11': 'أيام التشريق', '12-12': 'أيام التشريق', '12-13': 'أيام التشريق'
  };
  function hijriMonth(hy, hm) {
    hy = Number(hy); hm = Number(hm);
    if (!(hy >= 1 && hy <= 3000) || !(hm >= 1 && hm <= 12)) throw new Error('invalid_hijri_date');
    var days = [];
    for (var d = 1; d <= 30; d++) {
      try { var g = hijriToGregorian(hy, hm, d); } catch (e) { break; }
      var dt = new Date(Date.UTC(g.year, g.month - 1, g.day, 12));
      days.push({ day: d, gregorian: g, weekday: dt.getUTCDay(), event: HIJRI_EVENTS[hm + '-' + d] || null });
    }
    if (!days.length) throw new Error('invalid_hijri_date');
    return { year: hy, month: hm, monthName: HIJRI_MONTHS[hm - 1], days: days };
  }

  // ---------- المواريث المبسطة ----------
  // الأنصبة من سورة النساء (الآيات 11 و12 و176) للحالات الأساسية فقط:
  // زوج/زوجة، أبناء، بنات، أب، أم. لا إخوة ولا أجداد ولا وصية ولا ديون هنا.
  function inheritance(input) {
    input = input || {};
    var estate = num(input.estate || 0, 'estate');
    if (estate <= 0) throw new Error('estate_required');
    var spouse = input.spouse || 'none'; // none | husband | wife
    if (['none', 'husband', 'wife'].indexOf(spouse) < 0) throw new Error('invalid_spouse');
    var sons = Math.floor(num(input.sons || 0, 'sons'));
    var daughters = Math.floor(num(input.daughters || 0, 'daughters'));
    if (sons > 50 || daughters > 50) throw new Error('invalid_children');
    var father = !!input.father, mother = !!input.mother;
    if (spouse === 'none' && !sons && !daughters && !father && !mother) throw new Error('no_heirs');
    var hasChildren = sons + daughters > 0;
    var shares = []; // {key,label,frac,basis}
    var spouseFrac = 0;
    if (spouse === 'husband') spouseFrac = hasChildren ? 1 / 4 : 1 / 2;
    if (spouse === 'wife') spouseFrac = hasChildren ? 1 / 8 : 1 / 4;
    if (spouseFrac) shares.push({ key: 'spouse', label: spouse === 'husband' ? 'الزوج' : 'الزوجة', frac: spouseFrac, basis: 'سورة النساء — الآية 12' });
    var motherFrac = 0;
    if (mother) {
      if (hasChildren) motherFrac = 1 / 6;
      else if (spouseFrac && father) motherFrac = (1 - spouseFrac) / 3; // العمريتان: ثلث الباقي بعد الزوج/الزوجة
      else motherFrac = 1 / 3;
      shares.push({ key: 'mother', label: 'الأم', frac: motherFrac, basis: 'سورة النساء — الآية 11' });
    }
    var fatherFrac = 0;
    if (father && hasChildren) { fatherFrac = 1 / 6; shares.push({ key: 'father', label: 'الأب (فرضاً)', frac: fatherFrac, basis: 'سورة النساء — الآية 11' }); }
    var daughtersFrac = 0;
    if (daughters && !sons) {
      daughtersFrac = daughters === 1 ? 1 / 2 : 2 / 3;
      shares.push({ key: 'daughters', label: daughters === 1 ? 'البنت' : 'البنات مجتمعات', frac: daughtersFrac, basis: 'سورة النساء — الآية 11' });
    }
    var fixed = shares.reduce(function (a, s) { return a + s.frac; }, 0);
    var residue = 1 - fixed, awl = false, radd = false;
    if (residue < -1e-9) { // العول: تنقص الأنصبة بنسبة واحدة
      awl = true;
      shares.forEach(function (s) { s.frac = s.frac / fixed; });
      residue = 0;
    } else if (residue > 1e-9) {
      if (sons) { // الباقي للأبناء والبنات: للذكر مثل حظ الأنثيين
        var units = sons * 2 + daughters;
        shares.push({ key: 'sons', label: 'الأبناء مجتمعين (تعصيباً)', frac: residue * (sons * 2) / units, basis: 'سورة النساء — الآية 11: للذكر مثل حظ الأنثيين' });
        if (daughters) shares.push({ key: 'daughters_residue', label: 'البنات مجتمعات (تعصيباً مع إخوتهن)', frac: residue * daughters / units, basis: 'سورة النساء — الآية 11' });
      } else if (father) { // الأب عاصب: يأخذ الباقي (مع فرضه إن وجدت بنات)
        var ex = shares.filter(function (s) { return s.key === 'father'; })[0];
        if (ex) { ex.frac += residue; ex.label = 'الأب (فرضاً وتعصيباً)'; }
        else shares.push({ key: 'father', label: 'الأب (تعصيباً)', frac: residue, basis: 'سورة النساء — الآية 11' });
      } else { // الرد على أصحاب الفروض عدا الزوج/الزوجة عند الجمهور
        var nonSpouse = shares.filter(function (s) { return s.key !== 'spouse'; });
        var base = nonSpouse.reduce(function (a, s) { return a + s.frac; }, 0);
        if (base > 0) { radd = true; nonSpouse.forEach(function (s) { s.frac += residue * (s.frac / base); }); }
        else shares[0].frac = 1; // زوج/زوجة وحده: كل التركة بهذا الحساب المبسط
      }
    }
    shares.forEach(function (s) { s.amount = estate * s.frac; });
    var perSon = sons ? (shares.filter(function (s) { return s.key === 'sons'; })[0] || {}).amount / sons : null;
    var dShare = shares.filter(function (s) { return s.key === 'daughters' || s.key === 'daughters_residue'; })[0];
    var perDaughter = daughters && dShare ? dShare.amount / daughters : null;
    return { estate: estate, shares: shares, awl: awl, radd: radd, perSon: perSon, perDaughter: perDaughter,
      totalFrac: shares.reduce(function (a, s) { return a + s.frac; }, 0) };
  }

  // ---------- زكاة الفطر وعروض التجارة والأسهم ----------
  // الفطر: صاع من طعام عن كل شخص (حديث ابن عمر، متفق عليه)؛ تقدير الصاع بالوزن يختلف
  // باختلاف الطعام والبلد، والمشهور تقريباً 2.5 إلى 3 كجم، فيختار المستخدم ما يعتمده أهل بلده.
  function fitr(input) {
    input = input || {};
    var persons = Math.floor(num(input.persons || 0, 'persons'));
    if (persons < 1 || persons > 1000) throw new Error('invalid_persons');
    var kgPerPerson = num(input.kgPerPerson == null ? 2.5 : input.kgPerPerson, 'kgPerPerson');
    if (kgPerPerson <= 0 || kgPerPerson > 10) throw new Error('invalid_kg');
    var pricePerKg = num(input.pricePerKg || 0, 'pricePerKg');
    var totalKg = persons * kgPerPerson;
    return { persons: persons, kgPerPerson: kgPerPerson, totalKg: totalKg,
      totalValue: pricePerKg > 0 ? totalKg * pricePerKg : null };
  }
  // عروض التجارة تُقوّم بسعر السوق يوم الحول وتُزكّى 2.5% مع بقية المال الزكوي وبلوغ النصاب.
  // الأسهم: إن كانت للمتاجرة فعلى قيمتها السوقية، وإن كانت للاستثمار الطويل فالخلاف معروف؛
  // هنا نحسب على ما يدخله المستخدم من قيمة خاضعة ويُصرّح بالحد.
  function tradeShares(input) {
    input = input || {};
    var trade = num(input.trade || 0, 'trade');
    var sharesValue = num(input.sharesValue || 0, 'sharesValue');
    var dividends = num(input.dividends || 0, 'dividends');
    var mode = input.sharesMode || 'trading';
    if (['trading', 'investment'].indexOf(mode) < 0) throw new Error('invalid_shares_mode');
    var sharesBase = mode === 'trading' ? sharesValue : dividends;
    var base = trade + sharesBase;
    return { trade: trade, sharesBase: sharesBase, sharesMode: mode, base: base, zakatDue: base * 0.025, rate: 0.025 };
  }


  // ---------- العمر بالهجري وخطة الختمة ----------
  function hijriAge(birth, today) {
    // birth/today: {year,month,day} ميلادي
    var b = gregorianToHijri(birth.year, birth.month, birth.day);
    var t = gregorianToHijri(today.year, today.month, today.day);
    var days = Math.round((Date.UTC(today.year, today.month - 1, today.day) -
      Date.UTC(birth.year, birth.month - 1, birth.day)) / 864e5);
    if (days < 0) throw new Error('birth_in_future');
    var years = t.year - b.year, months = t.month - b.month, d = t.day - b.day;
    if (d < 0) { months--; d += 30; }
    if (months < 0) { years--; months += 12; }
    return { hijriBirth: b, hijriToday: t, years: years, months: months, daysPart: d, totalDays: days };
  }
  // المصحف المدني 604 صفحات و30 جزءاً (طبعة مجمع الملك فهد)؛ الخطة تقسمها على المدة.
  var MUSHAF_PAGES = 604;
  function khatmahPlan(days, donePages) {
    days = Math.floor(Number(days)); donePages = Math.max(0, Math.floor(Number(donePages) || 0));
    if (!(days >= 1 && days <= 3650)) throw new Error('invalid_days');
    if (donePages > MUSHAF_PAGES) donePages = MUSHAF_PAGES;
    var perDay = MUSHAF_PAGES / days;
    var remaining = MUSHAF_PAGES - donePages;
    return { days: days, totalPages: MUSHAF_PAGES, pagesPerDay: perDay,
      juzPerDay: 30 / days, donePages: donePages, remainingPages: remaining,
      percent: donePages / MUSHAF_PAGES * 100,
      daysLeftAtPace: remaining === 0 ? 0 : Math.ceil(remaining / perDay) };
  }


  // ---------- زكاة الأنعام وتحويل العملات وقضاء الصيام والصلاة ----------
  // جداول الأنعام من حديث أنس في كتاب أبي بكر الصديق رضي الله عنهما (رواه البخاري).
  function livestockZakat(kind, count) {
    count = Math.floor(num(count || 0, 'count'));
    if (count > 100000) throw new Error('invalid_count');
    if (kind === 'sheep') {
      if (count < 40) return { due: 'لا زكاة، دون النصاب (40 شاة)' };
      if (count <= 120) return { due: 'شاة واحدة' };
      if (count <= 200) return { due: 'شاتان' };
      if (count <= 300) return { due: 'ثلاث شياه' };
      return { due: Math.floor(count / 100) + ' شياه (شاة عن كل مائة)' };
    }
    if (kind === 'cows') {
      if (count < 30) return { due: 'لا زكاة، دون النصاب (30 بقرة)' };
      if (count < 40) return { due: 'تبيع أو تبيعة (ما أتم سنة)' };
      if (count < 60) return { due: 'مسنة (ما أتمت سنتين)' };
      if (count < 70) return { due: 'تبيعان' };
      var best = null;
      for (var m = 0; m * 40 <= count; m++) {
        var rest = count - m * 40;
        if (rest % 30 === 0) best = { musinna: m, tabi: rest / 30 };
      }
      if (best) return { due: (best.musinna ? best.musinna + ' مسنة ' : '') + (best.tabi ? best.tabi + ' تبيع' : '') + '(في كل ثلاثين تبيع وفي كل أربعين مسنة)' };
      var t = Math.floor(count / 30);
      return { due: 'نحو ' + t + ' تبيع أو ما يعادلها (في كل ثلاثين تبيع وفي كل أربعين مسنة) — راجع مختصاً للعدد الدقيق' };
    }
    if (kind === 'camels') {
      if (count < 5) return { due: 'لا زكاة، دون النصاب (5 إبل)' };
      if (count < 10) return { due: 'شاة واحدة' };
      if (count < 15) return { due: 'شاتان' };
      if (count < 20) return { due: 'ثلاث شياه' };
      if (count < 25) return { due: 'أربع شياه' };
      if (count < 36) return { due: 'بنت مخاض (أتمت سنة) أو ابن لبون عند عدمها' };
      if (count < 46) return { due: 'بنت لبون (أتمت سنتين)' };
      if (count < 61) return { due: 'حقة (أتمت ثلاث سنين)' };
      if (count < 76) return { due: 'جذعة (أتمت أربع سنين)' };
      if (count < 91) return { due: 'بنتا لبون' };
      if (count <= 120) return { due: 'حقتان' };
      return { due: 'في كل أربعين بنت لبون وفي كل خمسين حقة — راجع مختصاً للتركيب الدقيق' };
    }
    throw new Error('invalid_kind');
  }
  function convertMoney(amount, rate) {
    amount = num(amount || 0, 'amount'); rate = num(rate || 0, 'rate');
    if (rate <= 0) throw new Error('rate_required');
    return { amount: amount, rate: rate, result: amount * rate, inverse: amount / rate };
  }
  function qadaPlan(owed, perDay) {
    owed = Math.floor(num(owed || 0, 'owed')); perDay = Math.floor(num(perDay || 1, 'perDay'));
    if (perDay < 1) throw new Error('invalid_per_day');
    return { owed: owed, perDay: perDay, daysNeeded: owed === 0 ? 0 : Math.ceil(owed / perDay) };
  }

  // ---------- حاسبات 1.2.0: نصاب وأسهم وفدية وحمل ومقادير وثلث ليل ----------
  // النصاب: ذهب 85 غراماً خالصاً، فضة 595 غراماً (مائتا درهم) عند جمهور أهل العلم.
  function nisabShares(input) {
    input = input || {};
    var goldPrice = num(input.goldPrice || 0, 'goldPrice');
    var silverPrice = num(input.silverPrice || 0, 'silverPrice');
    var money = num(input.money || 0, 'money');
    var ts = tradeShares({ trade: input.trade || 0, sharesValue: input.sharesValue || 0,
      dividends: input.dividends || 0, sharesMode: input.sharesMode || 'trading' });
    var base = money + ts.base;
    return { goldNisab: goldPrice > 0 ? 85 * goldPrice : null,
      silverNisab: silverPrice > 0 ? 595 * silverPrice : null,
      money: money, tradeBase: ts.base, base: base, zakatDue: base * 0.025, rate: 0.025 };
  }
  // الفدية: إطعام مسكين عن كل يوم (البقرة 184)؛ الكفارة مرتبة (متفق عليه) وإطعامها ستون.
  function fidyahCalc(input) {
    input = input || {};
    var days = Math.floor(num(input.days || 0, 'days'));
    if (days > 36500) throw new Error('invalid_days');
    var cost = num(input.costPerDay || 0, 'costPerDay');
    var kind = input.kind || 'fidyah';
    if (['fidyah', 'kaffarah'].indexOf(kind) < 0) throw new Error('invalid_kind');
    var meals = kind === 'kaffarah' ? 60 : days;
    return { kind: kind, days: days, meals: meals, costPerDay: cost,
      total: cost > 0 ? meals * cost : null };
  }
  // الحمل: قاعدة نيجل 280 يوماً من أول آخر دورة، تقدير إرشادي.
  function pregnancy(input) {
    input = input || {};
    var lmp = new Date(String(input.lmp || '') + 'T00:00:00');
    if (isNaN(lmp)) throw new Error('invalid_lmp');
    var today = input.today ? new Date(input.today) : new Date();
    var due = new Date(lmp.getTime() + 280 * 864e5);
    var elapsed = Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
      Date.UTC(lmp.getFullYear(), lmp.getMonth(), lmp.getDate())) / 864e5);
    if (elapsed < 0 || elapsed > 320) throw new Error('invalid_lmp');
    return { due: due, elapsedDays: elapsed, weeks: Math.floor(elapsed / 7),
      daysPart: elapsed % 7, daysLeft: 280 - elapsed };
  }
  // المقادير: صاع نحو 2.6 كجم طعاماً (يختلف بالنوع)، مد ربعه، وسق 60 صاعاً،
  // دينار 4.25غ ذهباً، درهم 2.975غ فضة، ميل 1.85كم، فرسخ 3 أميال، بريد 4 فراسخ (تقريبات).
  var MEASURES = { sa: ['صاع', 2.6, 'كجم طعاماً تقريباً'], mudd: ['مد', 0.65, 'كجم طعاماً تقريباً'],
    wasq: ['وسق', 156, 'كجم طعاماً تقريباً'], dinar: ['دينار', 4.25, 'غرام ذهباً تقريباً'],
    dirham: ['درهم', 2.975, 'غرام فضة تقريباً'], mile: ['ميل', 1.85, 'كم تقريباً'],
    farsakh: ['فرسخ', 5.55, 'كم تقريباً'], barid: ['بريد', 22.2, 'كم تقريباً'] };
  function measuresConvert(input) {
    input = input || {};
    var value = num(input.value || 0, 'value');
    var m = MEASURES[input.from];
    if (!m) throw new Error('invalid_measure');
    var result = value * m[1];
    return { value: value, from: input.from, unitName: m[0], result: result, resultUnit: m[2],
      text: value + ' ' + m[0] + ' = نحو ' + (Math.round(result * 100) / 100) + ' ' + m[2] +
        ' (تقريب اختلف فيه أهل العلم بحسب النوع والبلد).' };
  }
  // قصر الصلاة: أربعة برد نحو 80-88 كم عند الجمهور، إرشاد لا فتوى.
  function qasrGuide(km) {
    km = num(km || 0, 'km');
    return { km: km, thresholdKm: 80,
      text: km >= 88 ? 'بلغت مسافة القصر عند جمهور أهل العلم (نحو 80-88 كم)، فتقصر الرباعية ركعتين.'
        : km >= 80 ? 'في حدود مسافة القصر المختلف فيها (نحو 80-88 كم)؛ اسأل أهل العلم لحالتك.'
        : 'دون مسافة القصر عند جمهور أهل العلم (نحو 80-88 كم)، فتصلي تماماً.' };
  }
  function thirdNight(maghrib, fajr) {
    function parse(t) { var p = String(t || '').split(':'); var v = Number(p[0]) + Number(p[1]) / 60;
      if (!isFinite(v) || v < 0 || v >= 24) throw new Error('invalid_time'); return v; }
    var mg = parse(maghrib), fj = parse(fajr);
    var night = fj > mg ? fj - mg : fj + 24 - mg;
    if (!(night > 0 && night < 24)) throw new Error('invalid_night');
    var start = fix24(mg + night * 2 / 3);
    return { nightHours: night, startHours: start, startText: formatTime(start) };
  }

  var api = { nisabShares: nisabShares, fidyahCalc: fidyahCalc, pregnancy: pregnancy, measuresConvert: measuresConvert, qasrGuide: qasrGuide, thirdNight: thirdNight, zakat: zakat, livestockZakat: livestockZakat, convertMoney: convertMoney, qadaPlan: qadaPlan, hijriAge: hijriAge, khatmahPlan: khatmahPlan, MUSHAF_PAGES: MUSHAF_PAGES, qiblaBearing: qiblaBearing, bearingName: bearingName, KAABA: KAABA,
    hijriMonth: hijriMonth, HIJRI_EVENTS: HIJRI_EVENTS, inheritance: inheritance, fitr: fitr, tradeShares: tradeShares, gregorianToHijri: gregorianToHijri, hijriToGregorian: hijriToGregorian,
    HIJRI_MONTHS: HIJRI_MONTHS, prayerTimes: prayerTimes, formatTime: formatTime, METHODS: METHODS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.RMTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
