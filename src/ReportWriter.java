package cn.xiaoqianbao.pocket;

import android.graphics.*;
import android.graphics.pdf.PdfDocument;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.zip.*;

final class ReportWriter {
    private static final String NS="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static final String REL="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private static final String PKG="http://schemas.openxmlformats.org/package/2006/relationships";
    private static final String XML="<?xml version=\"1.0\" encoding=\"UTF-8\"?>";
    private static final int[] WIDTH={79,94,88,88,110,105,208};

    static void write(OutputStream target,String fmt,JSONObject data) throws Exception {
        JSONArray lines=data.getJSONArray("lines");
        if(fmt.equals("pdf"))pdf(target,lines,data.getInt("header"));
        else if(fmt.equals("csv"))csv(target,lines);
        else xlsx(target,lines,data.getInt("header"));
    }
    private static void csv(OutputStream out,JSONArray lines) throws Exception{
        Writer w=new BufferedWriter(new OutputStreamWriter(out,StandardCharsets.UTF_8));
        w.write("\ufeff");
        for(int i=0;i<lines.length();i++){
            JSONArray row=lines.getJSONArray(i);
            for(int j=0;j<row.length();j++){
                if(j>0)w.write(',');
                Object v=row.get(j);
                if(v instanceof Number){w.write(v.toString());continue;}
                String s=v.toString();
                if(s.trim().matches("(?s)^[=+@-].*"))s="'"+s;
                w.write("\""+s.replace("\"","\"\"")+"\"");
            }
            w.write("\r\n");
        }
        w.flush();
    }
    private static String escape(String s){
        return s.replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]","")
            .replace("&","&amp;").replace("<","&lt;").replace(">","&gt;");
    }
    private static void entry(ZipOutputStream z,String file,String content) throws IOException {
        z.putNextEntry(new ZipEntry(file));
        z.write((XML+content).getBytes(StandardCharsets.UTF_8));
        z.closeEntry();
    }
    private static void xlsx(OutputStream out,JSONArray lines,int header) throws Exception{
        try(ZipOutputStream z=new ZipOutputStream(out)){
            entry(z,"[Content_Types].xml","<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">"
                +"<Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>"
                +"<Default Extension=\"xml\" ContentType=\"application/xml\"/>"
                +"<Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/>"
                +"<Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/>"
                +"<Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/></Types>");
            entry(z,"_rels/.rels","<Relationships xmlns=\""+PKG+"\"><Relationship Id=\"rId1\" Type=\""+REL+"/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>");
            entry(z,"xl/workbook.xml","<workbook xmlns=\""+NS+"\" xmlns:r=\""+REL+"\"><sheets><sheet name=\"Kane\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
            entry(z,"xl/_rels/workbook.xml.rels","<Relationships xmlns=\""+PKG+"\"><Relationship Id=\"rId1\" Type=\""+REL+"/worksheet\" Target=\"worksheets/sheet1.xml\"/>"
                +"<Relationship Id=\"rId2\" Type=\""+REL+"/styles\" Target=\"styles.xml\"/></Relationships>");
            entry(z,"xl/styles.xml","<styleSheet xmlns=\""+NS+"\"><fonts count=\"2\"><font><sz val=\"11\"/></font><font><b/><color rgb=\"FFFFFFFF\"/><sz val=\"11\"/></font></fonts>"
                +"<fills count=\"3\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill><fill><patternFill patternType=\"solid\"><fgColor rgb=\"FF215846\"/></patternFill></fill></fills>"
                +"<borders count=\"1\"><border/></borders><cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs>"
                +"<cellXfs count=\"3\"><xf xfId=\"0\"/><xf xfId=\"0\" fillId=\"2\" fontId=\"1\" applyFill=\"1\" applyFont=\"1\"/><xf xfId=\"0\" numFmtId=\"4\" applyNumberFormat=\"1\"/></cellXfs>"
                +"<cellStyles count=\"1\"><cellStyle name=\"Normal\" xfId=\"0\" builtinId=\"0\"/></cellStyles></styleSheet>");
            z.putNextEntry(new ZipEntry("xl/worksheets/sheet1.xml"));
            Writer w=new BufferedWriter(new OutputStreamWriter(z,StandardCharsets.UTF_8));
            w.write(XML+"<worksheet xmlns=\""+NS+"\"><cols>");
            for(int i=1;i<=WIDTH.length;i++)w.write("<col min=\""+i+"\" max=\""+i+"\" width=\""+(i==7?54:22)+"\" customWidth=\"1\"/>");
            w.write("</cols><sheetData>");
            for(int i=0;i<lines.length();i++){
                JSONArray row=lines.getJSONArray(i);
                w.write("<row r=\""+(i+1)+"\">");
                for(int j=0;j<row.length();j++){
                    Object v=row.get(j);
                    String ref=""+(char)('A'+j)+(i+1);
                    w.write("<c r=\""+ref+"\" ");
                    if(v instanceof Number)w.write("s=\"2\"><v>"+v+"</v></c>");
                    else w.write("s=\""+(i==0||i==header?1:0)+"\" t=\"inlineStr\"><is><t xml:space=\"preserve\">"+escape(v.toString())+"</t></is></c>");
                }
                w.write("</row>");
            }
            w.write("</sheetData></worksheet>");w.flush();z.closeEntry();
        }
    }
    private static int drawLine(Canvas c,Paint p,JSONArray row,int y,boolean heading,boolean summary) throws JSONException{
        p.setFakeBoldText(heading);p.setTextSize(10);
        int x=35;
        if(heading){
            p.setColor(0xff215846);c.drawRect(30,y-15,812,y+7,p);
        }
        int height=23;
        for(int j=0;j<row.length();j++){
            Object val=row.get(j);
            String s=val instanceof Number?String.format(java.util.Locale.ROOT,"%.2f",((Number)val).doubleValue()):val.toString();
            int width=summary?225:WIDTH[j];
            p.setColor(heading?Color.WHITE:0xff22312e);
            int offset=0;
            while(!s.isEmpty()){
                int len=Math.max(1,p.breakText(s,true,width-8,null));
                c.drawText(s.substring(0,len),x,y+offset,p);
                s=s.substring(len);offset+=13;
            }
            height=Math.max(height,offset+10);
            x+=width;
        }
        p.setFakeBoldText(false);p.setColor(0xffdde6e3);c.drawLine(30,y+height-16,812,y+height-16,p);
        return y+height;
    }
    private static void pdf(OutputStream out,JSONArray rows,int header) throws Exception{
        Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        PdfDocument doc=new PdfDocument();
        try{
            int i=0,pageNo=0;
            while(i<rows.length()){
                PdfDocument.Page page=doc.startPage(new PdfDocument.PageInfo.Builder(842,595,++pageNo).create());
                try{
                    Canvas c=page.getCanvas();
                    p.setColor(0xff215846);p.setTextSize(17);c.drawText(rows.getJSONArray(0).optString(0,"Kane"),30,36,p);
                    p.setTextSize(10);c.drawText(""+pageNo,790,36,p);
                    int y=68;
                    if(i>header){
                        y=drawLine(c,p,rows.getJSONArray(0),y,true,true);
                        y=drawLine(c,p,rows.getJSONArray(header),y,true,false);
                    }
                    while(i<rows.length()&&y<482){
                        y=drawLine(c,p,rows.getJSONArray(i),y,i==0||i==header,i<header);i++;
                    }
                }finally{doc.finishPage(page);}
            }
            doc.writeTo(out);
        }finally{doc.close();}
    }
}
