package com.aliabdennacer.pianoteacher;

import android.content.Context;

import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** The few facts the widget and the reminder need, corrected for days that have passed since. */
final class Status {
    int streak, minutesToday, goal = 15;
    String next = "";

    static void save(Context c, String json) {
        c.getSharedPreferences("status", Context.MODE_PRIVATE).edit().putString("json", json).apply();
    }

    private static String day(int offset) {
        Calendar t = Calendar.getInstance();
        t.add(Calendar.DAY_OF_YEAR, offset);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(t.getTime());
    }

    static Status load(Context c) {
        Status s = new Status();
        try {
            JSONObject o = new JSONObject(c.getSharedPreferences("status", Context.MODE_PRIVATE).getString("json", "{}"));
            String last = o.optString("day", "");
            boolean today = last.equals(day(0));
            s.goal = Math.max(1, o.optInt("goal", 15));
            s.next = o.optString("next", "");
            s.minutesToday = today ? o.optInt("min", 0) : 0;
            s.streak = today || last.equals(day(-1)) ? o.optInt("streak", 0) : 0;
        } catch (JSONException ignored) { }
        return s;
    }
}
