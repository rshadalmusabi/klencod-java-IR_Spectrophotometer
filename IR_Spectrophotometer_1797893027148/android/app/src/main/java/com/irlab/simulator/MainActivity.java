package com.irlab.simulator;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.util.Log;
import android.widget.Toast;

public class MainActivity extends Activity {

private WebView webView;

@Override
protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    setContentView(R.layout.activity_main);

    webView = findViewById(R.id.webview);

    WebView.setWebContentsDebuggingEnabled(true);

    WebSettings settings = webView.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(true);
    settings.setAllowContentAccess(true);
    settings.setLoadsImagesAutomatically(true);

    webView.setWebChromeClient(new WebChromeClient() {
        @Override
        public boolean onConsoleMessage(
            android.webkit.ConsoleMessage consoleMessage) {

            Log.e("IR_WEB_ERROR",
                consoleMessage.message()
                + " Line: "
                + consoleMessage.lineNumber());

            return true;
        }
    });

    webView.setWebViewClient(new WebViewClient() {

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            Log.d("IR_WEB", "Page loaded: " + url);
        }

        @Override
        public void onReceivedError(
            WebView view,
            android.webkit.WebResourceRequest request,
            android.webkit.WebResourceError error) {

            Log.e("IR_WEB",
                "Loading error: " + error.getDescription());
        }
    });

    webView.loadUrl("file:///android_asset/index.html");
}

@Override
public void onBackPressed() {
    if (webView.canGoBack()) {
        webView.goBack();
    } else {
        super.onBackPressed();
    }
}

}