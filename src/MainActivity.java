package cn.xiaoqianbao.pocket;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.util.Base64;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import android.os.*;
import android.provider.Settings;
import android.util.AtomicFile;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final int EXPORT=41, IMPORT=42, PERMISSION=43, AVATAR=44, REPORT=45;
    private String reportData,reportFormat;
    private static final int LIMIT=12*1024*1024;
    private static final String ORIGIN="https://wallet.invalid/";
    private static final String CHANNEL="budget";
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final ExecutorService market=Executors.newFixedThreadPool(3);
    private final ExecutorService network=Executors.newSingleThreadExecutor();
    private volatile boolean backgrounded;
    private WebView view;
    private FrameLayout frame;
    private AtomicFile ledger;
    private NotificationManager nm;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        ledger=new AtomicFile(new File(getFilesDir(),"wallet.json"));
        nm=getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"预算提醒 · Budget alerts",NotificationManager.IMPORTANCE_HIGH));
        getWindow().setDecorFitsSystemWindows(false);
        getWindow().setNavigationBarContrastEnforced(false);
        frame=new FrameLayout(this);
        frame.setBackgroundColor(0xfff7f9f8);
        frame.setOnApplyWindowInsetsListener((v,w)->{
            Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(i.left,i.top,i.right,i.bottom);
            return WindowInsets.CONSUMED;
        });
        view=new WebView(this);
        frame.addView(view);
        setContentView(frame);
        view.setBackgroundColor(0xfff7f9f8);
        WebSettings s=view.getSettings();
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setJavaScriptEnabled(true);
        s.setTextZoom(100);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest request){
                String u=request.getUrl().toString();
                if(u.startsWith(ORIGIN)){
                    String name=u.substring(ORIGIN.length());
                    if(name.matches("index\\.html|banks/[a-z0-9]+\\.jpg|expanded\\.js|lexicon\\.js|smart\\.js|quick\\.js|metals\\.js|holdings\\.js|savings\\.js|flags/[a-z]{2}\\.svg|surface\\.js|surface\\.css|kane\\.js|app\\.js|i18n\\.js|core\\.js|theme\\.js|finance\\.js|views\\.js|catalog\\.js|plans\\.js|organizer\\.js|style\\.css")){
                        String mime=name.endsWith("jpg")?"image/jpeg":name.endsWith("svg")?"image/svg+xml":name.endsWith("js")?"application/javascript":name.endsWith("css")?"text/css":"text/html";
                        try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(name));}
                        catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        view.addJavascriptInterface(new Bridge(),"Wallet");
        if(Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
        view.loadUrl(ORIGIN+"index.html");
    }

    private void js(String script){
        runOnUiThread(()->{if(!isDestroyed()) view.evaluateJavascript(script,null);});
    }
    @Override protected void onStop(){
        backgrounded=true;
        super.onStop();
    }
    @Override protected void onResume(){
        super.onResume();
        if(view!=null) js("window.resumeWallet && resumeWallet(true)");
        if(backgrounded && view!=null) js("window.refreshQuotes && refreshQuotes()");
        backgrounded=false;
    }
    @Override public void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        js("window.syncTheme && syncTheme()");
    }
    private void back(){
        view.evaluateJavascript("window.goBack && goBack()",result->{
            if(!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onDestroy(){
        io.shutdown();
        network.shutdownNow();
        market.shutdownNow();
        view.destroy();
        super.onDestroy();
    }

    private synchronized byte[] read() throws IOException {
        try{return ledger.readFully();}
        catch(FileNotFoundException e){if(ledger.getBaseFile().exists()) throw e; return new byte[0];}
    }
    private synchronized boolean save(byte[] bytes){
        if(bytes.length>LIMIT)return false;
        FileOutputStream out=null;
        try{
            out=ledger.startWrite();
            out.write(bytes);
            ledger.finishWrite(out);
            return true;
        }catch(IOException e){ledger.failWrite(out);return false;}
    }
    private void result(String kind){js("window.fileResult && fileResult('"+kind+"')");}
    private void pick(Intent i,int code){
        try{startActivityForResult(i,code);}
        catch(ActivityNotFoundException e){result("fail");}
    }

    private boolean hasInternet(){
        ConnectivityManager manager=getSystemService(ConnectivityManager.class);
        NetworkCapabilities caps=manager.getNetworkCapabilities(manager.getActiveNetwork());
        return caps!=null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                && !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL);
    }
    // Request only a public quote sheet, without any ledger data or preferences.
    private static String fetchSheet(String domain) throws IOException{
        return fetchPublic("https://"+domain+"/sourcedb/whpj/","UTF-8");
    }
    private static String fetchPublic(String url,String charset) throws IOException{
        HttpsURLConnection c=(HttpsURLConnection)new URL(url).openConnection();
        c.setConnectTimeout(6500);c.setReadTimeout(6500);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
        c.setRequestProperty("Accept","*/*");
        try{
            if(c.getResponseCode()!=200)throw new IOException();
            try(InputStream in=c.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()){
                byte[] buffer=new byte[8192];int n;
                while((n=in.read(buffer))!=-1){
                    if(out.size()+n>524288)throw new IOException();
                    out.write(buffer,0,n);
                }
                return out.toString(charset);
            }
        }finally{c.disconnect();}
    }

    public final class Bridge {
        @JavascriptInterface public void channelLabels(String budgetName,String renewalsName){
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,budgetName,NotificationManager.IMPORTANCE_HIGH));
            nm.createNotificationChannel(new NotificationChannel("renewals",renewalsName,NotificationManager.IMPORTANCE_DEFAULT));
        }
        @JavascriptInterface public float textScale(){return getResources().getConfiguration().fontScale;}
        @JavascriptInterface public void confirmEntry(){
            runOnUiThread(()->{if(!isDestroyed())view.performHapticFeedback(HapticFeedbackConstants.CONFIRM);});
        }
        @JavascriptInterface public boolean systemDark(){
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void chrome(boolean dark, int rgb){
            runOnUiThread(()->{
                if(isDestroyed())return;
                int color=0xff000000 | rgb;
                view.setBackgroundColor(color);
                frame.setBackgroundColor(color);
                int light=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                WindowInsetsController ctl=getWindow().getInsetsController();
                if(ctl!=null)ctl.setSystemBarsAppearance(dark?0:light,light);
            });
        }
        @JavascriptInterface public String load(){
            try{return new String(read(),StandardCharsets.UTF_8);}
            catch(IOException e){return "error";}
        }
        @JavascriptInterface public boolean store(String json){return save(json.getBytes(StandardCharsets.UTF_8));}
        @JavascriptInterface public void renewals(String enabled){
            try{RenewalJob.schedule(MainActivity.this,enabled);}catch(RuntimeException ignored){}
        }
        @JavascriptInterface public boolean enabled(){
            NotificationChannel channel=nm.getNotificationChannel(CHANNEL);
            return nm.areNotificationsEnabled() && channel!=null && channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
        }
        @JavascriptInterface public boolean renewalsEnabled(){
            NotificationChannel channel=nm.getNotificationChannel("renewals");
            return nm.areNotificationsEnabled() && (channel==null||channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
        }
        @JavascriptInterface public boolean reminders(String json,String label){
            return ReminderReceiver.sync(MainActivity.this,json,label,false);
        }
        @JavascriptInterface public boolean remindersEnabled(){return ReminderReceiver.enabled(MainActivity.this);}
        @JavascriptInterface public void reminderSettings(){openNotifications(ReminderReceiver.CHANNEL);}
        @JavascriptInterface public boolean exactEnabled(){return ReminderReceiver.exact(MainActivity.this);}
        @JavascriptInterface public void exactSettings(){
            if(Build.VERSION.SDK_INT>=31)runOnUiThread(()->{
                Intent i=new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName()));
                try{startActivity(i);}catch(ActivityNotFoundException e){result("fail");}
            });
        }
        @JavascriptInterface public void renewalNotifications(){openNotifications("renewals");}
        @JavascriptInterface public void notifications(){openNotifications(CHANNEL);}
        private void openNotifications(String channel){
            runOnUiThread(()->{
                if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED
                        && !getPreferences(0).getBoolean("asked",false)){
                    getPreferences(0).edit().putBoolean("asked",true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                }else{
                    Intent intent=new Intent(nm.areNotificationsEnabled()?Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS:Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                    intent.putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName());
                    intent.putExtra(Settings.EXTRA_CHANNEL_ID,channel);
                    try{startActivity(intent);}catch(ActivityNotFoundException e){result("fail");}
                }
            });
        }
        @JavascriptInterface public void alert(String title,String body,boolean quiet){
            if(!enabled())return;
            PendingIntent tap=PendingIntent.getActivity(MainActivity.this,0,new Intent(MainActivity.this,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
            Notification n=new Notification.Builder(MainActivity.this,CHANNEL)
                .setContentTitle(title).setContentText(body).setSmallIcon(R.drawable.notice)
                .setContentIntent(tap).setOnlyAlertOnce(quiet).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).build();
            try{nm.notify(1,n);}catch(SecurityException ignored){}
        }
        @JavascriptInterface public void clearAlert(){nm.cancel(1);}
        @JavascriptInterface public void chooseAvatar(){
            runOnUiThread(()->pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .putExtra(Intent.EXTRA_LOCAL_ONLY,true).setType("image/*"),AVATAR));
        }
        // Only a validated public instrument code leaves the device, never a balance or quantity.
        @JavascriptInterface public void fetchMarket(String key){
            if(key==null||!key.matches("gold|(?:sh|sz|bj|jj)[0-9]{6}|hk[0-9]{5}|us[A-Z]{1,8}"))return;
            market.execute(()->{
                boolean gold=key.equals("gold");
                String body="";
                try{
                    if(hasInternet()){
                        body=fetchPublic(gold?"https://www.sge.com.cn/graph/quotations?instid=Au99.99"
                                :"https://qt.gtimg.cn/q="+key,gold?"UTF-8":"GBK");
                    }
                }catch(Exception ignored){}
                js("window.receiveMarket && receiveMarket("+JSONObject.quote(key)+","+JSONObject.quote(body)+")");
            });
        }
        @JavascriptInterface public String lastMetals(){return getPreferences(0).getString("metals","");}
        @JavascriptInterface public void cacheMetals(String data){
            if(data!=null&&data.length()<2048)getPreferences(0).edit().putString("metals",data).apply();
        }
        @JavascriptInterface public void fetchMetals(int request){
            market.execute(()->{
                String state="failed",body="";
                try{
                    if(backgrounded||!hasInternet())state="offline";
                    else{
                        String text=fetchPublic("https://qt.gtimg.cn/q=hf_XAU,hf_XAG,hf_XPT","GBK");
                        if(text.length()<8192&&text.contains("v_hf_")){
                            state="ok";body=text;
                        }
                    }
                }catch(Exception ignored){}
                js("window.receiveMetals && receiveMetals("+request+",'"+state+"',"+JSONObject.quote(body)+")");
            });
        }
        @JavascriptInterface public String lastQuotes(){return getPreferences(0).getString("quotes","");}
        @JavascriptInterface public void cacheQuotes(String data){
            if(data.length()<8192)getPreferences(0).edit().putString("quotes",data).apply();
        }
        @JavascriptInterface public void fetchQuotes(){
            network.execute(()->{
                if(!hasInternet()){js("receiveQuotes('offline')");return;}
                for(String domain:new String[]{"www.boc.cn","www.bankofchina.com"}){
                    try{
                        String html=fetchSheet(domain);
                        if(html.contains("现汇买入价")&&html.contains("美元")&&html.contains("日元")){
                            js("receiveQuotes('ok',"+JSONObject.quote(html)+")");
                            return;
                        }
                    }catch(Exception ignored){}
                }
                js("receiveQuotes('"+(hasInternet()?"failed":"offline")+"')");
            });
        }
        @JavascriptInterface public void report(String format,String name,String json){
            if(!format.matches("xlsx|csv|pdf")||!name.matches("[a-zA-Z0-9-]+"))return;
            runOnUiThread(()->{
                reportData=json;
                reportFormat=format;
                String mime=format.equals("xlsx")?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                    format.equals("pdf")?"application/pdf":"text/csv";
                pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mime).putExtra(Intent.EXTRA_TITLE,name+"."+format),REPORT);
            });
        }
        @JavascriptInterface public void backup(){
            runOnUiThread(()->pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Kane-"+java.time.LocalDate.now()+".json"),EXPORT));
        }
        @JavascriptInterface public void restore(){
            runOnUiThread(()->pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),IMPORT));
        }
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] grants){
        super.onRequestPermissionsResult(code,permissions,grants);
        if(code==PERMISSION)RenewalJob.check(this);
        js("window.resumeWallet && resumeWallet(true)");
    }
    @Override protected void onActivityResult(int code,int status,Intent data){
        super.onActivityResult(code,status,data);
        final String pending=reportData,format=reportFormat;
        if(code==REPORT){reportData=null;reportFormat=null;}
        if(status!=RESULT_OK || data==null || data.getData()==null)return;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme())){result("fail");return;}
        io.execute(()->{
            try{
                if(code==AVATAR){
                    ImageDecoder.Source source=ImageDecoder.createSource(getContentResolver(),uri);
                    Bitmap photo=ImageDecoder.decodeBitmap(source,(decoder,info,src)->{
                        int w=info.getSize().getWidth(),h=info.getSize().getHeight();
                        decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                        decoder.setTargetSampleSize(Math.max(1,Math.max(w,h)/768));
                    });
                    int w=photo.getWidth(),h=photo.getHeight(),side=Math.min(w,h);
                    Bitmap crop=Bitmap.createBitmap(256,256,Bitmap.Config.ARGB_8888);
                    Canvas canvas=new Canvas(crop);
                    canvas.drawColor(Color.WHITE);
                    canvas.drawBitmap(photo,new Rect((w-side)/2,(h-side)/2,(w-side)/2+side,(h-side)/2+side),
                        new Rect(0,0,256,256),new Paint(Paint.FILTER_BITMAP_FLAG));
                    ByteArrayOutputStream out=new ByteArrayOutputStream();
                    crop.compress(Bitmap.CompressFormat.JPEG,88,out);
                    photo.recycle();crop.recycle();
                    js("window.receiveAvatar && receiveAvatar('"+Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP)+"')");
                }else if(code==REPORT){
                    if(pending==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                        ReportWriter.write(out,format,new JSONObject(pending));
                    }
                    result("report");
                }else if(code==EXPORT){
                    byte[] bytes=read();
                    if(bytes.length==0)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){out.write(bytes);}
                    result("ok");
                }else if(code==IMPORT){
                    try(InputStream in=getContentResolver().openInputStream(uri); ByteArrayOutputStream out=new ByteArrayOutputStream()){
                        int n;
                        byte[] buffer=new byte[8192];
                        while((n=in.read(buffer))!=-1){
                            if(out.size()+n>LIMIT)throw new IOException();
                            out.write(buffer,0,n);
                        }
                        String quoted=JSONObject.quote(out.toString("UTF-8"));
                        js("window.receiveBackup && receiveBackup("+quoted+")");
                    }
                }
            }catch(Exception e){result("fail");}
        });
    }
}
