package com.antro.FavoriteContactsModule

import android.content.ContentValues
import android.database.Cursor
import android.provider.ContactsContract
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class FavoriteContactsModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "FavoriteContacts"
    }

    /**
     * Mark a contact as favorite (speed dial) by updating the STARRED field.
     */
    @ReactMethod
    fun markAsFavorite(contactId: String, isFavorite: Boolean, promise: Promise) {
        try {
            val contentResolver = reactApplicationContext.contentResolver
            val uri = ContactsContract.Contacts.CONTENT_URI

            val values = ContentValues()
            values.put(ContactsContract.Contacts.STARRED, if (isFavorite) 1 else 0)

            val selection = "${ContactsContract.Contacts._ID} = ?"
            val selectionArgs = arrayOf(contactId)

            val updatedRows = contentResolver.update(uri, values, selection, selectionArgs)

            if (updatedRows > 0) {
                promise.resolve("Success: Contact updated")
            } else {
                promise.reject("ERROR", "Failed to update contact")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Exception: ${e.localizedMessage}")
        }
    }

    /**
     * Check if a contact is marked as favorite.
     */
    @ReactMethod
    fun isContactFavorite(contactId: String, promise: Promise) {
        try {
            val contentResolver = reactApplicationContext.contentResolver
            val uri = ContactsContract.Contacts.CONTENT_URI
            val projection = arrayOf(ContactsContract.Contacts.STARRED)
            val selection = "${ContactsContract.Contacts._ID} = ?"
            val selectionArgs = arrayOf(contactId)

            val cursor: Cursor? =
                contentResolver.query(uri, projection, selection, selectionArgs, null)
            if (cursor != null && cursor.moveToFirst()) {
                val isFavorite = cursor.getInt(0) == 1
                cursor.close()
                promise.resolve(isFavorite)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.reject("ERROR", "Exception: ${e.localizedMessage}")
        }
    }
}
