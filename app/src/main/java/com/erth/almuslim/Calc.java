package com.erth.almuslim;

import java.util.Calendar;

/** Pure calculations: zakat, hijri conversion, prayer times, qibla, sadeem routing. No Android deps (unit-testable on JVM). */
public final class Calc {
    private Calc() {}

    // ---------- Zakat ----------
    /** Money zakat 2.5% if at/above nisab (85g gold value). Returns 0 below nisab. */
    public static double zakatMoney(double amount, double goldGramPrice) {
        double nisab = 85.0 * goldGramPrice;
        if (amount < nisab || amount <= 0) return 0.0;
        return amount * 0.025;
    }
    public static double nisabValue(double goldGramPrice) { return 85.0 * goldGramPrice; }
    /** Zakat al-fitr: per person amount of staple food value. */
    public static double zakatFitr(int persons, double perPersonValue) {
        return Math.max(0, persons) * Math.max(0, perPersonValue);
    }

    // ---------- Hijri (arithmetic/Kuwaiti algorithm, may differ ±1 day from sighting) ----------
    public static int[] gregorianToHijri(int y, int m, int d) {
        long jd = gregorianToJd(y, m, d);
        long l = jd - 1948440 + 10632;
        long n = (l - 1) / 10631;
        l = l - 10631 * n + 354;
        long j = ((10985 - l) / 5316) * ((50 * l) / 17719) + (l / 5670) * ((43 * l) / 15238);
        l = l - ((30 - j) / 15) * ((17719 * j) / 50) - (j / 16) * ((15238 * j) / 43) + 29;
        int month = (int) ((24 * l) / 709);
        int day = (int) (l - (709 * month) / 24);
        int year = (int) (30 * n + j - 30);
        return new int[]{year, month, day};
    }
    public static int[] hijriToGregorian(int hy, int hm, int hd) {
        long jd = (long) ((11 * hy + 3) / 30) + 354L * hy + 30L * hm - (hm - 1) / 2 + hd + 1948440 - 385;
        return jdToGregorian(jd);
    }
    static long gregorianToJd(int y, int m, int d) {
        int a = (14 - m) / 12, yy = y + 4800 - a, mm = m + 12 * a - 3;
        return d + (153L * mm + 2) / 5 + 365L * yy + yy / 4 - yy / 100 + yy / 400 - 32045;
    }
    static int[] jdToGregorian(long jd) {
        long a = jd + 32044;
        long b = (4 * a + 3) / 146097, c = a - (146097 * b) / 4;
        long dd = (4 * c + 3) / 1461, e = c - (1461 * dd) / 4;
        long mm = (5 * e + 2) / 153;
        int day = (int) (e - (153 * mm + 2) / 5 + 1);
        int month = (int) (mm + 3 - 12 * (mm / 10));
        int year = (int) (100 * b + dd - 4800 + mm / 10);
        return new int[]{year, month, day};
    }
    public static final String[] HIJRI_MONTHS = {"محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"};

