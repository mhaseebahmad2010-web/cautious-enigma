package pk.drive.hd;
import android.app.Activity;import android.content.Intent;import android.net.Uri;import android.os.*;import android.view.*;import android.webkit.*;import android.widget.Toast;
/** Full-screen window for the game website: the game updates itself, the app stays the same. */
public class Main extends Activity{
  static final String HOST="hd.pakistan-drive.workers.dev",HOME="https://"+HOST+"/";
  WebView w;ValueCallback<Uri[]> pick;long back;
  @Override public void onCreate(Bundle b){super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if(Build.VERSION.SDK_INT>=28){WindowManager.LayoutParams p=getWindow().getAttributes();p.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;getWindow().setAttributes(p);}
    make();w.loadUrl(HOME);}
  void make(){
    w=new WebView(this);w.setBackgroundColor(0xff15181b);setContentView(w);hide();
    WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setTextZoom(100);
    w.setOverScrollMode(View.OVER_SCROLL_NEVER);w.addJavascriptInterface(new Share(),"PDApp");
    w.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(HOST.equals(u.getHost()))return false;if("https".equals(u.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){}return true;}
      @Override public void onPageStarted(WebView v,String u,android.graphics.Bitmap f){v.evaluateJavascript("if(!navigator.share)navigator.share=async d=>{PDApp.share([d.text,d.url].filter(Boolean).join('\\n'))}",null);}
      @Override public void onPageFinished(WebView v,String u){onPageStarted(v,u,null);}
      @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())v.loadDataWithBaseURL(HOME,"<meta name=viewport content='width=device-width'><body style='background:#15181b;color:#f5f3ee;font:18px sans-serif;display:grid;place-content:center;height:90vh;text-align:center'><h2>No internet connection</h2><p>Connect to the internet, then press the button.</p><button style='font-size:20px;padding:14px 26px' onclick='PDApp.again()'>Try again</button>","text/html","utf-8",null);}
      @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){((ViewGroup)v.getParent()).removeView(v);v.destroy();make();w.loadUrl(HOME);Toast.makeText(Main.this,"The phone ran out of memory. Choose Low or Medium graphics.",Toast.LENGTH_LONG).show();return true;}
    });
    w.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> c,FileChooserParams p){if(pick!=null)pick.onReceiveValue(null);pick=c;try{startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}catch(Exception e){pick=null;return false;}return true;}
    });}
  class Share{
    @JavascriptInterface public void share(String t){startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,t),"Invite friends"));}
    @JavascriptInterface public void again(){runOnUiThread(()->w.loadUrl(HOME));}}
  @Override protected void onActivityResult(int q,int r,Intent d){if(q==1&&pick!=null){pick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r,d));pick=null;}}
  void hide(){if(Build.VERSION.SDK_INT>=30){WindowInsetsController c=w.getWindowInsetsController();getWindow().setDecorFitsSystemWindows(false);c=getWindow().getDecorView().getWindowInsetsController();if(c!=null){c.hide(WindowInsets.Type.systemBars());c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);}}
    else w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
  @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)hide();}
  @Override protected void onPause(){super.onPause();w.onPause();}
  @Override protected void onResume(){super.onResume();w.onResume();}
  @Override protected void onDestroy(){w.destroy();super.onDestroy();}
  @Override public void onBackPressed(){long n=SystemClock.uptimeMillis();if(n-back<2500)finish();else{back=n;Toast.makeText(this,"Press back again to leave the game",Toast.LENGTH_SHORT).show();}}
}
