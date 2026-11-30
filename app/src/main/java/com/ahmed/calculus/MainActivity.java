package com.ahmed.calculus;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import com.chaquo.python.PyObject;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;
import java.util.ArrayList;
import java.util.concurrent.*;

public class MainActivity extends Activity {
    private WebView web;
    private WebView printView;
    private static final java.util.Set<String> KINDS = new java.util.HashSet<String>(java.util.Arrays.asList("ovsec","area","base","beam","check","comb","complex","crit","defs","det","diff","equiv","expand","factor","forces","fourier","ftrans","grad","iftrans","ilaplace","implicit","int","inv","iztrans","laplace","live","limit","line","matrix","multi","ode","odesys","plot","plot3d","practice","preview","proj","region","series","settings","simplify","smart","solve","stats","suvat","swap","tangent","taylor","units","vec","vecb","ztrans"));
    private ExecutorService main = Executors.newSingleThreadExecutor();
    private ExecutorService prev = Executors.newSingleThreadExecutor();
    private ExecutorService lv = Executors.newSingleThreadExecutor();

    private static String errJson(String t, String m) {
        return "{\"ok\":false,\"error\":true,\"steps\":[],\"title\":\"" + t + "\",\"result\":\"" + m.replace("\\", " ").replace("\"", "'").replace("\n", " ") + "\",\"check\":\"\"}";
    }

    private void deliver(final int id, String json) {
        final String b64 = Base64.encodeToString(json.getBytes(java.nio.charset.StandardCharsets.UTF_8), Base64.NO_WRAP);
        runOnUiThread(new Runnable() { public void run() {
            web.evaluateJavascript("window.__native_result(" + id + ",'" + b64 + "')", null);
        }});
    }

    public class Bridge {
        @JavascriptInterface
        public void run(final int id, final String kind, final String a, final String b, final String c, final String d) {
            if (!KINDS.contains(kind)) { deliver(id, errJson("عملية غير مسموحة", "النوع غير معروف")); return; }
            final boolean isLive = kind.equals("live");
            final boolean isPreview = kind.equals("preview") || isLive;
            if (!isPreview) { try { Python.getInstance().getModule("api").callAttr("cancel_all"); } catch (Throwable e) { } }
            ExecutorService ex = isLive ? lv : (isPreview ? prev : main);
            final Future<String> f = ex.submit(new Callable<String>() {
                public String call() {
                    try {
                        PyObject api = Python.getInstance().getModule("api");
                        return api.callAttr("run_limited", kind, a, b, c, d, isLive ? 5 : (isPreview ? 7 : 22)).toString();
                    } catch (Throwable e) {
                        return errJson("خطأ داخلي", String.valueOf(e.getMessage()));
                    }
                }
            });
            new Thread(new Runnable() { public void run() {
                try {
                    deliver(id, f.get(isLive ? 7 : (isPreview ? 8 : 25), TimeUnit.SECONDS));
                } catch (TimeoutException t) {
                    f.cancel(true);
                    if (isLive) { lv.shutdownNow(); lv = Executors.newSingleThreadExecutor(); deliver(id, "{\"ok\":false,\"live_skip\":true,\"title\":\"\",\"steps\":[],\"result\":\"\"}"); return; }
                    else if (isPreview) { prev.shutdownNow(); prev = Executors.newSingleThreadExecutor(); }
                    else { main.shutdownNow(); main = Executors.newSingleThreadExecutor(); }
                    deliver(id, errJson("المسألة أخدت وقت طويل", "العملية اتوقفت بعد 25 ثانية. جرّب مسألة أبسط أو حدود أصغر."));
                } catch (Throwable e) {
                    deliver(id, errJson("خطأ داخلي", String.valueOf(e.getMessage())));
                }
            }}).start();
        }

