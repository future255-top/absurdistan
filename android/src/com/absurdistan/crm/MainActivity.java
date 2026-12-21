package com.absurdistan.crm;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.graphics.Color;

public class MainActivity extends Activity {
    private static final String HOME = "https://future255-top.github.io/absurdistan/";
    private static final String OFFLINE = "file:///android_asset/index.html";
    private WebView web;
    private boolean offline = false;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16,18,34));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setUserAgentString(settings.getUserAgentString() + " AbsurdistanAndroid/1.0");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("https".equals(u.getScheme()) && "future255-top.github.io".equals(u.getHost()) && u.getPath()!=null && u.getPath().startsWith("/absurdistan/")) return false;
                if ("file".equals(u.getScheme()) && OFFLINE.equals(u.toString())) return false;
                if ("https".equals(u.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,u)); } catch (Exception ignored) {}
                }
                return true;
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if(req.isForMainFrame()) fallback();
            }
            @Override public void onReceivedHttpError(WebView w, WebResourceRequest req, WebResourceResponse error) {
                if(req.isForMainFrame() && error.getStatusCode()>=400) fallback();
            }
            @Override public void onPageFinished(WebView w,String url) {
                w.evaluateJavascript("document.getElementById('installBtn')?.classList.remove('visible')",null);
            }
        });
        setContentView(web);
        if(saved==null || web.restoreState(saved)==null) web.loadUrl(HOME);
    }
    private void fallback() {
        if(offline) return;
        offline=true;
        web.post(new Runnable() {
            @Override public void run() {
                if (web != null) {
                    web.stopLoading();
                    web.loadUrl(OFFLINE);
                }
            }
        });
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if(web!=null)web.saveState(out);
    }
    @Override public void onBackPressed() {
        if(web!=null && web.canGoBack()){web.goBack();return;}
        new AlertDialog.Builder(this).setTitle("Ukončiť Absurdistan?").setMessage("Prebiehajúca hra sa pri ukončení môže stratiť.")
            .setNegativeButton("Pokračovať",null).setPositiveButton("Ukončiť",new android.content.DialogInterface.OnClickListener() {
                @Override public void onClick(android.content.DialogInterface dialog,int which) { finish(); }
            }).show();
    }
    @Override protected void onDestroy() {
        if(web!=null){web.destroy();web=null;}
        super.onDestroy();
    }
}
