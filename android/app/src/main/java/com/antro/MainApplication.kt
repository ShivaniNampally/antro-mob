package com.antro

import android.annotation.SuppressLint
import android.app.Application
import android.content.pm.PackageManager
import android.os.Build
import androidx.annotation.RequiresApi
import androidx.core.app.ActivityCompat
import com.antro.CallLogsModule.CallLogsManagerPackage
import com.antro.FavoriteContactsModule.FavoriteContactsPackage
import com.antro.contactManager.ContactManagerPackage
import com.antro.notifications.MyNotifeePackage
import com.antro.permissions.OverlayPermissionPackage
import com.antro.camera.FaceLoginPackage
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.soloader.SoLoader
import com.google.firebase.FirebaseApp


class MainApplication : Application(), ReactApplication {

    override val reactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> = PackageList(this).packages.apply {
            // Add custom packages manually
            add(ContactManagerPackage()) // Register the custom contact manager package
            add(MyNotifeePackage()) // Register the custom notification package
            add(CallLogsManagerPackage()) // Register custom call logs manager package
            add(FavoriteContactsPackage()) // Register contact favorite manager package
            add(OverlayPermissionPackage()); // Overlay Module for system window
            add(FaceLoginPackage()); // Native face login package
        }

        override fun getJSMainModuleName(): String = "index"
        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG
        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }

    override val reactHost by lazy {
        getDefaultReactHost(applicationContext, reactNativeHost)
    }

    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
        SoLoader.init(this, false)

        // Handle notification permission request for Android 13+ (TIRAMISU)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestNotificationPermission()
        }

        if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
            // Load the native entry point if using the New Architecture
            load()
        }
    }

    @RequiresApi(Build.VERSION_CODES.TIRAMISU)
    @SuppressLint("VisibleForTests")
    private fun requestNotificationPermission() {
        val activity = reactNativeHost.reactInstanceManager.currentReactContext?.currentActivity
        if (activity != null && ActivityCompat.checkSelfPermission(
                this, android.Manifest.permission.POST_NOTIFICATIONS
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(
                activity, arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 1001
            )
        }
    }
}
