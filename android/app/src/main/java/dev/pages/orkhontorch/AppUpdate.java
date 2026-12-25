package dev.pages.orkhontorch;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** New versions of the app itself, from the newest release on GitHub. Android only accepts ones signed with our key. */
final class AppUpdate {
    interface Progress { void at(int percent); }

    final int code;
    final String sha256;

    private AppUpdate(int code, String sha256) {
        this.code = code;
        this.sha256 = sha256;
    }

    /** The newer version, or null if this is the newest or none was published yet. */
    static AppUpdate find() throws IOException {
        HttpURLConnection c = Sync.connect(BuildConfig.RELEASES + "latest.json");
        if (c.getResponseCode() == 404) {
            c.disconnect();
            return null;
        }
        try {
            JSONObject o = new JSONObject(new String(Sync.get(c), StandardCharsets.UTF_8));
            int code = o.getInt("versionCode");
            return code > BuildConfig.VERSION_CODE ? new AppUpdate(code, o.getString("sha256")) : null;
        } catch (JSONException e) {
            throw new IOException(e);
        }
    }

    /** Downloads the new version and hands it to Android, which asks the person before installing. */
    void install(Context app, Progress progress) throws IOException {
        File apk = new File(app.getCacheDir(), "update.apk");
        HttpURLConnection c = Sync.connect(BuildConfig.RELEASES + "TheTorch.apk");
        try {
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            MessageDigest sum = MessageDigest.getInstance("SHA-256");
            long size = Math.max(1, c.getContentLengthLong()), done = 0;
            int shown = -1;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(apk)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) {
                    out.write(b, 0, n);
                    sum.update(b, 0, n);
                    done += n;
                    int percent = (int) Math.min(100, done * 100 / size);
                    if (percent != shown) progress.at(shown = percent);
                }
            }
            if (!Site.hex(sum.digest()).equalsIgnoreCase(sha256)) throw new IOException("wrong contents");
        } catch (NoSuchAlgorithmException e) {
            throw new AssertionError(e);
        } finally {
            c.disconnect();
        }

        PackageInstaller installer = app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(app.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = installer.createSession(p);
        try (PackageInstaller.Session s = installer.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                s.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);   // Android fills in the result
            s.commit(PendingIntent.getBroadcast(app, id, new Intent(app, InstallResult.class), flags).getIntentSender());
        } finally {
            apk.delete();
        }
    }
}
