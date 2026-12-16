package com.aliabdennacer.pianoteacher;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity implements MidiLink.Listener {
    private static final int PICK = 1, SAVE = 2, NOTIFY = 3;
    private WebView web;
    private MidiLink midi;
    private ValueCallback<Uri[]> picking;
    private String saving;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        midi = new MidiLink(this, this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.felt));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(i, PICK); } catch (RuntimeException e) { picking = null; return false; }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/www/index.html");
        hideBars();
    }

    @Override protected void onStart() { super.onStart(); midi.start(); }
    @Override protected void onStop() { js("window.appPause&&appPause()"); midi.stop(); super.onStop(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) hideBars(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.appBack?appBack():false", r -> { if (!"true".equals(r)) finish(); });
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    private void js(String code) { web.evaluateJavascript(code, null); }

    @Override public void onNote(int status, int note, int velocity, long timeNanos) {
        runOnUiThread(() -> {
            double age = Math.max(0, (System.nanoTime() - timeNanos) / 1e6);
            js("window.midiIn&&midiIn(" + status + "," + note + "," + velocity + "," + age + ")");
        });
    }

    @Override public void onConnection(String name) {
        js("window.midiState&&midiState(" + org.json.JSONObject.quote(name) + ")");
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == PICK && picking != null) {
            picking.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picking = null;
        } else if (request == SAVE && saving != null) {
            String text = saving;
            saving = null;
            if (uri == null) return;
            boolean ok = false;
            try (OutputStream o = getContentResolver().openOutputStream(uri)) {
                if (o != null) { o.write(text.getBytes(StandardCharsets.UTF_8)); ok = true; }
            } catch (Exception ignored) { }
            js("window.appSaved&&appSaved(" + ok + ")");
        }
    }

    @Override public void onRequestPermissionsResult(int request, String[] names, int[] results) {
        super.onRequestPermissionsResult(request, names, results);
        if (request != NOTIFY) return;
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (!ok) Reminder.set(this, false, 20, 0);
        js("window.appNotify&&appNotify(" + ok + ")");
    }

    /** What the app's screens can ask Android to do. */
    private final class Bridge {
        @JavascriptInterface public boolean midiSupported() { return midi.supported(); }
        @JavascriptInterface public String midiName() { return midi.name(); }
        @JavascriptInterface public void rescan() { runOnUiThread(() -> midi.scan()); }
        @JavascriptInterface public void send(int status, int d1, int d2) { midi.send(status, d1, d2); }
        @JavascriptInterface public String load() {
            return getSharedPreferences("progress", Context.MODE_PRIVATE).getString("state", "");
        }
        @JavascriptInterface public void save(String json) {
            getSharedPreferences("progress", Context.MODE_PRIVATE).edit().putString("state", json).apply();
        }
        @JavascriptInterface public void status(String json) {
            Status.save(MainActivity.this, json);
            StreakWidget.refresh(MainActivity.this);
        }
        @JavascriptInterface public void remind(boolean on, int hour, int minute) {
            runOnUiThread(() -> {
                Reminder.set(MainActivity.this, on, hour, minute);
                if (on && Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFY);
                }
            });
        }
        @JavascriptInterface public void export(String fileName, String text) {
            runOnUiThread(() -> {
                saving = text;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, fileName);
                try { startActivityForResult(i, SAVE); } catch (RuntimeException e) { saving = null; js("window.appSaved&&appSaved(false)"); }
            });
        }
    }
}
