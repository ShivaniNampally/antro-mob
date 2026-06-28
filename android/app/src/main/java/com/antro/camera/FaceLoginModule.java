package com.antro.camera;

import android.app.Activity;
import android.content.Intent;
import androidx.annotation.NonNull;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

public class FaceLoginModule extends ReactContextBaseJavaModule implements ActivityEventListener {
    private static final int FACE_LOGIN_REQUEST = 4242;
    private Promise faceLoginPromise;

    public FaceLoginModule(ReactApplicationContext reactContext) {
        super(reactContext);
        // Register this module as an ActivityEventListener
        reactContext.addActivityEventListener(this);
    }

    @NonNull
    @Override
    public String getName() {
        return "FaceLoginModule";
    }

    // Called from JS: start the native face login activity
    @ReactMethod
    public void startFaceLogin(Promise promise) {
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("NO_ACTIVITY", "Current activity is null");
            return;
        }

        this.faceLoginPromise = promise;

        Intent intent = new Intent(currentActivity, CameraActivity.class);
        currentActivity.startActivityForResult(intent, FACE_LOGIN_REQUEST);
    }

    // Called when CameraActivity finishes
    @Override
    public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
        android.util.Log.d("FaceLoginModule", "📱 onActivityResult called - requestCode: " + requestCode + ", resultCode: " + resultCode);
        
        if (requestCode != FACE_LOGIN_REQUEST || faceLoginPromise == null) {
            android.util.Log.w("FaceLoginModule", "Ignoring result - wrong request code or null promise");
            return;
        }

        android.util.Log.d("FaceLoginModule", "📱 Processing CameraActivity result");
        
        WritableMap resultMap = Arguments.createMap();
        if (resultCode == Activity.RESULT_OK) {
            android.util.Log.d("FaceLoginModule", "📱 RESULT_OK received");
            resultMap.putBoolean("success", true);
            if (data != null && data.hasExtra("otp")) {
                String otp = data.getStringExtra("otp");
                android.util.Log.d("FaceLoginModule", "📱 OTP received: " + otp);
                resultMap.putString("otp", otp);
            }
            if (data != null && data.hasExtra("selfieUri")) {
                String selfieUri = data.getStringExtra("selfieUri");
                android.util.Log.d("FaceLoginModule", "📱 Selfie URI received: " + selfieUri);
                resultMap.putString("selfieUri", selfieUri);
            }
            android.util.Log.d("FaceLoginModule", "📱 Resolving promise with success");
            faceLoginPromise.resolve(resultMap);
        } else {
            android.util.Log.d("FaceLoginModule", "📱 RESULT not OK - resultCode: " + resultCode);
            resultMap.putBoolean("success", false);
            faceLoginPromise.resolve(resultMap);
        }
        faceLoginPromise = null;
        android.util.Log.d("FaceLoginModule", "📱 Promise resolved and cleared");
    }

    // Required by ActivityEventListener, but not used here
    @Override
    public void onNewIntent(Intent intent) { }
}

