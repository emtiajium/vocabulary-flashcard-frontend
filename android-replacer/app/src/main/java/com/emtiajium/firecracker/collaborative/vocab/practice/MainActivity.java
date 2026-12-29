package com.emtiajium.firecracker.collaborative.vocab.practice;

import android.content.res.Configuration;
import android.os.Bundle;
import android.os.Build;
import android.os.SystemClock;
import android.animation.ValueAnimator;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import ee.forgr.capacitor.social.login.GoogleProvider;
import ee.forgr.capacitor.social.login.SocialLoginPlugin;
import ee.forgr.capacitor.social.login.ModifiedMainActivityForSocialLoginPlugin;
import com.getcapacitor.PluginHandle;
import com.getcapacitor.Plugin;
import android.content.Intent;
import android.util.Log;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity implements ModifiedMainActivityForSocialLoginPlugin {

    private static final long SPLASH_TIMEOUT_MS = 3000;
    private static final long SPLASH_EXIT_MS = 180;
    private volatile boolean startupReady;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        long deadline = SystemClock.uptimeMillis() + SPLASH_TIMEOUT_MS;
        registerPlugin(SystemThemePlugin.class);
        registerPlugin(StartupSplashPlugin.class);
        super.onCreate(savedInstanceState);

        splashScreen.setKeepOnScreenCondition(() ->
            !startupReady && SystemClock.uptimeMillis() < deadline
        );
        splashScreen.setOnExitAnimationListener(provider -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ValueAnimator.areAnimatorsEnabled()) {
                provider.remove();
                return;
            }
            provider.getView().animate().alpha(0f).setDuration(SPLASH_EXIT_MS)
                .withEndAction(provider::remove).start();
        });

        if (getBridge() != null) {
            getBridge().getWebView().setBackgroundColor(getColor(R.color.splash_background));
        }
    }

    @CapacitorPlugin(name = "StartupSplash")
    public static class StartupSplashPlugin extends Plugin {
        @PluginMethod
        public void ready(PluginCall call) {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).startupReady = true;
            }
            call.resolve();
        }
    }

    @CapacitorPlugin(name = "SystemTheme")
    public static class SystemThemePlugin extends Plugin {
        @PluginMethod
        public void getTheme(PluginCall call) {
            int nightMode = getContext().getApplicationContext().getResources()
                .getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
            JSObject result = new JSObject();
            result.put("dark", nightMode == Configuration.UI_MODE_NIGHT_YES);
            call.resolve(result);
        }
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        this.toggleTheme(configuration);
    }

    private void toggleTheme(Configuration configuration) {
        Bridge bridge = getBridge();
        if (bridge == null) {
            return;
        }

        int nightMode = configuration.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (nightMode == Configuration.UI_MODE_NIGHT_YES) {
            bridge.eval("window.setDarkMode?.()", null);
        } else if (nightMode == Configuration.UI_MODE_NIGHT_NO) {
            bridge.eval("window.setLightMode?.()", null);
        }
    }

    // details are in https://capgo.app/docs/plugins/social-login/google/android/
    @Override
    public void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode >= GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MIN && requestCode < GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MAX) {
            PluginHandle pluginHandle = getBridge().getPlugin("SocialLogin");
            if (pluginHandle == null) {
                Log.i("Google Activity Result", "SocialLogin login handle is null");
                return;
            }
            Plugin plugin = pluginHandle.getInstance();
            if (!(plugin instanceof SocialLoginPlugin)) {
                Log.i("Google Activity Result", "SocialLogin plugin instance is not SocialLoginPlugin");
                return;
            }
            ((SocialLoginPlugin) plugin).handleGoogleLoginIntent(requestCode, data);
        }
    }


    // This function will never be called, leave it empty
    @Override
    public void IHaveModifiedTheMainActivityForTheUseWithSocialLoginPlugin() {}
}
