# General WebView JS interface
-keepclassmembers class fqcn.of.javascript.interface.for.webview {
   public *;
}

# Disable obfuscation (useful for debugging stack traces)
-dontobfuscate

# Keep React Native core components
-keep public class com.horcrux.svg.** {*;}

# Keep classes annotated with @DoNotStrip
-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keep @com.facebook.common.internal.DoNotStrip class *
-keepclassmembers class * {
    @com.facebook.proguard.annotations.DoNotStrip *;
    @com.facebook.common.internal.DoNotStrip *;
}

# Keep ReactProp annotations for React Native UI Manager
-keepclassmembers class *  {
  @com.facebook.react.uimanager.annotations.ReactProp <methods>;
}
-keepclassmembers class *  {
  @com.facebook.react.uimanager.annotations.ReactPropGroup <methods>;
}

# JavaScript and Native Modules for React Native
-keep class * extends com.facebook.react.bridge.JavaScriptModule { *; }
-keep class * extends com.facebook.react.bridge.NativeModule { *; }
-keepclassmembers,includedescriptorclasses class * { native <methods>; }

# Suppress warnings for React Native components
-dontwarn com.facebook.react.**
-dontwarn android.text.StaticLayout

# OkHttp
-keepattributes Signature
-keepattributes *Annotation*
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }
-dontwarn okhttp3.**

# Okio
-dontwarn java.nio.file.*
-dontwarn okio.**

# EventBus
-keepclassmembers class ** {
  @org.greenrobot.eventbus.Subscribe <methods>;
}
-keep enum org.greenrobot.eventbus.ThreadMode { *; }

# Firebase Components
-keep class io.invertase.firebase.** { *; }
-dontwarn io.invertase.firebase.**

# Firebase Dynamic Links
-keep class com.google.firebase.dynamiclinks.** { *; }
-dontwarn com.google.firebase.dynamiclinks.**

# Firebase Messaging
-keep class com.google.firebase.messaging.** { *; }
-dontwarn com.google.firebase.messaging.**

# Firebase Analytics
-keep class com.google.firebase.analytics.** { *; }
-dontwarn com.google.firebase.analytics.**

# Async Storage
-keep class com.reactnativecommunity.asyncstorage.** { *; }
-dontwarn com.reactnativecommunity.asyncstorage.**

# DateTime Picker
-keep class com.reactcommunity.rndatetimepicker.** { *; }
-dontwarn com.reactcommunity.rndatetimepicker.**

# Geolocation
-keep class com.reactnativecommunity.geolocation.** { *; }
-dontwarn com.reactnativecommunity.geolocation.**

# NetInfo
-keep class com.reactnativecommunity.netinfo.** { *; }
-dontwarn com.reactnativecommunity.netinfo.**

# App Center
-keep class com.microsoft.appcenter.** { *; }
-dontwarn com.microsoft.appcenter.**

# Expo Modules
-keep class expo.modules.** { *; }
-dontwarn expo.modules.**

# Gesture Handler
-keep class com.swmansion.gesturehandler.** { *; }
-dontwarn com.swmansion.gesturehandler.**

# Reanimated
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**

# NativeBase
-keep class com.nativebase.** { *; }
-dontwarn com.nativebase.**

# Keychain
-keep class com.oblador.keychain.** { *; }
-dontwarn com.oblador.keychain.**

# React Navigation
-keep class com.reactnavigation.** { *; }
-dontwarn com.reactnavigation.**

# Redux Toolkit
-keep class com.redux.** { *; }
-dontwarn com.redux.**

# Document Picker
-keep class com.reactnativedocumentpicker.** { *; }
-dontwarn com.reactnativedocumentpicker.**

# File System (react-native-fs)
-keep class com.rnfs.** { *; }
-dontwarn com.rnfs.**

# Fast Image
-keep class com.dylanvann.fastimage.** { *; }
-dontwarn com.dylanvann.fastimage.**

# JailMonkey
-keep class com.gantix.** { *; }
-dontwarn com.gantix.**

# Mime Magic
-keep class com.mimemagic.** { *; }
-dontwarn com.mimemagic.**

# Suppress warnings for React Native Community libraries
-keep class com.reactnativecommunity.** { *; }
-dontwarn com.reactnativecommunity.**

# Additional Optimizations
# Keep class names and members required for reflection-based libraries
-keepattributes *Annotation*
-keepclassmembers class ** {
    *;
}

# Strip out unused methods and classes
-dontwarn org.jetbrains.**
-dontwarn kotlinx.**

-keep class com.android.installreferrer.** { *; }
-dontwarn com.android.installreferrer.**

# JNA (Java Native Access) and VOSK speech recognition
-keep class com.sun.jna.** { *; }
-dontwarn com.sun.jna.**
-dontwarn java.awt.**
-dontwarn javax.swing.**

# VOSK Speech Recognition
-keep class org.vosk.** { *; }
-dontwarn org.vosk.**

# Handle missing AWT classes (not available on Android)
-dontwarn java.awt.Component
-dontwarn java.awt.GraphicsEnvironment
-dontwarn java.awt.HeadlessException
-dontwarn java.awt.Window

# Alphacephei VOSK
-keep class com.alphacephei.** { *; }
-dontwarn com.alphacephei.**