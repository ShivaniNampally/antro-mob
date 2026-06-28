package com.antro.CallLogsModule

import android.annotation.SuppressLint
import android.content.Context
import android.provider.CallLog
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CallLogsModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(
        reactContext
    ) {
    override fun getName(): String {
        return "CallLogsModule"
    }

  @ReactMethod
fun deleteCallLog(phoneNumber: String, promise: Promise) {
    try {
        val context: Context = reactApplicationContext
        val resolver = context.contentResolver
        val callLogUri = CallLog.Calls.CONTENT_URI

        // Normalize the input
        val normalizedInput = phoneNumber.replace(Regex("[^\\d]"), "")
        val lastDigits = if (normalizedInput.length > 7) normalizedInput.takeLast(7) else normalizedInput

        // Selection to match last 7 digits
        val selection = "${CallLog.Calls.NUMBER} LIKE ?"
        val selectionArgs = arrayOf("%$lastDigits")

        // Perform deletion in a single DB call
        val rowsDeleted = resolver.delete(callLogUri, selection, selectionArgs)

        if (rowsDeleted > 0) {
            promise.resolve("Deleted $rowsDeleted call log(s).")
        } else {
            promise.reject("Error", "No matching call logs found.")
        }
    } catch (e: Exception) {
        Log.e(TAG, "Error deleting call log", e)
        promise.reject("Error", e.message)
    }
}


    companion object {
        private const val TAG = "CallLogsModule"
    }
}
