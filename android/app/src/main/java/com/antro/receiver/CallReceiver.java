package com.antro.receiver;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;
import android.util.Log;

import com.antro.service.CallOverlayService;

public class CallReceiver extends BroadcastReceiver {

    private static final String TAG = "CallReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
        Log.d(TAG, "Phone state: " + state);

        if (TelephonyManager.EXTRA_STATE_RINGING.equals(state)) {
            String incomingNumber = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
            Log.d(TAG, "Incoming call from: " + incomingNumber);

            if (incomingNumber != null && !incomingNumber.isEmpty()) {
                Intent serviceIntent = new Intent(context, CallOverlayService.class);
                serviceIntent.putExtra("phone_number", incomingNumber);

                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                    Log.d(TAG, "Starting foreground service");
                    context.startForegroundService(serviceIntent);
                } else {
                    Log.d(TAG, "Starting background service");
                    context.startService(serviceIntent);
                }
            }
        }
    }
}
