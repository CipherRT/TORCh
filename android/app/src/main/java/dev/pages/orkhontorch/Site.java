package dev.pages.orkhontorch;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.AtomicFile;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;

/**
 * The copy of the website on the phone. A version is a list of files with their git ids. Files that came with the app
 * are read from the app; newer ones are in files/blobs, named by id. The version on screen never changes under the
 * reader: a downloaded one waits until the page is loaded again.
 */
final class Site {
    static final class Version {
        final String commit;
        final Map<String, String> files = new HashMap<>();   // path -> git id

        Version(String commit) { this.commit = commit; }
    }

    private final AssetManager assets;
    private final File blobs, ext;
    private final AtomicFile saved;
    private final Map<String, String> bundled = new HashMap<>();   // git id -> path inside the app
    private volatile Version shown, newest;

    Site(Context c) throws IOException {
        assets = c.getAssets();
        blobs = new File(c.getFilesDir(), "blobs");
        ext = new File(c.getFilesDir(), "ext");
        blobs.mkdirs();
        ext.mkdirs();
        saved = new AtomicFile(new File(c.getFilesDir(), "site.json"));
        Version own;
        try (InputStream in = assets.open("site.json")) {
            own = parse(new String(readAll(in), StandardCharsets.UTF_8));
        } catch (JSONException e) {
            throw new IOException(e);
        }
        for (Map.Entry<String, String> f : own.files.entrySet()) bundled.put(f.getValue(), f.getKey());
        // After the app itself is updated, its own copy is the newer one; the next check corrects it if not.
        String build = BuildConfig.VERSION_CODE + " " + own.commit;
        Version last = null;
        try {
            JSONObject o = new JSONObject(new String(saved.readFully(), StandardCharsets.UTF_8));
            if (build.equals(o.optString("build"))) last = parse(o.toString());
        } catch (IOException | JSONException e) {
            // nothing downloaded yet
        }
        this.build = build;
        if (last != null && !complete(last)) last = null;
        shown = newest = last != null ? last : own;
        tidy();
    }

    private final String build;

    private static Version parse(String json) throws JSONException {
        JSONObject o = new JSONObject(json), files = o.getJSONObject("files");
        Version v = new Version(o.getString("commit"));
        for (Iterator<String> i = files.keys(); i.hasNext(); ) {
            String path = i.next();
            v.files.put(path, files.getString(path));
        }
        return v;
    }

    Version newest() { return newest; }

    boolean waiting() { return newest != shown; }

    /** The page is about to load again: use what was downloaded. */
    void showNewest() { shown = newest; }

    boolean has(String id) { return bundled.containsKey(id) || new File(blobs, id).isFile(); }

    private boolean complete(Version v) {
        for (String id : v.files.values()) if (!has(id)) return false;
        return v.files.containsKey("index.html");
    }

    /** Remembers a fully downloaded version. Returns true if any file is different from what is on screen. */
    synchronized boolean accept(Version v) throws IOException {
        if (!complete(v)) throw new IOException("files missing");
        try {
            JSONObject o = new JSONObject().put("build", build).put("commit", v.commit).put("files", new JSONObject(v.files));
            FileOutputStream out = saved.startWrite();
            try {
                out.write(o.toString().getBytes(StandardCharsets.UTF_8));
                saved.finishWrite(out);
            } catch (IOException e) {
                saved.failWrite(out);
                throw e;
            }
        } catch (JSONException e) {
            throw new IOException(e);
        }
        boolean changed = !v.files.equals(shown.files);
        newest = v;
        if (!changed) shown = v;
        return changed;
    }

    /** Removes files no version needs any more. Only at the start, when nothing is being downloaded or read. */
    private void tidy() {
        Set<String> keep = new HashSet<>(shown.files.values());
        File[] all = blobs.listFiles();
        if (all != null) for (File f : all) if (!keep.contains(f.getName()) || bundled.containsKey(f.getName())) f.delete();
    }

    /** A website file, or null if this version doesn't have it. */
    InputStream open(String path) throws IOException {
        String id = shown.files.get(path);
        if (id == null) return null;
        String own = bundled.get(id);
        return own != null ? assets.open("site/" + own) : new FileInputStream(new File(blobs, id));
    }

    void save(String id, byte[] data) throws IOException {
        if (!id.equals(gitId(data))) throw new IOException("wrong contents");
        write(new File(blobs, id), data);
    }

    /** Fonts from Google: the ones the app came with, or ones saved earlier. */
    InputStream openExternal(String url) {
        String name = sha1(url.getBytes(StandardCharsets.UTF_8));
        try {
            return assets.open("ext/" + name);
        } catch (IOException e) {
            try {
                return new FileInputStream(new File(ext, name));
            } catch (IOException e2) {
                return null;
            }
        }
    }

    InputStream saveExternal(String url, byte[] data) throws IOException {
        write(new File(ext, sha1(url.getBytes(StandardCharsets.UTF_8))), data);
        return new ByteArrayInputStream(data);
    }

    private static void write(File to, byte[] data) throws IOException {
        File part = File.createTempFile("part", null, to.getParentFile());
        try (FileOutputStream out = new FileOutputStream(part)) {
            out.write(data);
        }
        if (!part.renameTo(to)) {
            part.delete();
            throw new IOException("can't save");
        }
    }

    static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[32768];
        for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
        return out.toByteArray();
    }

    static String gitId(byte[] data) {
        byte[] head = ("blob " + data.length + "\0").getBytes(StandardCharsets.UTF_8);
        byte[] all = new byte[head.length + data.length];
        System.arraycopy(head, 0, all, 0, head.length);
        System.arraycopy(data, 0, all, head.length, data.length);
        return sha1(all);
    }

    private static String sha1(byte[] data) {
        try {
            return hex(MessageDigest.getInstance("SHA-1").digest(data));
        } catch (NoSuchAlgorithmException e) {
            throw new AssertionError(e);
        }
    }

    static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }
}
