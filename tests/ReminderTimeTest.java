package cn.xiaoqianbao.pocket;
import java.time.*;
public class ReminderTimeTest {
    static void expect(String repeat,int day,String date,String time,String from,String sent,String zone,String expected){
        ZonedDateTime now=LocalDateTime.parse(from).atZone(ZoneId.of(zone));
        ZonedDateTime actual=ReminderTime.next(repeat,day,LocalDate.parse(date),LocalTime.parse(time),now,sent==null?null:LocalDate.parse(sent));
        String got=actual==null?"none":actual.toLocalDateTime().toString();
        if(!got.equals(expected))throw new AssertionError(expected+" vs "+got);
    }
    public static void main(String[] args){
        String cn="Asia/Shanghai",date="2026-12-16",start="2026-12-16T09:00";
        expect("monthly",1,date,"09:00",start,null,cn,"2027-01-01T09:00");
        expect("monthly",31,date,"09:00","2027-01-31T09:00",null,cn,"2027-02-28T09:00");
        expect("monthly",31,date,"09:00","2027-02-28T09:00",null,cn,"2027-03-31T09:00");
        expect("monthly",30,date,"09:00","2028-02-02T09:00",null,cn,"2028-02-29T09:00");
        expect("weekly",3,date,"09:00",start,null,cn,"2026-12-23T09:00");
        expect("daily",1,date,"09:01",start,null,cn,"2026-12-16T09:01");
        expect("daily",1,date,"09:01",start,date,cn,"2026-12-17T09:01");
        expect("once",1,date,"09:01",start,date,cn,"none");
        expect("once",1,date,"09:01",start,null,cn,"2026-12-16T09:01");
        expect("once",1,date,"08:01",start,null,cn,"none");
        expect("daily",1,date,"02:30","2027-03-14T01:00",null,"America/New_York","2027-03-14T03:30");
        System.out.println("11 reminder recurrence checks passed");
    }
}
