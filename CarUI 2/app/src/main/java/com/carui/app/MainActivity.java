package com.carui.app;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.content.ComponentName;
import android.content.Context;
import android.media.MediaMetadata;
import android.media.audiofx.AudioEffect;
import android.media.audiofx.Visualizer;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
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
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.net.wifi.WifiManager;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> filePick;
    private volatile float speedKmh = -1;
    private Visualizer visualizer;
    // Speed Link: the phone sends its GPS speed to the car box on the same hotspot
    private static final int PORT = 45454;
    private volatile float linkSpeed = -1;
    private volatile long linkTime = 0;
    private volatile boolean sending = false;
    private DatagramSocket listener;

    private final LocationListener gps = new LocationListener() {
        @Override public void onLocationChanged(Location l) {
            speedKmh = l.hasSpeed() ? l.getSpeed() * 3.6f : 0;
            if (sending) send(speedKmh);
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
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebChromeClient(new WebChromeClient() {
            @Override   // lets you choose your own photo as wallpaper
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (filePick != null) filePick.onReceiveValue(null);
                filePick = cb;
                try { startActivityForResult(p.createIntent(), 1); }
                catch (Exception e) { filePick = null; return false; }
                return true;
            }
        });
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
        if (hasGps()) startGps();
        listen();
    }

    private void listen() {
        new Thread(new Runnable() { public void run() {
            try {
                listener = new DatagramSocket(PORT);
                byte[] buf = new byte[64];
                while (true) {
                    DatagramPacket p = new DatagramPacket(buf, buf.length);
                    listener.receive(p);
                    String m = new String(p.getData(), 0, p.getLength(), "UTF-8");
                    if (!sending && m.startsWith("CARUI:")) {
                        try { linkSpeed = Float.parseFloat(m.substring(6)); linkTime = System.currentTimeMillis(); }
                        catch (NumberFormatException ignored) { }
                    }
                }
            } catch (Exception ignored) { }   // socket closed
        }}).start();
    }

    private void send(final float kmh) {
        new Thread(new Runnable() { public void run() {
            try (DatagramSocket s = new DatagramSocket()) {
                s.setBroadcast(true);
                byte[] b = ("CARUI:" + kmh).getBytes("UTF-8");
                for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces()))
                    for (InterfaceAddress a : n.getInterfaceAddresses()) {
                        InetAddress to = a.getBroadcast();
                        if (to != null) s.send(new DatagramPacket(b, b.length, to, PORT));
                    }
            } catch (Exception ignored) { }
        }}).start();
    }

    @Override
    protected void onDestroy() {
        if (listener != null) listener.close();
        if (visualizer != null) visualizer.release();
        super.onDestroy();
    }

    private boolean hasGps() {
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void startGps() {
        try {
            LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            lm.removeUpdates(gps);
            lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, gps);
        } catch (Exception ignored) { }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] p, int[] r) { if (hasGps()) startGps(); }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == 1 && filePick != null) {
            filePick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            filePick = null;
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override protected void onPause() {
        web.onPause();
        ((LocationManager) getSystemService(LOCATION_SERVICE)).removeUpdates(gps);
        super.onPause();
    }
    @Override protected void onResume() { super.onResume(); web.onResume(); if (hasGps()) startGps(); }
    @Override public void onBackPressed() { web.evaluateJavascript("goHome()", null); }

    /** Functions that JavaScript can call. */
    class Bridge {
        @JavascriptInterface
        public String getApps() {
            JSONArray list = new JSONArray();
            PackageManager pm = getPackageManager();
            Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            for (ResolveInfo r : pm.queryIntentActivities(i, 0)) {
                try {
                    JSONObject o = new JSONObject();
                    o.put("name", r.loadLabel(pm).toString());
                    o.put("pkg", r.activityInfo.packageName);
                    o.put("icon", toBase64(r.loadIcon(pm)));
                    list.put(o);
                } catch (Exception ignored) { }
            }
            return list.toString();
        }

        @JavascriptInterface
        public void launch(String pkg) {
            Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
            if (i != null) startActivity(i);
        }

        /** Opens YouTube etc. Uses the app if installed, else the browser. */
        @JavascriptInterface
        public void openUrl(String url) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
            catch (Exception ignored) { }
        }

        /** Android does not let normal apps switch these, so we open the system panel. */
        @JavascriptInterface
        public void openSettings(String type) {
            String a = Settings.ACTION_SETTINGS;
            if (type.equals("bluetooth")) a = Settings.ACTION_BLUETOOTH_SETTINGS;
            if (type.equals("wifi")) a = Settings.ACTION_WIFI_SETTINGS;
            if (type.equals("airplane")) a = Settings.ACTION_AIRPLANE_MODE_SETTINGS;
            if (type.equals("gps")) a = Settings.ACTION_LOCATION_SOURCE_SETTINGS;
            if (type.equals("data")) a = Settings.ACTION_DATA_ROAMING_SETTINGS;
            if (type.equals("sound")) a = Settings.ACTION_SOUND_SETTINGS;
            if (type.equals("display")) a = Settings.ACTION_DISPLAY_SETTINGS;
            if (type.equals("hotspot")) a = Settings.ACTION_WIRELESS_SETTINGS;
            if (type.equals("assistant")) a = Intent.ACTION_VOICE_COMMAND;
            if (type.equals("equalizer")) a = AudioEffect.ACTION_DISPLAY_AUDIO_EFFECT_CONTROL_PANEL;
            if (type.equals("sos")) { openUrl("tel:112"); return; }
            if (type.equals("notify")) a = "android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS";
            if (type.equals("home")) a = Settings.ACTION_HOME_SETTINGS;
            try { startActivityForResult(new Intent(a), 9); }
            catch (Exception e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); }
        }

        /** Switches Wi-Fi or Bluetooth directly. If the device refuses, opens its settings. */
        @JavascriptInterface
        public void toggle(String type) {
            boolean done = false;
            try {
                if (type.equals("wifi")) {
                    WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                    done = wm.setWifiEnabled(!wm.isWifiEnabled());
                } else if (type.equals("bluetooth")) {
                    BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                    done = bt.isEnabled() ? bt.disable() : bt.enable();
                }
            } catch (Exception ignored) { }
            if (!done) openSettings(type);
        }

        /** Use on the PHONE: sends this phone's GPS speed to the car box. */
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
                if (b != null) o.put("battery", b.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) * 100
                        / Math.max(1, b.getIntExtra(BatteryManager.EXTRA_SCALE, 100)));
                ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
                boolean wifi = false, online = false;
                NetworkInfo n = cm.getActiveNetworkInfo();
                if (n != null && n.isConnected()) {
                    online = true;
                    wifi = n.getType() == ConnectivityManager.TYPE_WIFI;
                }
                o.put("online", online);
                o.put("wifi", wifi);
                BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                if (bt != null) o.put("bluetooth", bt.isEnabled());
                WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                o.put("wifi", wm.isWifiEnabled());
                o.put("airplane", Settings.Global.getInt(getContentResolver(), Settings.Global.AIRPLANE_MODE_ON, 0) == 1);
                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                o.put("gps", lm.isProviderEnabled(LocationManager.GPS_PROVIDER));
                boolean linked = System.currentTimeMillis() - linkTime < 4000;
                o.put("speed", linked ? linkSpeed : speedKmh);
                o.put("linked", linked);
                o.put("sending", sending);
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                o.put("volume", am.getStreamVolume(AudioManager.STREAM_MUSIC) * 100
                        / Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)));
            } catch (Exception ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public void setVolume(int percent) {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            am.setStreamVolume(AudioManager.STREAM_MUSIC,
                    Math.round(percent / 100f * am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)), 0);
        }

        @JavascriptInterface
        public void setBrightness(final int percent) {
            runOnUiThread(new Runnable() { public void run() {
                WindowManager.LayoutParams p = getWindow().getAttributes();
                p.screenBrightness = Math.max(5, percent) / 100f;
                getWindow().setAttributes(p);
            }});
        }

        @JavascriptInterface
        public void media(String what) {
            int key = what.equals("next") ? KeyEvent.KEYCODE_MEDIA_NEXT
                    : what.equals("prev") ? KeyEvent.KEYCODE_MEDIA_PREVIOUS : KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, key));
            am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, key));
        }

        /** How loud the music is now (0-100). -1 if this device does not allow it. */
        @JavascriptInterface
        public synchronized int level() {
            try {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return -1;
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
            } catch (Throwable e) { return -1; }
        }

        /** Song name, artist and colour of the cover. Needs "Notification access". */
        @JavascriptInterface
        public String track() {
            JSONObject o = new JSONObject();
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                o.put("playing", am.isMusicActive());
                MediaMetadata m = metadata();
                o.put("access", true);
                if (m != null) {
                    o.put("title", m.getString(MediaMetadata.METADATA_KEY_TITLE));
                    o.put("artist", m.getString(MediaMetadata.METADATA_KEY_ARTIST));
                }
            } catch (SecurityException e) {
                try { o.put("access", false); } catch (Exception ignored) { }
            } catch (Exception ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public String cover() {
            try {
                MediaMetadata m = metadata();
                if (m == null) return "";
                Bitmap b = m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
                if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_ART);
                if (b == null) return "";
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                Bitmap.createScaledBitmap(b, 240, 240, true).compress(Bitmap.CompressFormat.JPEG, 85, out);
                return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public void musicSync() {
            runOnUiThread(new Runnable() { public void run() {
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 3);
            }});
        }

        @JavascriptInterface
        public void mute() {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_TOGGLE_MUTE, AudioManager.FLAG_SHOW_UI);
        }

        @JavascriptInterface
        public void askGps() {
            runOnUiThread(new Runnable() { public void run() {
                if (hasGps()) startGps();
                else requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION}, 2);
            }});
        }
    }

    private MediaMetadata metadata() {
        MediaSessionManager ms = (MediaSessionManager) getSystemService(MEDIA_SESSION_SERVICE);
        MediaController pick = null;
        for (MediaController c : ms.getActiveSessions(new ComponentName(this, MediaListener.class))) {
            if (pick == null) pick = c;
            PlaybackState st = c.getPlaybackState();
            if (st != null && st.getState() == PlaybackState.STATE_PLAYING) { pick = c; break; }
        }
        return pick == null ? null : pick.getMetadata();
    }

    private String toBase64(Drawable d) {
        Bitmap b = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        d.setBounds(0, 0, 96, 96);
        d.draw(c);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.PNG, 100, out);
        return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
    }
}
