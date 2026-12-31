package com.example.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.devAtlasPrefs: DataStore<Preferences> by preferencesDataStore(
    name = "devatlas_preferences"
)

data class DevAtlasPrefs(
    val darkTheme: Boolean = true,
    val focusMinutes: Int = 25,
    val shortBreakMinutes: Int = 5,
    val longBreakMinutes: Int = 15,
)

class PreferencesManager(context: Context) {
    private val dataStore = context.applicationContext.devAtlasPrefs

    private object Keys {
        val DARK_THEME = booleanPreferencesKey("dark_theme")
        val FOCUS_MINUTES = intPreferencesKey("focus_minutes")
        val SHORT_BREAK_MINUTES = intPreferencesKey("short_break_minutes")
        val LONG_BREAK_MINUTES = intPreferencesKey("long_break_minutes")
    }

    val prefsFlow: Flow<DevAtlasPrefs> = dataStore.data.map { prefs ->
        DevAtlasPrefs(
            darkTheme = prefs[Keys.DARK_THEME] ?: true,
            focusMinutes = (prefs[Keys.FOCUS_MINUTES] ?: 25).coerceIn(5, 90),
            shortBreakMinutes = (prefs[Keys.SHORT_BREAK_MINUTES] ?: 5).coerceIn(1, 30),
            longBreakMinutes = (prefs[Keys.LONG_BREAK_MINUTES] ?: 15).coerceIn(5, 45),
        )
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        dataStore.edit { it[Keys.DARK_THEME] = enabled }
    }

    suspend fun setTimerDurations(focus: Int, shortBreak: Int, longBreak: Int) {
        dataStore.edit {
            it[Keys.FOCUS_MINUTES] = focus.coerceIn(5, 90)
            it[Keys.SHORT_BREAK_MINUTES] = shortBreak.coerceIn(1, 30)
            it[Keys.LONG_BREAK_MINUTES] = longBreak.coerceIn(5, 45)
        }
    }
}
