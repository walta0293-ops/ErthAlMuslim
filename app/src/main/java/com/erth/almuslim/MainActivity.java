package com.erth.almuslim;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.GeolocationPermissions;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * إرث المسلم — مرآة الموقع داخل التطبيق.
 * كل صفحات الموقع العامة وأصولها مضمّنة في assets/site وتُخدم محليا على
 * نطاق الموقع نفسه، فتعمل الواجهة والمحتوى دون نت ودون تنزيل محتوى.
 * طلبات /api/ وحدها تمر إلى الشبكة عند الاتصال (حساب/سديم الخادمي/مزامنة)،
 * وعند الاتصال تُفحص نسخة الموقع وتُحدّث طبقة overlay دون إعادة تثبيت.
 */
public class MainActivity extends Activity {
    static final String HOST = "erth-almuslim-production.up.railway.app";
    static final String BASE = "https://" + HOST;
    WebView web;
    ValueCallback<Uri[]> fileCallback;
    File overlay;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        overlay = new File(getFilesDir(), "overlay");
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setGeolocationEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();
                String path = u.getPath();
                // مضمّن دون نت: تفسير quranenc وصفحات المصحف من المرايا
                if ("quranenc.com".equals(u.getHost()) && path != null
                        && path.startsWith("/api/v1/translation/sura/arabic_moyassar/")) {
                    String n = path.substring(path.lastIndexOf('/') + 1);
                    InputStream in = openLocal("/external/quranenc/arabic_moyassar/" + n + ".json");
                    if (in != null) {
                        Map<String, String> h = new HashMap<>();
                        h.put("Access-Control-Allow-Origin", "*");
                        return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, in);
                    }
                    return null;
                }
                if (path != null && path.matches(".*/(light|dark)/p\\d+\\.png")
                        && !HOST.equals(u.getHost())) {
                    String theme = path.contains("/dark/") ? "dark" : "light";
                    String file = path.substring(path.lastIndexOf('/') + 1).replace(".png", ".webp");
                    InputStream in = openLocal("/mushaf-pages/" + theme + "/" + file);
                    if (in != null) return new WebResourceResponse("image/webp", null, in);
                    return null;
                }
                // تلاوة العفاسي مضمّنة Opus دون نت
                if ("cdn.islamic.network".equals(u.getHost()) && path != null
                        && path.matches("/quran/audio/128/ar\\.alafasy/\\d+\\.mp3")) {
                    String file = path.substring(path.lastIndexOf('/') + 1).replace(".mp3", ".opus");
                    InputStream in = openLocal("/external/audio/alafasy/" + file);
                    if (in != null) {
                        Map<String, String> h = new HashMap<>();
                        h.put("Access-Control-Allow-Origin", "*");
                        return new WebResourceResponse("audio/ogg", null, 200, "OK", h, in);
                    }
                    return null;
                }
                // حصن المسلم مضمّن دون نت
                if ("hisnmuslim.com".equals(u.getHost()) && path != null
                        && path.matches("/api/ar/\\d+\\.json")) {
                    String file = path.substring(path.lastIndexOf('/') + 1);
                    InputStream in = openLocal("/external/hisnmuslim/" + file);
                    if (in != null) {
                        Map<String, String> h = new HashMap<>();
                        h.put("Access-Control-Allow-Origin", "*");
                        return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, in);
                    }
                    return null;
                }
                if (!HOST.equals(u.getHost())) return null;
                if (path == null || path.equals("/")) path = "/index.html";
                if (path.startsWith("/api/")) return null; // خادمي بطبيعته: شبكة عند الاتصال
                if (u.getQuery() != null && u.getQuery().contains("appcheck")) return null;
                // صفحات المصحف المطبوع 604 مضمّنة WebP بثيميها الفاتح والليلي الأصليين
                if (path.matches("/mushaf-pages/(light|dark)/p\\d+\\.png")) {
                    String theme = path.contains("/dark/") ? "dark" : "light";
                    String file = path.substring(path.lastIndexOf('/') + 1).replace(".png", ".webp");
                    InputStream pin = openLocal("/mushaf-pages/" + theme + "/" + file);
                    if (pin != null) return new WebResourceResponse("image/webp", null, pin);
                }
                InputStream in = openLocal(path);
                if (in == null) {
                    if (path.endsWith(".html")) {
                        String html = "<!doctype html><html lang=ar dir=rtl><meta charset=utf-8>"
                            + "<body style='font-family:sans-serif;text-align:center;padding:40px'>"
                            + "<h2>هذه الصفحة تحتاج اتصالا</h2><p>بقية الموقع يعمل دون نت داخل التطبيق.</p>"
                            + "<p><a href='/index.html'>الرئيسية</a></p></body></html>";
                        return new WebResourceResponse("text/html", "utf-8",
                            new ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8)));
                    }
                    return null; // أصل غير مضمّن: يُجلب عند الاتصال (تلاوة باختيار المستخدم مثلا)
                }
                if (path.endsWith(".html")) {
                    try {
                        String html = new String(in.readAllBytes(), StandardCharsets.UTF_8);
                        if (!html.contains("app-fixes.css"))
                            html = html.replace("</head>", "<link rel=stylesheet href=/assets/app-fixes.css></head>");
                        if (!html.contains("app-fixes.js"))
                            html = html.replace("</body>", "<script src=/assets/app-fixes.js></script></body>");
                        in = new ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8));
                    } catch (Exception ignored) {}
                }
                Map<String, String> h = new HashMap<>();
                h.put("Access-Control-Allow-Origin", "*");
                h.put("Cache-Control", "no-cache");
                return new WebResourceResponse(mime(path), charset(path), 200, "OK", h, in);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION}, 7);
                cb.invoke(origin, true, false);
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                fileCallback = cb;
                Intent i = p.createIntent();
                try { startActivityForResult(i, 9); return true; }
                catch (Exception e) { fileCallback = null; return false; }
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
        });
        setContentView(web);
        if (b != null) web.restoreState(b); else web.loadUrl(BASE + "/");
        syncInBackground();
    }

    InputStream openLocal(String path) {
        try {
            File f = new File(overlay, path);
            if (f.isFile()) return new FileInputStream(f);
        } catch (Exception ignored) {}
        try { return getAssets().open("site" + path); }
        catch (Exception e) { return null; }
    }

    String mime(String path) {
        String ext = MimeTypeMap.getFileExtensionFromUrl(path);
        String m = ext == null ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext.toLowerCase());
        if (m != null) return m;
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".ttf")) return "font/ttf";
        if (path.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }
    String charset(String path) {
        return path.matches(".*\\.(html|css|js|json|xml|txt|svg|webmanifest)$") ? "utf-8" : null;
    }

    /** مزامنة: عند الاتصال قارن نسخة updates.html، وإن جدّت حدّث overlay من الموقع. */
    void syncInBackground() {
        new Thread(() -> {
            try {
                String remote = fetchText(BASE + "/updates.html?appcheck=" + System.currentTimeMillis());
                if (remote == null) return;
                String rv = versionOf(remote);
                String lv = versionOf(readLocalText("/updates.html"));
                if (rv == null || rv.equals(lv)) return;
                Set<String> paths = new LinkedHashSet<>();
                String sw = fetchText(BASE + "/sw.js?appcheck=" + System.currentTimeMillis());
                if (sw != null) {
                    Matcher m = Pattern.compile("'(/[^']+)'").matcher(sw);
                    while (m.find()) paths.add(m.group(1).split("\\?")[0]);
                }
                String sm = fetchText(BASE + "/sitemap.xml?appcheck=" + System.currentTimeMillis());
                if (sm != null) {
                    Matcher m = Pattern.compile("<loc>https://" + HOST + "(/[^<]*)</loc>").matcher(sm);
                    while (m.find()) paths.add(m.group(1).isEmpty() ? "/index.html" : m.group(1));
                }
                paths.add("/index.html"); paths.add("/updates.html"); paths.add("/sw.js");
                int done = 0;
                for (String p : paths) {
                    if (p.startsWith("/api/") || p.startsWith("/admin")) continue;
                    if (p.equals("/")) p = "/index.html";
                    byte[] data = fetchBytes(BASE + p + "?appcheck=" + System.currentTimeMillis());
                    if (data == null || data.length == 0 || data.length > 20_000_000) continue;
                    File out = new File(overlay, p);
                    if (out.getParentFile() != null) out.getParentFile().mkdirs();
                    try (FileOutputStream fos = new FileOutputStream(out)) { fos.write(data); }
                    done++;
                }
                if (done > 0) runOnUiThread(() -> {
                    Toast.makeText(this, "حُدّث محتوى التطبيق من الموقع إلى " + rv, Toast.LENGTH_LONG).show();
                    web.reload();
                });
            } catch (Exception ignored) {}
        }).start();
    }
    String versionOf(String html) {
        if (html == null) return null;
        Matcher m = Pattern.compile("1\\.5\\.\\d+").matcher(html);
        return m.find() ? m.group() : null;
    }
    String readLocalText(String path) {
        try (InputStream in = openLocal(path)) {
            if (in == null) return null;
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (Exception e) { return null; }
    }
    String fetchText(String url) {
        byte[] d = fetchBytes(url);
        return d == null ? null : new String(d, StandardCharsets.UTF_8);
    }
    byte[] fetchBytes(String url) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(8000); c.setReadTimeout(15000);
            c.setRequestProperty("User-Agent", "ErthAlMuslimApp/1.0");
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) { return in.readAllBytes(); }
        } catch (Exception e) { return null; }
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == 9 && fileCallback != null) {
            Uri[] uris = null;
            if (res == RESULT_OK && data != null && data.getData() != null) uris = new Uri[]{data.getData()};
            fileCallback.onReceiveValue(uris);
            fileCallback = null;
        }
    }
    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }
    @Override protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}
