package com.antro.notifications

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.antro.MainActivity
import com.antro.R
import com.facebook.react.ReactApplication
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import org.json.JSONObject

class MyFirebaseMessagingService : FirebaseMessagingService() {

    private val CHANNEL_ID = "default"
    private val PREFS_NAME = "NotifeeModulePrefs"
    private val PREF_KEY_CACHED_EVENT = "cached_profile_request"

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)

        val data = remoteMessage.data
        val verificationId = data["verification_id"]
        val senderName = data["sender_name"]

        if (verificationId.isNullOrEmpty()) {
            showFallbackNotification(
                remoteMessage.notification?.title ?: "New Notification",
                remoteMessage.notification?.body ?: "You have a new message"
            )
            return
        }

        val reactApp = application as? ReactApplication
        val reactInstanceManager = reactApp?.reactNativeHost?.reactInstanceManager
        val currentContext = reactInstanceManager?.currentReactContext

        if (currentContext != null && currentContext.hasActiveCatalystInstance()) {
            val params: WritableMap = Arguments.createMap().apply {
                putString("verification_id", verificationId)
                putString("sender_name", senderName ?: "")
                putString("type", "verification")
            }

            try {
                // Emit event directly to JS
                currentContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("ProfileRequestNotification", params)
                return
            } catch (_: Exception) {
                // fallback to native module
                try {
                    val module = currentContext.getNativeModule(NotifeeModule::class.java)
                    module?.emitProfileRequestFromNative(verificationId, senderName ?: "")
                    return
                } catch (_: Exception) { }
            }
        }

        cacheEventLocally(verificationId, senderName ?: "")
        showFallbackNotification(senderName ?: "Someone", "requested your profile")
    }

    private fun cacheEventLocally(verificationId: String, senderName: String) {
        try {
            val prefs: SharedPreferences =
                getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val json = JSONObject().apply {
                put("verification_id", verificationId)
                put("sender_name", senderName)
                put("type", "verification")
            }
            prefs.edit().putString(PREF_KEY_CACHED_EVENT, json.toString()).apply()
        } catch (_: Exception) { }
    }

    private fun showFallbackNotification(title: String, message: String) {
        try {
            val intent = Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            }

            val pendingIntent = PendingIntent.getActivity(
                this,
                (System.currentTimeMillis() % Int.MAX_VALUE).toInt(),
                intent,
                PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE
            )

            val icon = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                R.drawable.ic_small_icon
            } else {
                R.mipmap.app_icon_round
            }

            val builder = NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(icon)
                .setContentTitle(title)
                .setContentText(message)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(pendingIntent)

            val notificationManager =
                getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = android.app.NotificationChannel(
                    CHANNEL_ID,
                    "Default",
                    android.app.NotificationManager.IMPORTANCE_HIGH
                )
                notificationManager.createNotificationChannel(channel)
            }

            NotificationManagerCompat.from(this).notify(
                (System.currentTimeMillis() % Int.MAX_VALUE).toInt(),
                builder.build()
            )
        } catch (_: Exception) { }
    }
}
