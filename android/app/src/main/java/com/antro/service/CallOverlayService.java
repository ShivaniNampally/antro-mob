package com.antro.service;

import android.util.Log;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;
import com.antro.R;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public class CallOverlayService extends Service {

    private static final String CHANNEL_ID = "call_channel_id";
    private static final String CHANNEL_NAME = "Call Overlay Service";
    private WindowManager windowManager;
    private View overlayView;
    private float initialTouchY;
    private int initialY;

    @Override
    public void onCreate() {
        super.onCreate();

        // Set up notification channel
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, CHANNEL_NAME, NotificationManager.IMPORTANCE_HIGH);
            NotificationManager notificationManager = getSystemService(NotificationManager.class);
            notificationManager.createNotificationChannel(channel);
        }

        // Start foreground service
        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID).setContentTitle("Incoming Call").setContentText("Antro is showing call overlay").setPriority(NotificationCompat.PRIORITY_HIGH).setAutoCancel(true).build();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(1, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL);
        } else {
            startForeground(1, notification);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Log.d("CallOverlayService", "Overlay permission granted: ");

        if (intent == null || !intent.hasExtra("phone_number")) {
            Log.d("CallOverlayService", "Intent is null or missing phone_number");
            return START_NOT_STICKY;
        }

        String phoneNumber = intent.getStringExtra("phone_number");
        Log.d("CallOverlayService", "Received phone number: " + phoneNumber);

        new Thread(() -> {
            boolean isSpam = false;
            JSONObject data = null;

            try {
                URL url = new URL("http://192.168.0.131:8003/callerid/identify/");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json; utf-8");
                conn.setDoOutput(true);

                String jsonInput = "{\"contact_identifier\": \"" + phoneNumber + "\"}";
                try (OutputStream os = conn.getOutputStream()) {
                    os.write(jsonInput.getBytes(StandardCharsets.UTF_8));
                }

                StringBuilder response = new StringBuilder();
                try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        response.append(line.trim());
                    }
                }

                JSONObject json = new JSONObject(response.toString());
                if (json.getBoolean("success")) {
                JSONObject responseData = json.getJSONObject("data");
                boolean isVerified = responseData.optBoolean("is_verified_ind", false);
                boolean isSpamInd = responseData.optBoolean("is_spam_ind", false);

                // Decide whether to show overlay or not
                if (isVerified && isSpamInd) {
                    data = responseData;
                    isSpam = true; // Show spam overlay
                } else if (isVerified) {
                    data = responseData;
                    isSpam = false; // Show trusted overlay
                } else {
                    // Do not show any overlay
                    return;
                }
                }


            } catch (Exception e) {
                e.printStackTrace();
            }

            if (data != null) {
                boolean finalIsSpam = isSpam;
                JSONObject finalData = data;
                new Handler(Looper.getMainLooper()).post(() -> showOverlay(phoneNumber, finalIsSpam, finalData));
            }
        }).start();

        return START_STICKY;
    }

    @SuppressLint({"ClickableViewAccessibility", "SetTextI18n"})
    private void showOverlay(String number, boolean isSpam, JSONObject data) {
        LayoutInflater inflater = LayoutInflater.from(this);
        overlayView = inflater.inflate(isSpam ? R.layout.overlay_spam : R.layout.overlay_trusted, null);

        final WindowManager.LayoutParams params = new WindowManager.LayoutParams(WindowManager.LayoutParams.MATCH_PARENT, 600, Build.VERSION.SDK_INT >= Build.VERSION_CODES.O ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED, PixelFormat.TRANSLUCENT);
        params.gravity = Gravity.CENTER;

        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        windowManager.addView(overlayView, params);

        // Drag to move
        overlayView.setOnTouchListener((v, event) -> {
            switch (event.getAction()) {
                case MotionEvent.ACTION_DOWN:
                    initialY = params.y;
                    initialTouchY = event.getRawY();
                    return true;
                case MotionEvent.ACTION_MOVE:
                    int deltaY = (int) (event.getRawY() - initialTouchY);
                    params.y = initialY + deltaY;
                    windowManager.updateViewLayout(overlayView, params);
                    return true;
            }
            return false;
        });

        // Set common fields
        ((TextView) overlayView.findViewById(R.id.phoneNumber)).setText(number);
        ((TextView) overlayView.findViewById(R.id.lastCall)).setText("Last call 0 min ago");

        // Close button
        overlayView.findViewById(R.id.close_button).setOnClickListener(v -> {
            if (overlayView != null) {
                windowManager.removeView(overlayView);
                overlayView = null;
            }
            stopSelf();
        });

        // Data binding
        if (data != null) {
            if (isSpam) {
                ((TextView) overlayView.findViewById(R.id.callerName)).setText("Spam Call");
                ((TextView) overlayView.findViewById(R.id.callerDetails)).setText("↑ " + data.optString("tag", "SALES") + " • " + data.optString("report_count", "5") + " spam reports");
                // ((TextView) overlayView.findViewById(R.id.locationTag)).setText(data.optString("location", "Unknown"));
            } else {
                ((TextView) overlayView.findViewById(R.id.callerName)).setText(data.optString("name_nn", "Unknown"));
                // ((TextView) overlayView.findViewById(R.id.callerDetails)).setText(data.optString("location", "Unknown"));
                ((TextView) overlayView.findViewById(R.id.trustScore)).setText("TRUSTED SCORE: 95 (HIGHLY TRUSTED)");

                String imageUrl = data.optString("profile_picture", "");
                if (!imageUrl.isEmpty()) {
                    new Thread(() -> {
                        try {
                            URL url = new URL(imageUrl);
                            Bitmap bmp = BitmapFactory.decodeStream(url.openConnection().getInputStream());
                            new Handler(Looper.getMainLooper()).post(() -> ((ImageView) overlayView.findViewById(R.id.profileImage)).setImageBitmap(bmp));
                        } catch (Exception ignored) {
                        }
                    }).start();
                }
            }
        }
    }

    @Override
    public void onDestroy() {
        if (overlayView != null) {
            ((WindowManager) getSystemService(WINDOW_SERVICE)).removeView(overlayView);
            overlayView = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
