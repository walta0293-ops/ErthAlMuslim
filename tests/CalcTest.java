import com.erth.almuslim.Calc;
import com.erth.almuslim.Content;
import com.erth.almuslim.Extra;

public class CalcTest {
    static int pass = 0, fail = 0;
    static void check(String name, boolean ok) {
        System.out.println((ok ? "PASS " : "FAIL ") + name);
        if (ok) pass++; else fail++;
    }
    public static void main(String[] args) {
        // Zakat: nisab 85*100=8500; 10000 -> 250; below nisab -> 0
        check("zakat above nisab", Math.abs(Calc.zakatMoney(10000, 100) - 250) < 0.001);
        check("zakat below nisab", Calc.zakatMoney(8000, 100) == 0);
        check("fitr", Calc.zakatFitr(4, 1500) == 6000);
        // Hijri roundtrip + known: 2026-12-24 -> 1448-07-15 approx (arithmetic)
        int[] h = Calc.gregorianToHijri(2026, 12, 24);
        System.out.println("2026-12-24 hijri = " + h[0] + "-" + h[1] + "-" + h[2]);
        check("hijri year 1448", h[0] == 1448);
        int[] g = Calc.hijriToGregorian(h[0], h[1], h[2]);
        check("hijri roundtrip", g[0] == 2026 && g[1] == 12 && Math.abs(g[2] - 24) <= 1);
        // Qibla from Sanaa ~ north-west (~335-345)
        double q = Calc.qiblaBearing(15.3694, 44.1910);
        System.out.println("qibla Sanaa = " + q);
        check("qibla Sanaa NW", q > 320 && q < 355);
        // Prayer Sanaa 2026-12-24 tz+3: order and sane ranges
        double[] t = Calc.prayerTimes(2026, 12, 24, 15.3694, 44.1910, 3);
        String[] n = {"Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"};
        for (int i = 0; i < 6; i++) System.out.println(n[i] + " " + Calc.fmtTime(t[i]));
        check("prayer order", t[0] < t[1] && t[1] < t[2] && t[2] < t[3] && t[3] < t[4] && t[4] < t[5]);
        check("maghrib ~17:45-18:15", t[4] > 17.5 * 60 && t[4] < 18.4 * 60);
        // Sadeem
        check("sadeem adhkar", Calc.sadeemRoute("أريد أذكار الصباح").equals("adhkar"));
        check("sadeem fatwa blocked", Calc.sadeemRoute("هل هذا حلال أم حرام؟").equals("fatwa"));
        check("sadeem unknown", Calc.sadeemRoute("مرحبا").isEmpty());
        // Content integrity
        check("names 99", Content.NAMES_99.length == 99);
        check("sections > 90", Content.SECTIONS.length > 90);
        System.out.println("sections=" + Content.SECTIONS.length);
        check("topics 6", Extra.TOPICS.length == 6);
        check("extra surahs >= 10", Extra.SURAHS_EXTRA.length >= 10);
        check("nawawi 10", Extra.NAWAWI.length == 10);
        check("sadeem travel", Calc.sadeemRoute("أحكام السفر").equals("sick-travel-prayer"));
        System.out.println("RESULT pass=" + pass + " fail=" + fail);
        if (fail > 0) System.exit(1);
    }
}
