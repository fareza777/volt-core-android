package com.f7developer.voltcore;

import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.RelativeLayout;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        registerPlugin(F7BillingPlugin.class);
        super.onCreate(savedInstanceState);
        applyImmersiveLandscape();
        enforceBannerCentering();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyImmersiveLandscape();
        }
    }

    private void enforceBannerCentering() {
        View content = findViewById(android.R.id.content);
        if (!(content instanceof ViewGroup)) return;
        View first = ((ViewGroup) content).getChildAt(0);
        if (!(first instanceof ViewGroup)) return;
        ViewGroup root = (ViewGroup) first;
        root.setOnHierarchyChangeListener(new ViewGroup.OnHierarchyChangeListener() {
            @Override
            public void onChildViewAdded(View parent, View child) {
                if (child instanceof RelativeLayout) {
                    centerBannerContainer((RelativeLayout) child);
                    child.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
                        if (v instanceof RelativeLayout) {
                            centerBannerContainer((RelativeLayout) v);
                        }
                    });
                }
            }

            @Override
            public void onChildViewRemoved(View parent, View child) {
                // No-op
            }
        });
    }

    private void centerBannerContainer(RelativeLayout rl) {
        rl.setHorizontalGravity(Gravity.CENTER_HORIZONTAL);
        ViewGroup.LayoutParams raw = rl.getLayoutParams();
        if (raw instanceof CoordinatorLayout.LayoutParams) {
            CoordinatorLayout.LayoutParams lp = (CoordinatorLayout.LayoutParams) raw;
            if (lp.width != ViewGroup.LayoutParams.MATCH_PARENT || lp.leftMargin != 0 || lp.rightMargin != 0) {
                lp.width = ViewGroup.LayoutParams.MATCH_PARENT;
                lp.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
                lp.leftMargin = 0;
                lp.rightMargin = 0;
                rl.setLayoutParams(lp);
            }
        }
    }

    private void applyImmersiveLandscape() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View decor = getWindow().getDecorView();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decor);
        if (controller != null) {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsetsCompat.Type.systemBars());
        }
    }
}
