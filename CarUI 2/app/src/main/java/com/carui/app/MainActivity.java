package com.carui.app;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.content.ComponentName;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.audiofx.AudioEffect;
import android.media.audiofx.Visualizer;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> filePick;
    private volatile float speedKmh = -1;
    private Visualizer visualizer;
    private volatile boolean visualizerFailed = false;

    // Speed Link: phone sends GPS speed to the car box on the same hotspot
    private static final int PORT = 45454;
    private volatile float linkSpeed = -1;
    private volatile long linkTime = 0;
    private volatile boolean sending = false;
    private DatagramSocket listener;
    private final ExecutorService netExecutor = Executors.newSingleThreadExecutor();

    // Caches to prevent RAM overflow & repeated bitmap decoding
    private static volatile String cachedAppsJson = null;
    private static final Object appsLock = new Object();
    private String lastCoverKey = "";
    private String lastCoverBase64 = "";

    private final LocationListener gps = new LocationListener() {
        @Override public void onLocationChanged(Location l) {
            try {
                speedKmh = l.hasSpeed() ? l.getSpeed() * 3.6f : 0;
                if (sending) send(speedKmh);
            } catch (Throwable ignored) { }
        }
        @Override public void onStatusChanged(String p, int s, Bundle e) { }
        @Override public void onProviderEnabled(String p) { }
        @Override public void onProviderDisabled(String p) { speedKmh = -1; }
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.addJavascriptInterface(new Bridge(), "Android");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                try {
                    if (web != null) {
                        web.loadUrl("file:///android_asset/index.html");
                    }
                } catch (Throwable ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (filePick != null) filePick.onReceiveValue(null);
                filePick = cb;
                try {
                    startActivityForResult(p.createIntent(), 1);
                } catch (Throwable e) {
                    filePick = null;
                    return false;
                }
                return true;
            }
        });

        if (cachedAppsJson == null) cachedAppsJson = readApps();
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
        if (hasGps()) startGps();
        listen();
    }

    private void listen() {
        new Thread(new Runnable() {
            public void run() {
                try {
                    listener = new DatagramSocket(PORT);
                    byte[] buf = new byte[64];
                    while (!Thread.currentThread().isInterrupted()) {
                        DatagramPacket p = new DatagramPacket(buf, buf.length);
                        listener.receive(p);
                        String m = new String(p.getData(), 0, p.getLength(), "UTF-8");
                        if (!sending && m.startsWith("CARUI:")) {
                            try {
                                linkSpeed = Float.parseFloat(m.substring(6));
                                linkTime = System.currentTimeMillis();
                            } catch (NumberFormatException ignored) { }
                        }
                    }
                } catch (Throwable ignored) { }
            }
        }).start();
    }

    private void send(final float kmh) {
        if (netExecutor.isShutdown()) return;
        netExecutor.execute(new Runnable() {
            public void run() {
                try (DatagramSocket s = new DatagramSocket()) {
                    s.setBroadcast(true);
                    byte[] b = ("CARUI:" + kmh).getBytes("UTF-8");
                    for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                        for (InterfaceAddress a : n.getInterfaceAddresses()) {
                            InetAddress to = a.getBroadcast();
                            if (to != null) s.send(new DatagramPacket(b, b.length, to, PORT));
                        }
                    }
                } catch (Throwable ignored) { }
            }
        });
    }

    @Override
    protected void onDestroy() {
        try { if (listener != null) listener.close(); } catch (Throwable ignored) { }
        try { netExecutor.shutdownNow(); } catch (Throwable ignored) { }
        releaseVisualizer();
        super.onDestroy();
    }

    private synchronized void releaseVisualizer() {
        try {
            if (visualizer != null) {
                visualizer.setEnabled(false);
                visualizer.release();
                visualizer = null;
            }
        } catch (Throwable ignored) {
            visualizer = null;
        }
    }

    private boolean hasGps() {
        try {
            return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        } catch (Throwable t) {
            return false;
        }
    }

    private void startGps() {
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            if (lm != null) {
                lm.removeUpdates(gps);
                lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, gps);
            }
        } catch (Throwable ignored) { }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (hasGps()) startGps();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        try {
            if (code == 1 && filePick != null) {
                filePick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
                filePick = null;
            }
        } catch (Throwable ignored) {
            filePick = null;
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        try {
            if (focus && web != null) {
                web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }
        } catch (Throwable ignored) { }
    }

    @Override
    protected void onPause() {
        try { if (web != null) web.onPause(); } catch (Throwable ignored) { }
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            if (lm != null) lm.removeUpdates(gps);
        } catch (Throwable ignored) { }
        releaseVisualizer();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshApps();
        try { if (web != null) web.onResume(); } catch (Throwable ignored) { }
        if (hasGps()) startGps();
    }

    // While CarPlay or another app is on screen, stop every timer in the launcher
    @Override
    protected void onStop() {
        if (web != null) web.pauseTimers();
        releaseVisualizer();
        super.onStop();
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (web != null) web.resumeTimers();
    }

    // Android is short of memory: clean at once
    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (web != null) web.evaluateJavascript("window.cleanNow&&cleanNow()", null);
    }

    @Override
    public void onBackPressed() {
        try {
            if (web != null) web.evaluateJavascript("goHome()", null);
        } catch (Throwable ignored) { }
    }

    private String scanApps() {
        JSONArray list = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                for (ResolveInfo r : pm.queryIntentActivities(i, 0)) {
                    try {
                        JSONObject o = new JSONObject();
                        o.put("name", r.loadLabel(pm).toString());
                        o.put("pkg", r.activityInfo.packageName);
                        o.put("icon", toBase64(r.loadIcon(pm)));
                        list.put(o);
                    } catch (Throwable ignored) { }
                }
                } catch (Throwable ignored) { }
        return list.toString();
    }

    // Saved app list: the home screen appears at once after power-on
    private String readApps() {
        try (java.io.FileInputStream in = openFileInput("apps.json")) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            return out.size() > 2 ? out.toString("UTF-8") : null;
        } catch (Throwable t) {
            return null;
        }
    }

    private void refreshApps() {
        new Thread(new Runnable() {
            public void run() {
                synchronized (appsLock) {
                    String fresh = scanApps();
                    if (fresh.length() <= 2 || fresh.equals(cachedAppsJson)) return;
                    cachedAppsJson = fresh;
                    try (java.io.FileOutputStream out = openFileOutput("apps.json", MODE_PRIVATE)) {
                        out.write(fresh.getBytes("UTF-8"));
                    } catch (Throwable ignored) { }
                }
                runOnUiThread(new Runnable() {
                    public void run() {
                        if (web != null) web.evaluateJavascript("window.appsChanged&&appsChanged()", null);
                    }
                });
            }
        }).start();
    }

    /** Functions that JavaScript can call. */
    class Bridge {
        @JavascriptInterface
        public String getApps() {
            if (cachedAppsJson != null) return cachedAppsJson;
            synchronized (appsLock) {
                if (cachedAppsJson == null) cachedAppsJson = scanApps();
                return cachedAppsJson;
            }
        }

        @JavascriptInterface
        public void clean() {
            runOnUiThread(new Runnable() {
                public void run() {
                    if (web != null) web.clearCache(false); // memory cache only
                }
            });
        }

        @JavascriptInterface
        public void launch(String pkg) {
            try {
                Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
                if (i != null) startActivity(i);
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void openUrl(String url) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void openSettings(String type) {
            try {
                String a = Settings.ACTION_SETTINGS;
                if ("bluetooth".equals(type)) a = Settings.ACTION_BLUETOOTH_SETTINGS;
                else if ("wifi".equals(type)) a = Settings.ACTION_WIFI_SETTINGS;
                else if ("airplane".equals(type)) a = Settings.ACTION_AIRPLANE_MODE_SETTINGS;
                else if ("gps".equals(type)) a = Settings.ACTION_LOCATION_SOURCE_SETTINGS;
                else if ("data".equals(type)) a = Settings.ACTION_DATA_ROAMING_SETTINGS;
                else if ("sound".equals(type)) a = Settings.ACTION_SOUND_SETTINGS;
                else if ("display".equals(type)) a = Settings.ACTION_DISPLAY_SETTINGS;
                else if ("hotspot".equals(type)) a = Settings.ACTION_WIRELESS_SETTINGS;
                else if ("assistant".equals(type)) a = Intent.ACTION_VOICE_COMMAND;
                else if ("equalizer".equals(type)) a = AudioEffect.ACTION_DISPLAY_AUDIO_EFFECT_CONTROL_PANEL;
                else if ("sos".equals(type)) { openUrl("tel:112"); return; }
                else if ("notify".equals(type)) a = "android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS";
                else if ("home".equals(type)) a = Settings.ACTION_HOME_SETTINGS;
                try {
                    startActivityForResult(new Intent(a), 9);
                } catch (Throwable e) {
                    startActivity(new Intent(Settings.ACTION_SETTINGS));
                }
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void toggle(String type) {
            boolean done = false;
            try {
                if ("wifi".equals(type)) {
                    WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                    if (wm != null) done = wm.setWifiEnabled(!wm.isWifiEnabled());
                } else if ("bluetooth".equals(type)) {
                    BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                    if (bt != null) done = bt.isEnabled() ? bt.disable() : bt.enable();
                }
            } catch (Throwable ignored) { }
            if (!done) openSettings(type);
        }

        @JavascriptInterface
        public void speedSender(boolean on) {
            sending = on;
            if (on) askGps();
        }

        @JavascriptInterface
        public String status() {
            JSONObject o = new JSONObject();
            try {
                Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
                if (b != null) {
                    o.put("battery", b.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) * 100
                            / Math.max(1, b.getIntExtra(BatteryManager.EXTRA_SCALE, 100)));
                }
                ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
                boolean online = false;
                if (cm != null) {
                    NetworkInfo n = cm.getActiveNetworkInfo();
                    if (n != null && n.isConnected()) online = true;
                }
                o.put("online", online);

                BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                if (bt != null) o.put("bluetooth", bt.isEnabled());

                WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                if (wm != null) o.put("wifi", wm.isWifiEnabled());

                o.put("airplane", Settings.Global.getInt(getContentResolver(), Settings.Global.AIRPLANE_MODE_ON, 0) == 1);

                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                if (lm != null) o.put("gps", lm.isProviderEnabled(LocationManager.GPS_PROVIDER));

                boolean linked = System.currentTimeMillis() - linkTime < 4000;
                o.put("speed", linked ? linkSpeed : speedKmh);
                o.put("linked", linked);
                o.put("sending", sending);

                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) {
                    o.put("volume", am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100
                            / Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)));
                }
            } catch (Throwable ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public void setVolume(int percent) {
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) {
                    am.setStreamVolume(AudioManager.STREAM_MUSIC,
                            Math.round(percent / 100f * am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)), 0);
                }
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void setBrightness(final int percent) {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        WindowManager.LayoutParams p = getWindow().getAttributes();
                        p.screenBrightness = Math.max(5, percent) / 100f;
                        getWindow().setAttributes(p);
                    } catch (Throwable ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void media(String what) {
            try {
                int key = "next".equals(what) ? KeyEvent.KEYCODE_MEDIA_NEXT
                        : "prev".equals(what) ? KeyEvent.KEYCODE_MEDIA_PREVIOUS
                        : KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) {
                    am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, key));
                    am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, key));
                }
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public synchronized int level() {
            if (visualizerFailed) return -1;
            try {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    return -1;
                }
                if (visualizer == null) {
                    visualizer = new Visualizer(0);
                    visualizer.setCaptureSize(Visualizer.getCaptureSizeRange()[0]);
                    visualizer.setEnabled(true);
                }
                byte[] w = new byte[visualizer.getCaptureSize()];
                if (visualizer.getWaveForm(w) != Visualizer.SUCCESS) return -1;
                int sum = 0;
                for (byte x : w) sum += Math.abs((x & 0xFF) - 128);
                return Math.min(100, sum * 100 / (w.length * 64));
            } catch (Throwable e) {
                visualizerFailed = true;
                releaseVisualizer();
                return -1;
            }
        }

        @JavascriptInterface
        public String track() {
            JSONObject o = new JSONObject();
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                o.put("playing", am != null && am.isMusicActive());
                MediaMetadata m = metadata();
                o.put("access", true);
                if (m != null) {
                    o.put("title", m.getString(MediaMetadata.METADATA_KEY_TITLE));
                    o.put("artist", m.getString(MediaMetadata.METADATA_KEY_ARTIST));
                }
            } catch (SecurityException e) {
                try { o.put("access", false); } catch (Throwable ignored) { }
            } catch (Throwable ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public String cover() {
            try {
                MediaMetadata m = metadata();
                if (m == null) {
                    lastCoverKey = "";
                    lastCoverBase64 = "";
                    return "";
                }
                String title = m.getString(MediaMetadata.METADATA_KEY_TITLE);
                String artist = m.getString(MediaMetadata.METADATA_KEY_ARTIST);
                String key = (title != null ? title : "") + "|" + (artist != null ? artist : "");
                if (key.equals(lastCoverKey) && !lastCoverBase64.isEmpty()) {
                    return lastCoverBase64;
                }

                Bitmap b = m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
                if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_ART);
                if (b == null) {
                    lastCoverKey = key;
                    lastCoverBase64 = "";
                    return "";
                }

                Bitmap scaled = null;
                try {
                    scaled = Bitmap.createScaledBitmap(b, 200, 200, true);
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    scaled.compress(Bitmap.CompressFormat.JPEG, 80, out);
                    lastCoverKey = key;
                    lastCoverBase64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
                    return lastCoverBase64;
                } finally {
                    if (scaled != null && scaled != b && !scaled.isRecycled()) scaled.recycle();
                    if (!b.isRecycled()) b.recycle();
                }
            } catch (Throwable e) {
                return "";
            }
        }

        @JavascriptInterface
        public void musicSync() {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 3);
                    } catch (Throwable ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void mute() {
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) {
                    am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_TOGGLE_MUTE, AudioManager.FLAG_SHOW_UI);
                }
            } catch (Throwable ignored) { }
        }

        @JavascriptInterface
        public void askGps() {
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        if (hasGps()) startGps();
                        else requestPermissions(new String[]{
                                Manifest.permission.ACCESS_FINE_LOCATION,
                                Manifest.permission.ACCESS_COARSE_LOCATION
                        }, 2);
                    } catch (Throwable ignored) { }
                }
            });
        }
    }

    private MediaMetadata metadata() {
        MediaSessionManager ms = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
        if (ms == null) return null;
        MediaController pick = null;
        for (MediaController c : ms.getActiveSessions(new ComponentName(this, MediaListener.class))) {
            if (pick == null) pick = c;
            PlaybackState st = c.getPlaybackState();
            if (st != null && st.getState() == PlaybackState.STATE_PLAYING) {
                pick = c;
                break;
            }
        }
        return pick == null ? null : pick.getMetadata();
    }

    private String toBase64(Drawable d) {
        Bitmap b = null;
        try {
            b = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(b);
            d.setBounds(0, 0, 96, 96);
            d.draw(c);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.PNG, 90, out);
            return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Throwable t) {
            return "";
        } finally {
            if (b != null && !b.isRecycled()) b.recycle();
        }
    }
}