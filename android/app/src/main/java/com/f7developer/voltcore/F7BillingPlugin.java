package com.f7developer.voltcore;

import android.app.Activity;
import androidx.annotation.NonNull;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Collections;
import java.util.List;

/**
 * Native Google Play Billing v7 Plugin for VOLT CORE (F7 Developer).
 * Handles Remove Ads (USD 4.99) non-consumable purchase and Restore Purchase.
 */
@CapacitorPlugin(name = "F7Billing")
public class F7BillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient billingClient;
    private PluginCall pendingPurchaseCall;
    private String pendingProductId = "com.f7developer.voltcore.remove_ads";

    private void ensureConnected(Runnable onReady, PluginCall call) {
        if (billingClient == null) {
            billingClient = BillingClient.newBuilder(getContext())
                .setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        }
        if (billingClient.isReady()) {
            onReady.run();
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    onReady.run();
                } else {
                    JSObject res = new JSObject();
                    res.put("purchased", false);
                    res.put("restored", false);
                    res.put("message", "Google Play Billing unavailable: " + result.getDebugMessage());
                    call.resolve(res);
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                // Will reconnect on next request
            }
        });
    }

    @PluginMethod
    public void purchaseRemoveAds(PluginCall call) {
        String productId = call.getString("productId", "com.f7developer.voltcore.remove_ads");
        pendingProductId = productId;
        ensureConnected(() -> {
            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(productId)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()
                ))
                .build();

            billingClient.queryProductDetailsAsync(params, (billingResult, list) -> {
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK || list.isEmpty()) {
                    JSObject res = new JSObject();
                    res.put("purchased", false);
                    res.put("message", "Product not available yet on Google Play Console.");
                    call.resolve(res);
                    return;
                }
                Activity activity = getActivity();
                if (activity == null) {
                    call.reject("Activity unavailable");
                    return;
                }
                ProductDetails details = list.get(0);
                BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(
                        BillingFlowParams.ProductDetailsParams.newBuilder()
                            .setProductDetails(details)
                            .build()
                    ))
                    .build();
                pendingPurchaseCall = call;
                activity.runOnUiThread(() -> {
                    BillingResult launchRes = billingClient.launchBillingFlow(activity, flowParams);
                    if (launchRes.getResponseCode() != BillingClient.BillingResponseCode.OK && pendingPurchaseCall != null) {
                        PluginCall c = pendingPurchaseCall;
                        pendingPurchaseCall = null;
                        JSObject out = new JSObject();
                        out.put("purchased", false);
                        out.put("message", launchRes.getDebugMessage());
                        c.resolve(out);
                    }
                });
            });
        }, call);
    }

    @PluginMethod
    public void restorePurchases(PluginCall call) {
        String productId = call.getString("productId", "com.f7developer.voltcore.remove_ads");
        ensureConnected(() -> {
            QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP)
                .build();
            billingClient.queryPurchasesAsync(params, (result, purchases) -> {
                boolean owned = false;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    for (Purchase p : purchases) {
                        if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && p.getProducts().contains(productId)) {
                            owned = true;
                            acknowledgeIfNeeded(p);
                            break;
                        }
                    }
                }
                JSObject out = new JSObject();
                out.put("restored", owned);
                out.put("message", owned ? "Purchase restored." : "No previous Remove Ads purchase found.");
                call.resolve(out);
            });
        }, call);
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult result, List<Purchase> purchases) {
        if (pendingPurchaseCall == null) return;
        PluginCall call = pendingPurchaseCall;
        pendingPurchaseCall = null;
        JSObject out = new JSObject();
        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase p : purchases) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && p.getProducts().contains(pendingProductId)) {
                    acknowledgeIfNeeded(p);
                    out.put("purchased", true);
                    call.resolve(out);
                    return;
                }
            }
        } else if (result.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            out.put("purchased", true);
            call.resolve(out);
            return;
        }
        out.put("purchased", false);
        out.put("message", result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED
            ? "Purchase cancelled."
            : result.getDebugMessage());
        call.resolve(out);
    }

    private void acknowledgeIfNeeded(Purchase p) {
        if (!p.isAcknowledged() && billingClient != null) {
            AcknowledgePurchaseParams ack = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(p.getPurchaseToken())
                .build();
            billingClient.acknowledgePurchase(ack, br -> {});
        }
    }
}
