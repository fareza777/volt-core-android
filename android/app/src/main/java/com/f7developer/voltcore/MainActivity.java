package com.f7developer.voltcore;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(F7BillingPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
