package dev.pages.orkhontorch;

import android.net.Uri;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Brings the copy of the website up to date with the main branch on GitHub, the same place the website is published
 * from. Nothing has to be prepared for the app: pushing to main is enough. Only changed files are downloaded, and every
 * one is checked against its git id.
 */
final class Sync {
    static final String SITE = "https://orkhon-torch.pages.dev/";
    private static final String REPO = "CipherRT/TORCh";
    private static final Pattern MAIN = Pattern.compile("([0-9a-f]{40}) refs/heads/main\n");
    private static final Pattern ID = Pattern.compile("[0-9a-f]{40}");

    private Sync() {}

    /** Keep in step with BundleSite.wanted() in build.gradle. */
    static boolean wanted(String p) {
        return !(p.startsWith(".") || p.startsWith("docs/") || p.startsWith("android/") || p.endsWith(".md"));
    }

    /** Returns true if there is something new to show. Call from a background thread. */
    static boolean run(Site site) throws IOException {
        // Which commit is main on? This address has no hourly limit, unlike the file list below.
        Matcher m = MAIN.matcher(new String(get("https://github.com/" + REPO + "/info/refs?service=git-upload-pack"), StandardCharsets.UTF_8));
        if (!m.find()) throw new IOException("no main branch");
        String commit = m.group(1);
        if (commit.equals(site.newest().commit)) return site.waiting();

        Site.Version next = new Site.Version(commit);
        try {
            JSONObject o = new JSONObject(new String(get("https://api.github.com/repos/" + REPO + "/git/trees/" + commit + "?recursive=1"), StandardCharsets.UTF_8));
            if (o.optBoolean("truncated")) throw new IOException("file list cut short");
            JSONArray tree = o.getJSONArray("tree");
            for (int i = 0; i < tree.length(); i++) {
                JSONObject f = tree.getJSONObject(i);
                String path = f.getString("path"), id = f.getString("sha");
                if ("blob".equals(f.getString("type")) && wanted(path) && ID.matcher(id).matches()) next.files.put(path, id);
            }
        } catch (JSONException e) {
            throw new IOException(e);
        }

        Map<String, String> missing = new LinkedHashMap<>();   // git id -> path
        for (Map.Entry<String, String> f : next.files.entrySet()) if (!site.has(f.getValue())) missing.put(f.getValue(), f.getKey());
        ExecutorService pool = Executors.newFixedThreadPool(4);
        try {
            List<Future<?>> jobs = new ArrayList<>();
            for (Map.Entry<String, String> f : missing.entrySet()) {
                jobs.add(pool.submit(() -> {
                    download(site, commit, f.getValue(), f.getKey());
                    return null;
                }));
            }
            for (Future<?> j : jobs) j.get();
        } catch (ExecutionException e) {
            throw new IOException(e.getCause());   // files that did arrive are kept, so the next try is shorter
        } catch (InterruptedException e) {
            throw new IOException(e);
        } finally {
            pool.shutdownNow();
        }
        return site.accept(next);
    }

    private static void download(Site site, String commit, String path, String id) throws IOException {
        String p = Uri.encode(path, "/");
        try {
            site.save(id, get(SITE + p));
        } catch (IOException e) {   // the website can be a minute behind GitHub
            site.save(id, get("https://raw.githubusercontent.com/" + REPO + "/" + commit + "/" + p));
        }
    }

    static HttpURLConnection connect(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(25000);
        c.setRequestProperty("Cache-Control", "no-cache");
        return c;
    }

    static byte[] get(String url) throws IOException { return get(connect(url)); }

    static byte[] get(HttpURLConnection c) throws IOException {
        try {
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) {
                return Site.readAll(in);
            }
        } finally {
            c.disconnect();
        }
    }
}
