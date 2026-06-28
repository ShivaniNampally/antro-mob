package com.antro

import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.bridge.Arguments
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {
    override fun getMainComponentName(): String = "Antro"

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        handleIntent(intent) // handle notification data when app is launched from killed state
    }

   override fun onNewIntent(intent: Intent){
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent) // handle notification data when app is in background
    }

    private fun handleIntent(intent: Intent?) {
        val reactContext = (application as MainApplication)
            .reactNativeHost
            .reactInstanceManager
            .currentReactContext

        if (reactContext != null && intent?.extras != null) {
            val params = Arguments.createMap()

            for (key in intent.extras!!.keySet()) {
                intent.extras?.getString(key)?.let { value ->
                    params.putString(key, value)
                }
            }

            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit("NotificationOpened", params)
        }
    }
}
