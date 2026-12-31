package com.example

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.DevAtlasAiRepository
import com.example.data.DevAtlasRepository
import com.example.data.PreferencesManager
import com.example.data.configureAppCheck
import com.example.data.initializeDefaultFirebaseApp
import com.example.ui.DevAtlasApp
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.FirebaseSetupRequiredScreen
import com.example.ui.theme.DevAtlasTheme
import com.example.viewmodel.DevAtlasViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Initialize Firebase and configure App Check before composing the UI.
        val firebaseApp = initializeDefaultFirebaseApp(this)
        configureAppCheck(this, intent, firebaseApp)
        enableEdgeToEdge()
        setContent {
            AppRoot(firebaseConfigured = firebaseApp != null)
        }
    }
}

@Composable
private fun AppRoot(firebaseConfigured: Boolean) {
    val context = LocalContext.current
    val prefsManager = remember(context) { PreferencesManager(context.applicationContext) }
    val prefs by prefsManager.prefsFlow.collectAsStateWithLifecycle(
        initialValue = com.example.data.DevAtlasPrefs()
    )

    DevAtlasTheme(darkTheme = prefs.darkTheme) {
        if (!firebaseConfigured) {
            FirebaseSetupRequiredScreen()
        } else {
            FirebaseConfiguredApp(
                context = context,
                prefsManager = prefsManager,
            )
        }
    }
}

@Composable
private fun FirebaseConfiguredApp(
    context: Context,
    prefsManager: PreferencesManager,
) {
    var currentUser by remember { mutableStateOf(Firebase.auth.currentUser) }
    DisposableEffect(Unit) {
        val listener = FirebaseAuth.AuthStateListener { auth ->
            currentUser = auth.currentUser
        }
        Firebase.auth.addAuthStateListener(listener)
        onDispose { Firebase.auth.removeAuthStateListener(listener) }
    }

    val user = currentUser
    if (user == null) {
        AuthScreen(onAuthSuccess = { currentUser = Firebase.auth.currentUser })
    } else {
        val uid = user.uid
        key(uid) {
            val db = remember(context) {
                FirebaseFirestore.getInstance(
                    context.applicationContext.getString(R.string.firestore_database_id)
                )
            }
            val viewModel: DevAtlasViewModel = viewModel(
                key = uid,
                factory = viewModelFactory {
                    initializer {
                        DevAtlasViewModel(
                            repository = DevAtlasRepository(db),
                            aiRepository = DevAtlasAiRepository(),
                            prefsManager = prefsManager,
                        )
                    }
                },
            )
            DevAtlasApp(
                viewModel = viewModel,
                displayName = user.displayName.orEmpty(),
                email = user.email.orEmpty(),
                onSignedOut = { currentUser = null },
            )
        }
    }
}
