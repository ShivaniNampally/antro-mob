package com.antro.contactManager

import android.Manifest
import android.content.ContentResolver
import android.content.ContentValues
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import android.provider.ContactsContract
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.reactnativecompressor.Utils.EventEmitterHandler.Companion.reactContext
import java.io.ByteArrayOutputStream
import java.io.File

class ContactManager(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "ContactManager"
    }

    /**
     * Updates the photo of a contact by rawContactId
     *
     * @param rawContactId Android raw contact ID
     * @param imagePath Path to the image file (must be local)
     */
    @ReactMethod
    fun updateContactImage(rawContactId: String, imagePath: String, promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M &&
                reactContext?.checkSelfPermission(Manifest.permission.WRITE_CONTACTS) != android.content.pm.PackageManager.PERMISSION_GRANTED
            ) {
                promise.reject("PERMISSION_DENIED", "WRITE_CONTACTS permission not granted")
                return
            }

            val file = File(imagePath.replace("file://", ""))
            if (!file.exists()) {
                promise.reject("FILE_NOT_FOUND", "Image file does not exist at: $imagePath")
                return
            }

            val bitmap = BitmapFactory.decodeFile(file.absolutePath)
            val imageBytes = ByteArrayOutputStream().apply {
                bitmap.compress(Bitmap.CompressFormat.JPEG, 90, this)
            }

            val values = ContentValues().apply {
                put(ContactsContract.Data.RAW_CONTACT_ID, rawContactId.toLong())
                put(
                    ContactsContract.Data.MIMETYPE,
                    ContactsContract.CommonDataKinds.Photo.CONTENT_ITEM_TYPE
                )
                put(ContactsContract.CommonDataKinds.Photo.PHOTO, imageBytes.toByteArray())
            }

            val resolver: ContentResolver? = reactContext?.contentResolver

            // Try update first
            val rowsUpdated = resolver?.update(
                ContactsContract.Data.CONTENT_URI,
                values,
                "${ContactsContract.Data.RAW_CONTACT_ID}=? AND ${ContactsContract.Data.MIMETYPE}=?",
                arrayOf(
                    rawContactId,
                    ContactsContract.CommonDataKinds.Photo.CONTENT_ITEM_TYPE
                )
            )

            if (rowsUpdated == 0) {
                resolver?.insert(ContactsContract.Data.CONTENT_URI, values)
            }

            promise.resolve("Image updated successfully")
        } catch (e: Exception) {
            promise.reject("UPDATE_FAILED", "Failed to update contact image: ${e.message}")
        }
    }
}
