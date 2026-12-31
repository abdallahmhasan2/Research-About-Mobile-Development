package com.example.data

import android.content.Context
import com.google.firebase.FirebaseApp

internal fun initializeDefaultFirebaseApp(context: Context): FirebaseApp? {
    val existingDefaultApp = FirebaseApp.getApps(context)
        .firstOrNull { it.name == FirebaseApp.DEFAULT_APP_NAME }
    return existingDefaultApp ?: FirebaseApp.initializeApp(context)
}
