package com.antro.notifications

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.util.Log
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.antro.MainActivity
import com.antro.R
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.modules.core.DeviceEventManagerModule
import org.json.JSONObject
import java.lang.Runnable
import java.lang.reflect.Method

@ReactModule(name = NotifeeModule.NAME)
class NotifeeModule(private val reactApplicationContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactApplicationContext) {

    companion object {
        const val NAME = "NotifeeModule"
    }

    private val TAG = "NotifeeModule"
    private val PREFS_NAME = "NotifeeModulePrefs"
    private val PREF_KEY_CACHED_EVENT = "cached_profile_request"

    override fun getName(): String = NAME

    // ------------------------
    // JS-exposed: createChannel
    // ------------------------
    @ReactMethod
    fun createChannel(id: String, name: String, importance: Int, promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = NotificationChannel(id, name, importance).apply {
                    description = "Notification Channel for $name"
                }
                val manager =
                    reactApplicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                manager.createNotificationChannel(channel)
                promise.resolve("Channel Created: $name")
            } else {
                promise.reject("ERROR", "Notification Channels not supported below Android O")
            }
        } catch (e: Exception) {
            Log.e(TAG, "createChannel error: ${e.message}")
            promise.reject("ERROR", "createChannel error: ${e.message}")
        }
    }

    // -----------------------------
    // JS-exposed: displayNotification
    // -----------------------------
    @ReactMethod
    fun displayNotification(id: String, title: String, body: String, promise: Promise) {
        try {
            val context = reactApplicationContext
            val intent = Intent(context, MainActivity::class.java)

            val pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            // Android 13+ permission check
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                if (ActivityCompat.checkSelfPermission(
                        context, Manifest.permission.POST_NOTIFICATIONS
                    ) != PackageManager.PERMISSION_GRANTED
                ) {
                    promise.reject("ERROR", "Notification permission not granted")
                    requestNotificationPermission()
                    return
                }
            }

            val builder = NotificationCompat.Builder(context, id)
                .setSmallIcon(R.mipmap.app_icon_round)
                .setContentTitle(title)
                .setContentText(body)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(pendingIntent)
                .setAutoCancel(true)

            val notificationManager = NotificationManagerCompat.from(context)
            notificationManager.notify(System.currentTimeMillis().toInt(), builder.build())

            promise.resolve("Notification Displayed: $title")
        } catch (e: Exception) {
            Log.e(TAG, "displayNotification error: ${e.message}")
            promise.reject("ERROR", "displayNotification error: ${e.message}")
        }
    }

    // ------------------------
    // Internal: sendEvent helper (uses reflection for runOnJsQueueThread)
    // ------------------------
    private fun sendEvent(eventName: String, params: WritableMap) {
        try {
            // 1) Try to call runOnJsQueueThread via reflection (if available at runtime)
            try {
                val rcClass: Class<*> = reactApplicationContext::class.java
                val method: Method? = try {
                    rcClass.getMethod("runOnJsQueueThread", Runnable::class.java)
                } catch (nsme: NoSuchMethodException) {
                    null
                }

                if (method != null) {
                    // invoke it with a Runnable that does the emit
                    method.invoke(reactApplicationContext, Runnable {
                        try {
                            reactApplicationContext
                                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                                .emit(eventName, params)
                            Log.d(TAG, "Emitted event $eventName -> $params (via runOnJsQueueThread)")
                        } catch (inner: Exception) {
                            Log.w(TAG, "Failed to emit event inside runOnJsQueueThread: ${inner.message}")
                        }
                    })
                    return
                } else {
                    Log.w(TAG, "runOnJsQueueThread method not present — will fallback to direct emit")
                }
            } catch (e: Exception) {
                Log.w(TAG, "Reflection call for runOnJsQueueThread failed: ${e.message}")
            }

            // 2) Direct emit fallback
            reactApplicationContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
            Log.d(TAG, "Emitted event $eventName (direct fallback) -> $params")
        } catch (ex: Exception) {
            Log.e(TAG, "sendEvent failed: ${ex.message}")
        }
    }

    // ------------------------
    // Safe native entrypoint (no Promise)
    // ------------------------
    /**
     * Called from native code (e.g., FirebaseMessagingService) to emit or cache a profile request.
     * This avoids needing a Promise implementation at the callsite.
     */
    fun emitProfileRequestFromNative(verificationId: String, senderName: String?) {
        try {
            Log.d(TAG, "emitProfileRequestFromNative called -> vId=$verificationId sender=$senderName")
            val params: WritableMap = Arguments.createMap().apply {
                putString("verification_id", verificationId)
                putString("sender_name", senderName ?: "")
                putString("type", "verification")
            }

            if (reactApplicationContext.hasActiveCatalystInstance()) {
                Log.d(TAG, "React bridge active — emitting event now (emitProfileRequestFromNative)")
                sendEvent("ProfileRequestNotification", params)
                clearCachedEvent()
            } else {
                Log.w(TAG, "React bridge NOT active — caching event (emitProfileRequestFromNative)")
                cacheEvent(params)
            }
        } catch (e: Exception) {
            Log.e(TAG, "emitProfileRequestFromNative failed: ${e.message}")
        }
    }

    // ------------------------
    // Cache helpers (null-safe handling)
    // ------------------------
    private fun cacheEvent(params: WritableMap) {
        try {
            val prefs: SharedPreferences = reactApplicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val bundle: Bundle? = Arguments.toBundle(params)
            val obj = JSONObject()
            if (bundle != null) {
                val iterator = bundle.keySet().iterator()
                while (iterator.hasNext()) {
                    val key = iterator.next()
                    val value = bundle.get(key)
                    if (value != null) obj.put(key, value)
                }
            }
            prefs.edit().putString(PREF_KEY_CACHED_EVENT, obj.toString()).apply()
            Log.d(TAG, "Cached profile request event: ${obj.toString()}")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to cache event: ${e.message}")
        }
    }

    private fun clearCachedEvent() {
        try {
            val prefs: SharedPreferences = reactApplicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit().remove(PREF_KEY_CACHED_EVENT).apply()
            Log.d(TAG, "Cleared cached event")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to clear cached event: ${e.message}")
        }
    }

    // ------------------------
    // JS-exposed: retry cached event
    // ------------------------
    @ReactMethod
    fun retryCachedProfileRequest(promise: Promise) {
        try {
            val prefs: SharedPreferences = reactApplicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val json = prefs.getString(PREF_KEY_CACHED_EVENT, null)
            if (json.isNullOrEmpty()) {
                promise.resolve("no_cached_event")
                return
            }
            val obj = JSONObject(json)
            val params: WritableMap = Arguments.createMap().apply {
                if (obj.has("verification_id")) putString("verification_id", obj.getString("verification_id"))
                if (obj.has("sender_name")) putString("sender_name", obj.getString("sender_name"))
                if (obj.has("type")) putString("type", obj.getString("type"))
            }

            if (reactApplicationContext.hasActiveCatalystInstance()) {
                sendEvent("ProfileRequestNotification", params)
                clearCachedEvent()
                promise.resolve("emitted_cached_event")
            } else {
                promise.resolve("bridge_not_ready")
            }
        } catch (e: Exception) {
            Log.e(TAG, "retryCachedProfileRequest failed: ${e.message}")
            promise.reject("ERROR", "retryCachedProfileRequest failed: ${e.message}")
        }
    }

    // ------------------------
    // Android 13+ permission helper
    // ------------------------
    private fun requestNotificationPermission() {
        val activity = currentActivity
        if (activity != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ActivityCompat.requestPermissions(
                activity,
                arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                1001 // REQUEST_NOTIFICATION_PERMISSION_CODE
            )
        }
    }
}
