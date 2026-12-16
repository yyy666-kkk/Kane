package cn.xiaoqianbao.pocket;

import android.app.*;
import android.app.job.*;
import android.content.*;
import java.time.LocalDate;
import org.json.*;
import java.util.concurrent.TimeUnit;

// Only the reminder schedule is shared with the job. All ledger writes stay in the foreground.
public final class RenewalJob extends JobService {
    private static final int ID=1603;
    static void schedule(Context context,String schedule) {
        JobScheduler jobs=context.getSystemService(JobScheduler.class);
        SharedPreferences prefs=context.getSharedPreferences("renewals",MODE_PRIVATE);
        prefs.edit().putString("schedule",schedule).apply();
        if(schedule.isEmpty()){
            jobs.cancel(ID);
            context.getSystemService(NotificationManager.class).cancel(ID);
            return;
        }
        if(jobs.getPendingJob(ID)==null){
            jobs.schedule(new JobInfo.Builder(ID,new ComponentName(context,RenewalJob.class))
                .setPeriodic(TimeUnit.HOURS.toMillis(6)).setPersisted(true).build());
        }
        check(context);
    }
    private static LocalDate following(LocalDate date,String cycle,int anchor){
        if(cycle.equals("w"))return date.plusDays(7);
        int months=cycle.equals("q")?3:cycle.equals("h")?6:cycle.equals("y")?12:1;
        LocalDate base=date.withDayOfMonth(1).plusMonths(months);
        return base.withDayOfMonth(Math.min(anchor,base.lengthOfMonth()));
    }
    static synchronized void check(Context context) {
        NotificationManager nm=context.getSystemService(NotificationManager.class);
        if(!nm.areNotificationsEnabled())return;
        SharedPreferences prefs=context.getSharedPreferences("renewals",MODE_PRIVATE);
        try {
            JSONObject data=new JSONObject(prefs.getString("schedule","{}"));
            JSONArray items=data.getJSONArray("items");
            LocalDate today=LocalDate.now();
            String title=data.optString("title",data.optBoolean("en")?"Kane · Renewals":"Kane · 续费提醒");
            StringBuilder body=new StringBuilder(),key=new StringBuilder(today.toString());
            for(int i=0;i<items.length();i++){
                JSONObject item=items.getJSONObject(i);
                LocalDate due=LocalDate.parse(item.getString("next"));
                while(due.isBefore(today))due=following(due,item.getString("cycle"),item.getInt("anchor"));
                LocalDate start=due.minusDays(item.getInt("lead"));
                if(today.isBefore(start)||(!today.equals(due)&&!today.equals(start)))continue;
                if(body.length()>0)body.append(" · ");
                body.append(item.getString("name")).append(" ").append(due);
                key.append("/").append(item.getLong("id")).append(due);
            }
            if(body.length()==0){nm.cancel(ID);return;}
            if(key.toString().equals(prefs.getString("last","")))return;
            if(nm.getNotificationChannel("renewals")==null)nm.createNotificationChannel(new NotificationChannel("renewals","续费提醒 · Renewals",NotificationManager.IMPORTANCE_DEFAULT));
            PendingIntent tap=PendingIntent.getActivity(context,ID,new Intent(context,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
            Notification n=new Notification.Builder(context,"renewals")
                .setSmallIcon(R.drawable.notice).setContentTitle(title)
                .setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true).setContentIntent(tap).setVisibility(Notification.VISIBILITY_PRIVATE).build();
            nm.notify(ID,n);
            prefs.edit().putString("last",key.toString()).apply();
        }catch(Exception ignored){}
    }
    @Override public boolean onStartJob(JobParameters params){check(this);return false;}
    @Override public boolean onStopJob(JobParameters params){return false;}
}
