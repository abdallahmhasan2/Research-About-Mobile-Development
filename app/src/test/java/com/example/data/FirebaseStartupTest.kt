package com.example.data

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertNull
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class FirebaseStartupTest {

  @Test
  fun `missing Firebase configuration leaves default app unavailable`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val firebaseApp = initializeDefaultFirebaseApp(context)

    assertNull(firebaseApp)
    configureAppCheck(context, null, firebaseApp)
  }
}
