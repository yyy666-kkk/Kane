package cn.xiaoqianbao.pocket;

import java.time.*;
import java.time.temporal.TemporalAdjusters;

// Wall-clock recurrence. A shorter month never changes the user's chosen day.
final class ReminderTime {
    static ZonedDateTime next(String repeat, int day, LocalDate date, LocalTime time,
                              ZonedDateTime now, LocalDate delivered) {
        LocalDate start=now.toLocalDate();
        if(delivered!=null && !delivered.isBefore(start)) start=delivered.plusDays(1);
        for(int pass=0;pass<2;pass++){
            LocalDate d;
            switch(repeat){
                case "once": d=date; break;
                case "daily": d=start; break;
                case "weekly": d=start.with(TemporalAdjusters.nextOrSame(DayOfWeek.of(day))); break;
                case "monthly":
                    d=start.withDayOfMonth(Math.min(day,start.lengthOfMonth()));
                    if(d.isBefore(start)){
                        LocalDate m=start.withDayOfMonth(1).plusMonths(1);
                        d=m.withDayOfMonth(Math.min(day,m.lengthOfMonth()));
                    }
                    break;
                default: throw new IllegalArgumentException("repeat");
            }
            ZonedDateTime slot=d.atTime(time).atZone(now.getZone());
            if(!d.isBefore(start) && slot.isAfter(now))return slot;
            if("once".equals(repeat))return null;
            start=d.plusDays(1);
        }
        return null;
    }
}