        @JavascriptInterface
        public void cancel() {
            new Thread(new Runnable() { public void run() {
                try { Python.getInstance().getModule("api").callAttr("cancel_all"); } catch (Throwable e) { }
            }}).start();
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() { public void run() {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("calc", text));
                Toast.makeText(MainActivity.this, "تم النسخ", Toast.LENGTH_SHORT).show();
            }});
        }

        @JavascriptInterface
        public void paste() {
            runOnUiThread(new Runnable() { public void run() {
                String t = "", err = "";
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm == null) err = "no-clipboard-service";
                    else if (!cm.hasPrimaryClip()) err = "empty";
                    else {
                        ClipData cd = cm.getPrimaryClip();
                        if (cd == null || cd.getItemCount() == 0) err = "empty";
                        else {
                            CharSequence cs = cd.getItemAt(0).coerceToText(MainActivity.this);
                            if (cs != null) t = cs.toString();
                            if (t.length() == 0) err = "empty";
                        }
                    }
                } catch (Throwable e) { err = "error:" + e.getClass().getSimpleName(); t = ""; }
                if (t.length() > 4000) t = t.substring(0, 4000);
                String b64 = Base64.encodeToString(t.getBytes(java.nio.charset.StandardCharsets.UTF_8), Base64.NO_WRAP);
                web.evaluateJavascript("window.__native_paste('" + b64 + "','" + err + "')", null);
            }});
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() { public void run() {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "مشاركة"));
            }});
        }

        @JavascriptInterface
        public void printHtml(final String html) {
            runOnUiThread(new Runnable() { public void run() {
                try {
                    final WebView pw = new WebView(MainActivity.this);
                    printView = pw;
                    pw.setWebViewClient(new android.webkit.WebViewClient() {
                        @Override public void onPageFinished(WebView v, String url) {
                            try {
                                android.print.PrintManager pm = (android.print.PrintManager) getSystemService(Context.PRINT_SERVICE);
                                pm.print("d-dx-solution", v.createPrintDocumentAdapter("d-dx-solution"), new android.print.PrintAttributes.Builder().build());
                            } catch (Throwable e) { Toast.makeText(MainActivity.this, "PDF error", Toast.LENGTH_SHORT).show(); }
                        }
                    });
                    pw.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "utf-8", null);
                } catch (Throwable e) { Toast.makeText(MainActivity.this, "PDF error", Toast.LENGTH_SHORT).show(); }
            }});
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(new Runnable() { public void run() {
                web.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
            }});
        }

        @JavascriptInterface
        public void speech() {
            runOnUiThread(new Runnable() { public void run() {
                try {
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
                    startActivityForResult(i, 77);
                } catch (Throwable e) {
                    Toast.makeText(MainActivity.this, "الإدخال الصوتي مش متاح على الجهاز ده", Toast.LENGTH_LONG).show();
                }
            }});
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == 77 && res == RESULT_OK && data != null) {
            ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (r != null && !r.isEmpty()) {
                String b64 = Base64.encodeToString(r.get(0).getBytes(java.nio.charset.StandardCharsets.UTF_8), Base64.NO_WRAP);
                web.evaluateJavascript("window.__native_speech('" + b64 + "')", null);
            }
        }
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (!Python.isStarted()) Python.start(new AndroidPlatform(this));
        new Thread(new Runnable() { public void run() { try { Python.getInstance().getModule("api").callAttr("warmup"); } catch (Throwable e) { } } }).start();
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        web.setWebViewClient(new android.webkit.WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, android.webkit.WebResourceRequest r) {
                return !r.getUrl().toString().startsWith("file:///android_asset/");
            }
        });
        web.addJavascriptInterface(new Bridge(), "Native");
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
        new Thread(new Runnable() { public void run() {
            try {
                PyObject api = Python.getInstance().getModule("api");
                String[] warm = {"6x-2=3", "integral x^2*sin(x) dx", "d/dx sin(x)^2", "lim x->0 sin(x)/x", "integral 1/(1+x^2) from 0 to 1"};
                for (String q : warm) api.callAttr("run_limited", "live", q, "", "", "", 20);
            } catch (Throwable e) { }
        }}).start();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){try{return window.__back?window.__back():false}catch(e){return false}})()", new android.webkit.ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                if (!"true".equals(v)) MainActivity.super.onBackPressed();
            }
        });
    }
}
