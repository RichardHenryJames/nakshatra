package app.nakshatra.jyotish;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.AtomicFile;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONException;
import org.json.JSONObject;

public class DailyWidgetProvider extends AppWidgetProvider {
    private static AtomicFile cache(Context context) {
        return new AtomicFile(new File(context.getNoBackupFilesDir(), "daily-widget.json"));
    }

    private static int[] widgetIds(Context context) {
        return AppWidgetManager.getInstance(context).getAppWidgetIds(new ComponentName(context, DailyWidgetProvider.class));
    }

    static boolean installed(Context context) {
        return widgetIds(context).length != 0;
    }

    static String cachedKey(Context context) {
        JSONObject snapshot = read(context);
        return snapshot == null ? "" : snapshot.optString("key");
    }

    static void save(Context context, JSONObject snapshot) throws IOException {
        int[] ids = widgetIds(context);
        if (ids.length == 0) return;
        AtomicFile file = cache(context);
        FileOutputStream out = file.startWrite();
        try {
            out.write(snapshot.toString().getBytes(StandardCharsets.UTF_8));
            file.finishWrite(out);
        } catch (IOException error) {
            file.failWrite(out);
            throw error;
        }
        update(context, AppWidgetManager.getInstance(context), ids, snapshot);
    }

    private static JSONObject read(Context context) {
        AtomicFile file = cache(context);
        if (!file.getBaseFile().exists()) return null;
        try {
            return new JSONObject(new String(file.readFully(), StandardCharsets.UTF_8));
        } catch (IOException | JSONException error) {
            Log.w("DailyWidget", "Could not read the daily snapshot", error);
            return null;
        }
    }

    private static void update(Context context, AppWidgetManager manager, int[] ids, JSONObject snapshot) {
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.daily_widget);
        String label = context.getString(R.string.daily_widget_label);
        String fallback = context.getString(R.string.daily_widget_refresh);
        JSONObject day = null;
        if (snapshot != null) {
            label = snapshot.optString("label", label);
            fallback = snapshot.optString("fallback", fallback);
            SimpleDateFormat isoDate = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
            isoDate.setTimeZone(TimeZone.getTimeZone(snapshot.optString("zone")));
            JSONObject days = snapshot.optJSONObject("days");
            if (days != null) day = days.optJSONObject(isoDate.format(new Date()));
        }
        view.setTextViewText(R.id.widget_heading, day == null ? label : day.optString("heading", label));
        view.setTextViewText(R.id.widget_headline, day == null ? fallback : day.optString("headline", fallback));
        setDetail(view, R.id.widget_timings, day == null ? "" : day.optString("timings"));
        setDetail(view, R.id.widget_next, day == null ? "" : day.optString("next"));

        Intent launch = new Intent(Intent.ACTION_VIEW, Uri.parse("nakshatra://daily-widget"), context, MainActivity.class);
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        view.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(ids, view);
    }

    private static void setDetail(RemoteViews view, int id, String text) {
        view.setTextViewText(id, text);
        view.setViewVisibility(id, text.isEmpty() ? View.GONE : View.VISIBLE);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        update(context, manager, ids, read(context));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        onUpdate(context, manager, new int[] { id });
    }

    @Override
    public void onDisabled(Context context) {
        cache(context).delete();
    }
}
