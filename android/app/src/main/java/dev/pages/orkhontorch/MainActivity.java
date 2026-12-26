package dev.pages.orkhontorch;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Shows The Torch full screen from the copy on the phone (Site), and keeps that copy and the app up to date. */
public class MainActivity extends Activity {
    private static final String TAG = "Torch";
    private static final long CHECK_EVERY = 10 * 60 * 1000;
    private static final int NEEDS_WEBVIEW = 123;   // the first with light-dark(), which the site's colours use

    /** Closes the zoom or the open issue, or goes to the Home screen. Answers true if it did one of these. */
    private static final String GO_BACK =
            "(function(){var r=document.documentElement;"
            + "if(!r.classList.contains('reader-open'))return !!(window.TorchAppBack&&TorchAppBack());"
            + "var z=document.getElementById('rd-zoom');"
            + "if(z&&z.getAttribute('aria-label')==='Exit zoom'){z.click();return true}"
            + "var c=document.getElementById('rd-close');if(!c)return false;c.click();return true})()";

    private static Site site;   // one copy for the whole app, also when Android makes the screen again

    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private FrameLayout root;
    private WebView web;
    private LinearLayout bar;
    private TextView barText;
    private Button barYes;
    private View fullScreen;
    private WebChromeClient.CustomViewCallback fullScreenDone;
    private long checkedAt = -CHECK_EVERY;
    private long goneAt = -20000;
    private boolean checking, toldWebView;
    private int skippedApp;   // "Later" lasts until the app is started again

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (site == null) {
            try {
                site = new Site(getApplicationContext());
            } catch (IOException e) {
                throw new IllegalStateException(e);   // the app's own files can't be read: it is damaged
            }
        }
        fastestScreen();
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bars));
        root.setOnApplyWindowInsetsListener((v, in) -> keepClearOfBars(in));
        setContentView(root);
        makeWeb();
        makeBar();
        if (state == null || web.restoreState(state) == null) load();
    }

    /** Phones with a 90 or 120 Hz screen often run apps at 60: ask for the fastest, at the same resolution. */
    @SuppressWarnings("deprecation")
    private void fastestScreen() {
        Display d = getWindowManager().getDefaultDisplay();
        if (d == null) return;
        Display.Mode now = d.getMode(), best = now;
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight()
                    && m.getRefreshRate() > best.getRefreshRate()) best = m;
        }
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredDisplayModeId = best.getModeId();
        getWindow().setAttributes(p);
    }

    /** New Android versions draw apps under the status bar, so the page is moved out from under it. */
    private WindowInsets keepClearOfBars(WindowInsets in) {
        if (fullScreen != null) {
            root.setPadding(0, 0, 0, 0);
        } else if (Build.VERSION.SDK_INT >= 30) {
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            root.setPadding(i.left, i.top, i.right, i.bottom);
        } else {
            root.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
        }
        return in;
    }

    /* ---------- the page ---------- */

    private void makeWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.torch_red));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        if (Build.VERSION.SDK_INT >= 35) web.setRequestedFrameRate(View.REQUESTED_FRAME_RATE_CATEGORY_HIGH);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "TorchApp");   // only our own pages load here, other addresses open in the browser
        root.addView(web, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    private void load() {
        site.showNewest();
        web.clearCache(true);   // no old scripts next to new pages; everything is on the phone anyway
        web.loadUrl(Sync.SITE);
    }

    private static boolean isOurs(Uri u) {
        return "https".equals(u.getScheme()) && Uri.parse(Sync.SITE).getHost().equals(u.getHost());
    }

    /** What the button in the footer (assets/layer/app.js) can call. */
    private final class Bridge {
        @JavascriptInterface
        public String version() { return BuildConfig.VERSION_NAME; }

        @JavascriptInterface
        public void check() { runOnUiThread(() -> MainActivity.this.check(true)); }
    }

    private static WebResourceResponse answer(String type, InputStream in) {
        WebResourceResponse r = new WebResourceResponse(type, type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null, in);
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", "no-cache");
        r.setResponseHeaders(h);
        return r;
    }

    private static String type(String path) {
        switch (path.substring(path.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "css": return "text/css";
            case "js": return "text/javascript";
            case "json": case "webmanifest": return "application/json";
            case "svg": return "image/svg+xml";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    private WebResourceResponse fromPhone(Uri u) throws IOException {
        String path = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
        if (path.isEmpty()) path = "index.html";
        if (path.startsWith("__app/")) return answer(type(path), getAssets().open("layer/" + path.substring(6)));
        InputStream in = site.open(path);
        if (in == null) return null;   // not in this version: ask the website
        if (path.equals("index.html") || path.equals("js/ink.js") || path.equals("js/snow.js")) {
            String text;
            try (InputStream i = in) {
                text = new String(Site.readAll(i), StandardCharsets.UTF_8);
            }
            if (path.equals("index.html")) {
                text = text.replace("</head>", "<link rel=\"stylesheet\" href=\"/__app/app.css\"></head>")
                        .replace("</body>", "<script src=\"/__app/app.js\"></script></body>");
            } else if (path.equals("js/snow.js")) {
                // On the website a finger has to rest a moment before it picks up snow, because it may be scrolling.
                // Where the app has nothing to scroll, it picks up at once. If the line changes, the short wait is back.
                text = text.replace("grab(from), 170)", "grab(from), document.documentElement.classList.contains(\"still\") ? 0 : 170)");
            } else {
                // The website draws the resting flame at half speed to save work in the browser. Here it gets every frame.
                // If that line ever changes this does nothing, and the flame moves as on the website.
                text = text.replace("level > 1 ? 3 : 2", "level > 1 ? 2 : 1");
            }
            in = new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8));
        }
        return answer(type(path), in);
    }

    private WebResourceResponse font(WebResourceRequest r) throws IOException {
        String url = r.getUrl().toString();
        InputStream in = site.openExternal(url);
        if (in == null) {
            HttpURLConnection c = Sync.connect(url);
            String agent = r.getRequestHeaders().get("User-Agent");
            if (agent != null) c.setRequestProperty("User-Agent", agent);
            in = site.saveExternal(url, Sync.get(c));
        }
        return answer("fonts.googleapis.com".equals(r.getUrl().getHost()) ? "text/css" : "font/woff2", in);
    }

    /* ---------- updates ---------- */

    /** Looks for new pages and a new app. asked: the person pressed the button, so say how it went. */
    private void check(boolean asked) {
        if (checking) return;
        if (!asked && SystemClock.elapsedRealtime() - checkedAt < CHECK_EVERY) return;
        checking = true;
        if (asked) say("checking");
        work.execute(() -> {
            boolean fresh = false, failed = false;
            AppUpdate app = null;
            try {
                fresh = Sync.run(site);
            } catch (IOException e) {
                failed = true;
                fresh = site.waiting();
                Log.w(TAG, "website check: " + e);
            }
            try {
                app = AppUpdate.find();
            } catch (IOException e) {
                Log.w(TAG, "app check: " + e);
            }
            final boolean isNew = fresh, bad = failed;
            final AppUpdate newApp = app;
            runOnUiThread(() -> {
                checking = false;
                if (isDestroyed()) return;
                if (!bad) checkedAt = SystemClock.elapsedRealtime();
                if (asked) say(isNew || newApp != null ? "new" : bad ? "failed" : "same");
                // The pages first: they matter more, and the app is offered again at the next check.
                if (isNew) offer(R.string.new_content, () -> { hideBar(); load(); }, null);
                else if (newApp != null && (asked || newApp.code != skippedApp)) offer(R.string.new_app, () -> installApp(newApp), () -> skippedApp = newApp.code);
                else if (!asked) oldWebView();
            });
        });
    }

    private void say(String state) {
        web.evaluateJavascript("window.TorchAppSays&&TorchAppSays('" + state + "')", null);
    }

    private void installApp(AppUpdate app) {
        barYes.setEnabled(false);
        work.execute(() -> {
            try {
                app.install(getApplicationContext(), percent -> runOnUiThread(() -> barText.setText(getString(R.string.downloading, percent))));
                runOnUiThread(this::hideBar);
            } catch (IOException | RuntimeException e) {
                Log.w(TAG, "app update: " + e);
                runOnUiThread(() -> offer(R.string.app_failed, () -> installApp(app), null));
            }
        });
    }

    /** The site's colours need a WebView from 2024 or later. Google Play keeps it current on most phones. */
    private void oldWebView() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        if (toldWebView || p == null || p.versionName == null) return;
        try {
            if (Integer.parseInt(p.versionName.split("\\.")[0]) >= NEEDS_WEBVIEW) return;
        } catch (NumberFormatException e) {
            return;
        }
        toldWebView = true;
        offer(R.string.old_webview, () -> {
            hideBar();
            open(Uri.parse("https://play.google.com/store/apps/details?id=" + p.packageName));
        }, null);
    }

    private int dp(float n) { return Math.round(n * getResources().getDisplayMetrics().density); }

    private void makeBar() {
        bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(dp(18), dp(8), dp(8), dp(8));
        GradientDrawable paper = new GradientDrawable();
        paper.setColor(getColor(R.color.paper));
        paper.setCornerRadius(dp(16));
        bar.setBackground(paper);
        bar.setElevation(dp(8));
        bar.setClickable(true);
        barText = new TextView(this);
        barText.setTextColor(getColor(R.color.bars));
        barText.setTextSize(15);
        barText.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        bar.addView(barText, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        Button later = new Button(this, null, android.R.attr.borderlessButtonStyle);
        later.setId(android.R.id.button2);
        later.setText(R.string.later);
        barYes = new Button(this);
        barYes.setText(R.string.update);
        barYes.setTextColor(getColor(R.color.paper));
        barYes.setBackgroundTintList(ColorStateList.valueOf(getColor(R.color.torch_red)));
        for (Button b : new Button[]{later, barYes}) {
            b.setAllCaps(false);
            b.setTextSize(15);
            b.setMinWidth(0);
            b.setMinimumWidth(0);
            b.setPadding(dp(14), 0, dp(14), 0);
            bar.addView(b, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(52)));
        }
        later.setTextColor(getColor(R.color.bars));
        FrameLayout.LayoutParams at = new FrameLayout.LayoutParams(Math.min(dp(480), getResources().getDisplayMetrics().widthPixels - dp(24)),
                ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        at.bottomMargin = dp(76);   // above the bar with the screens
        bar.setVisibility(View.GONE);
        root.addView(bar, at);
    }

    private void offer(int text, Runnable yes, Runnable no) {
        if (isDestroyed()) return;
        barText.setText(text);
        barYes.setEnabled(true);
        barYes.setOnClickListener(v -> yes.run());
        bar.findViewById(android.R.id.button2).setOnClickListener(v -> {
            hideBar();
            if (no != null) no.run();
        });
        if (bar.getVisibility() == View.VISIBLE) return;
        bar.setVisibility(View.VISIBLE);
        bar.setTranslationY(dp(120));
        bar.animate().translationY(0).setDuration(320).withEndAction(null).start();
    }

    private void hideBar() {
        bar.animate().translationY(dp(160)).setDuration(220).withEndAction(() -> bar.setVisibility(View.GONE)).start();
    }

    /* ---------- the screen's life ---------- */

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (fullScreen != null) {
            leaveFullScreen();
            return;
        }
        web.evaluateJavascript(GO_BACK, closed -> {
            if ("true".equals(closed)) return;
            if (web.canGoBack()) web.goBack();
            else moveTaskToBack(true);
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        check(false);
    }

    @Override
    protected void onDestroy() {
        work.shutdown();
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    private void showBars(boolean show) {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (show) c.show(WindowInsets.Type.systemBars());
            else c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(show ? View.SYSTEM_UI_FLAG_VISIBLE
                    : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    private void leaveFullScreen() {
        if (fullScreen == null) return;
        root.removeView(fullScreen);
        fullScreen = null;
        web.setVisibility(View.VISIBLE);
        showBars(true);
        root.requestApplyInsets();
        fullScreenDone.onCustomViewHidden();
        fullScreenDone = null;
    }

    private void open(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            Log.w(TAG, "no app for " + u.getScheme());
        }
    }

    private final class Chrome extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback done) {
            if (fullScreen != null) {
                done.onCustomViewHidden();
                return;
            }
            fullScreen = view;
            fullScreenDone = done;
            view.setBackgroundColor(Color.BLACK);
            root.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            web.setVisibility(View.INVISIBLE);
            showBars(false);
            root.requestApplyInsets();
        }

        @Override
        public void onHideCustomView() { leaveFullScreen(); }
    }

    private final class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String host = u.getHost();
            try {
                if (!"GET".equals(r.getMethod())) return null;
                if (isOurs(u)) return fromPhone(u);
                if ("fonts.googleapis.com".equals(host) || "fonts.gstatic.com".equals(host)) return font(r);
            } catch (IOException e) {
                Log.w(TAG, u.getPath() + ": " + e);
            }
            return null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (isOurs(r.getUrl())) return false;
            open(r.getUrl());   // email addresses and other websites open in their own apps
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Android closed the page to free memory: start it again instead of crashing. If that keeps happening, give up.
            leaveFullScreen();
            root.removeView(web);
            web.destroy();
            makeWeb();
            long now = SystemClock.elapsedRealtime();
            boolean again = now - goneAt < 20000;
            goneAt = now;
            if (again) {
                finish();
                return true;
            }
            load();
            return true;
        }
    }
}
