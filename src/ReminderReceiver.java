package cn.xiaoqianbao.pocket;

import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
import java.time.*;
import java.util.*;

public final class ReminderReceiver extends BroadcastReceiver {
    static final String CHANNEL="personal_reminders";
    private static final int REQUEST=1680;
    private static final String FIRE="cn.xiaoqianbao.pocket.REMIND";
    static boolean exact(Context c){
        return Build.VERSION.SDK_INT<31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }
    static boolean enabled(Context c){
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        NotificationChannel channel=manager.getNotificationChannel(CHANNEL);
        return manager.areNotificationsEnabled() && channel!=null && channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }
    private static void notifyUser(Context c, String label, String id, String text) {
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        PendingIntent tap=PendingIntent.getActivity(c,REQUEST,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
        Notification n=new Notification.Builder(c,CHANNEL)
            .setSmallIcon(R.drawable.notice).setContentTitle("Kane · "+label)
            .setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(tap).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PUBLIC).build();
        manager.notify(id,REQUEST,n);
    }

    // Only the next wake-up is pending. Dispatch every reminder due at that instant.
    static synchronized boolean sync(Context c,String items,String name,boolean clockChanged){
        SharedPreferences prefs=c.getSharedPreferences(CHANNEL,Context.MODE_PRIVATE);
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        try{
            String label=name!=null?name:prefs.getString("label","定时提醒");
            String source=items!=null?items:prefs.getString("list","[]");
            JSONArray list=new JSONArray(source);
            if(name!=null || list.length()>0)manager.createNotificationChannel(
                new NotificationChannel(CHANNEL,label,NotificationManager.IMPORTANCE_HIGH));
            JSONObject old=new JSONObject(prefs.getString("state","{}")),state=new JSONObject();
            ZonedDateTime now=ZonedDateTime.now();
            long millis=now.toInstant().toEpochMilli(), earliest=Long.MAX_VALUE;
            boolean allowed=enabled(c);
            for(int i=0;i<list.length();i++){
                JSONObject row=list.getJSONObject(i);
                String id=row.getString("id"),repeat=row.getString("repeat"),time=row.getString("time");
                String date=row.getString("date");
                int day=row.getInt("day");
                String key=repeat+"/"+date+"/"+day+"/"+time;
                JSONObject last=old.optJSONObject(id);
                if(!row.getBoolean("enabled"))continue;
                LocalDate sent=null;
                if(last!=null && key.equals(last.optString("key"))){
                    if(last.has("sent"))sent=LocalDate.parse(last.getString("sent"));
                    long due=last.optLong("due",Long.MAX_VALUE);
                    if(!clockChanged && due<=millis && millis-due<86400000L && allowed){
                        try{
                            notifyUser(c,label,id,row.getString("text"));
                            sent=Instant.ofEpochMilli(due).atZone(now.getZone()).toLocalDate();
                        }catch(SecurityException denied){allowed=false;}
                    }
                }
                ZonedDateTime next=ReminderTime.next(repeat,day,LocalDate.parse(date),LocalTime.parse(time),now,sent);
                JSONObject rowState=new JSONObject().put("key",key);
                if(sent!=null)rowState.put("sent",sent.toString());
                if(next!=null){
                    long due=next.toInstant().toEpochMilli();
                    rowState.put("due",due);
                    earliest=Math.min(earliest,due);
                }
                state.put(id,rowState);
            }
            Iterator<String> keys=old.keys();
            while(keys.hasNext()){
                String key=keys.next();
                if(!state.has(key))manager.cancel(key,REQUEST);
            }
            if(!prefs.edit().putString("label",label).putString("list",source)
                    .putString("state",state.toString()).commit())return false;
            PendingIntent pending=PendingIntent.getBroadcast(c,REQUEST,
                new Intent(c,ReminderReceiver.class).setAction(FIRE),PendingIntent.FLAG_IMMUTABLE);
            if(earliest==Long.MAX_VALUE || !allowed){alarms.cancel(pending);return true;}
            if(exact(c)){
                try{
                    alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,earliest,pending);
                    return true;
                }catch(SecurityException ignored){ /* permission changed while scheduling */ }
            }
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,earliest,pending);
            return true;
        }catch(JSONException|RuntimeException e){return false;}
    }
    @Override public void onReceive(Context context,Intent intent){
        String action=intent.getAction();
        sync(context,null,null,Intent.ACTION_TIMEZONE_CHANGED.equals(action)||Intent.ACTION_TIME_CHANGED.equals(action));
    }
}
