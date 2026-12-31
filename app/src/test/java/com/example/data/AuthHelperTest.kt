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
class AuthHelperTest {

  @Test
  fun `missing Google services configuration has no web client id`() {
    val context = ApplicationProvider.getApplicationContext<Context>()

    assertNull(context.defaultWebClientIdOrNull())
  }
}
