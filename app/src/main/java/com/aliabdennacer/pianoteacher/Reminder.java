package com.aliabdennacer.pianoteacher;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import java.util.Calendar;

/** One gentle notification a day, at the chosen time, only if you have not practised yet. */
public class Reminder extends BroadcastReceiver {
    private static final String CHANNEL = "practice", FIRE = "com.aliabdennacer.pianoteacher.REMIND";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminder", Context.MODE_PRIVATE); }

    static void set(Context c, boolean on, int hour, int minute) {
        prefs(c).edit().putBoolean("on", on).putInt("h", hour).putInt("m", minute).apply();
        schedule(c);
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(FIRE),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SharedPreferences p = prefs(c);
        am.cancel(alarm(c));
        if (!p.getBoolean("on", false)) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 20));
        t.set(Calendar.MINUTE, p.getInt("m", 0));
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis() + 1000) t.add(Calendar.DAY_OF_YEAR, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), alarm(c));
    }

    @Override public void onReceive(Context c, Intent intent) {
        if (FIRE.equals(intent.getAction())) show(c);
        schedule(c);
        StreakWidget.refresh(c);
    }

    private static void show(Context c) {
        Status s = Status.load(c);
        if (s.minutesToday > 0 || !prefs(c).getBoolean("on", false)) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Daily practice", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String title = s.streak > 1 ? "Keep your " + s.streak + "-day streak" : "Time for the piano";
        String text = s.next.isEmpty() ? "Even five minutes counts." : "Next: " + s.next + ". Even five minutes counts.";
        nm.notify(1, new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_note)
                .setColor(c.getColor(R.color.felt))
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