    // ---------- Qibla ----------
    /** Bearing degrees clockwise from true north to Kaaba (21.4225, 39.8262). */
    public static double qiblaBearing(double lat, double lon) {
        double phi1 = Math.toRadians(lat), dLon = Math.toRadians(39.8262 - lon);
        double phi2 = Math.toRadians(21.4225);
        double y = Math.sin(dLon);
        double x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLon);
        double brg = Math.toDegrees(Math.atan2(y, x));
        return (brg + 360) % 360;
    }

    // ---------- Prayer times (solar position, MWL angles Fajr 18 / Isha 17, Asr factor 1) ----------
    /** Returns minutes-from-midnight local: Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha. NaN if sun never reaches angle. */
    public static double[] prayerTimes(int year, int month, int day, double lat, double lon, double tzHours) {
        double jd = gregorianToJd(year, month, day) - 0.5 + 12.0 / 24.0; // noon UT approx
        double d = jd - 2451545.0;
        double g = norm360(357.529 + 0.98560028 * d);
        double q = norm360(280.459 + 0.98564736 * d);
        double L = norm360(q + 1.915 * Math.sin(Math.toRadians(g)) + 0.020 * Math.sin(Math.toRadians(2 * g)));
        double e = 23.439 - 0.00000036 * d;
        double ra = Math.toDegrees(Math.atan2(Math.cos(Math.toRadians(e)) * Math.sin(Math.toRadians(L)), Math.cos(Math.toRadians(L)))) / 15.0;
        ra = (ra + 24) % 24;
        double decl = Math.toDegrees(Math.asin(Math.sin(Math.toRadians(e)) * Math.sin(Math.toRadians(L))));
        double eqt = q / 15.0 - ra;
        if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
        double noon = 12 + tzHours - lon / 15.0 - eqt;
        double[] out = new double[6];
        out[2] = noon * 60;
        out[1] = (noon - hourAngle(lat, decl, -0.833)) * 60;
        out[4] = (noon + hourAngle(lat, decl, -0.833)) * 60;
        out[0] = (noon - hourAngle(lat, decl, -18)) * 60;
        out[5] = (noon + hourAngle(lat, decl, -17)) * 60;
        double asrAlt = Math.toDegrees(Math.atan(1.0 / (1.0 + Math.tan(Math.toRadians(Math.abs(lat - decl))))));
        out[3] = (noon + hourAngle(lat, decl, asrAlt)) * 60;
        return out;
    }
    private static double hourAngle(double lat, double decl, double altDeg) {
        double cosH = (Math.sin(Math.toRadians(altDeg)) - Math.sin(Math.toRadians(lat)) * Math.sin(Math.toRadians(decl)))
                / (Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(decl)));
        if (cosH < -1 || cosH > 1) return Double.NaN;
        return Math.toDegrees(Math.acos(cosH)) / 15.0;
    }
    private static double norm360(double v) { v %= 360; return v < 0 ? v + 360 : v; }
    public static String fmtTime(double minutes) {
        if (Double.isNaN(minutes)) return "--:--";
        int t = (int) Math.round(minutes);
        t = ((t % 1440) + 1440) % 1440;
        int h = t / 60, m = t % 60;
        String ap = h < 12 ? "ص" : "م";
        int h12 = h % 12; if (h12 == 0) h12 = 12;
        return h12 + ":" + String.format("%02d", m) + " " + ap;
    }

    // ---------- Sadeem routing (offline, documented guidance only, no fatwa) ----------
    public static final int ROUTE_NONE = 0, ROUTE_FATWA = 1;
    /** Returns section key to open, or "fatwa" / "" . Keyword routing only; never generates religious rulings. */
    public static String sadeemRoute(String text) {
        if (text == null) return "";
        String t = text.trim();
        String[] fatwaHints = {"حلال", "حرام", "يجوز", "حكم", "فتوى", "أفتني", "افتوني", "طلاق", "ميراثي", "ورثت"};
        for (String h : fatwaHints) if (t.contains(h)) return "fatwa";
        String[][] map = {
            {"مصحف", "mushaf"}, {"قرآن", "mushaf"}, {"سورة", "mushaf"}, {"تلاوة", "recitations"},
            {"أذكار", "adhkar"}, {"ذكر", "adhkar"}, {"دعاء", "duas"}, {"أدعية", "duas"},
            {"صلاة", "prayer"}, {"مواقيت", "prayer"}, {"أذان", "prayer"}, {"قبلة", "qibla"},
            {"زكاة", "zakat"}, {"فطر", "fitr"}, {"تسبيح", "tasbih"}, {"سبحة", "tasbih"},
            {"هجري", "calendar"}, {"تقويم", "calendar"}, {"تاريخ", "calendar"},
            {"أسماء الله", "names"}, {"ختمة", "khatmah"}, {"بحث", "search"},
            {"سفر", "sick-travel-prayer"}, {"مواريث", "inheritance"}, {"جنازة", "janazah"},
            {"سيرة", "seerah"}, {"نووية", "nawawi"}, {"مسابقة", "quiz"}, {"مفضلة", "mushaf"},
            {"موضوعات", "seerah"}, {"قواعد فقهية", "seerah"}, {"دين", "debt-calc"},
        };
        for (String[] kv : map) if (t.contains(kv[0])) return kv[1];
        return "";
    }

    public static int[] todayHijri() {
        Calendar c = Calendar.getInstance();
        return gregorianToHijri(c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }
}
