package com.aliabdennacer.pianoteacher;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** Home screen widget: the streak, today's minutes and what comes next. */
public class StreakWidget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, view(c));
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        int[] ids = m.getAppWidgetIds(new ComponentName(c, StreakWidget.class));
        for (int id : ids) m.updateAppWidget(id, view(c));
    }

    private static RemoteViews view(Context c) {
        Status s = Status.load(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.w_streak, String.valueOf(s.streak));
        v.setTextViewText(R.id.w_days, s.streak == 1 ? "day in a row" : "days in a row");
        v.setProgressBar(R.id.w_bar, s.goal, Math.min(s.goal, s.minutesToday), false);
        v.setTextViewText(R.id.w_today, s.minutesToday >= s.goal ? "Goal reached, " + s.minutesToday + " min"
                : s.minutesToday + " of " + s.goal + " min today");
        v.setTextViewText(R.id.w_next, s.next.isEmpty() ? "Open Piano Teacher" : "Next: " + s.next);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 3, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }
}
