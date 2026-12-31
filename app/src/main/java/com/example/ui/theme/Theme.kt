package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val DevAtlasDarkColorScheme = darkColorScheme(
    primary = TealLuminous,
    onPrimary = OnTealDark,
    primaryContainer = TealContainerDark,
    onPrimaryContainer = TealLuminous,
    secondary = AmberPulse,
    onSecondary = OnAmberDark,
    secondaryContainer = AmberContainerDark,
    onSecondaryContainer = AmberPulse,
    tertiary = IndigoGlow,
    onTertiary = OnIndigoDark,
    tertiaryContainer = IndigoContainerDark,
    onTertiaryContainer = IndigoGlow,
    background = ObsidianVoid,
    onBackground = TextPrimaryDark,
    surface = ObsidianSurface,
    onSurface = TextPrimaryDark,
    surfaceVariant = ObsidianElevated,
    onSurfaceVariant = TextSecondaryDark,
    surfaceContainerLowest = ObsidianVoid,
    surfaceContainerLow = ObsidianSurface,
    surfaceContainer = ObsidianElevated,
    surfaceContainerHigh = ObsidianHighlight,
    surfaceContainerHighest = Color(0xFF2E3B4F),
    outline = ObsidianOutline,
    outlineVariant = ObsidianOutlineSubtle,
    error = CoralAlert,
    onError = Color(0xFF2B0000),
    errorContainer = CoralContainerDark,
    onErrorContainer = CoralAlert,
)

private val DevAtlasLightColorScheme = lightColorScheme(
    primary = TealDeep,
    onPrimary = OnTealLight,
    primaryContainer = TealContainerLight,
    onPrimaryContainer = Color(0xFF064E3B),
    secondary = AmberDeep,
    onSecondary = OnAmberLight,
    secondaryContainer = AmberContainerLight,
    onSecondaryContainer = Color(0xFF78350F),
    tertiary = IndigoDeep,
    onTertiary = OnIndigoLight,
    tertiaryContainer = IndigoContainerLight,
    onTertiaryContainer = Color(0xFF312E81),
    background = PaperCanvas,
    onBackground = TextPrimaryLight,
    surface = PaperSurface,
    onSurface = TextPrimaryLight,
    surfaceVariant = PaperElevated,
    onSurfaceVariant = TextSecondaryLight,
    surfaceContainerLowest = PaperSurface,
    surfaceContainerLow = Color(0xFFF8FAFC),
    surfaceContainer = PaperElevated,
    surfaceContainerHigh = PaperHighlight,
    surfaceContainerHighest = Color(0xFFD6E0EC),
    outline = PaperOutline,
    outlineVariant = PaperOutlineSubtle,
    error = CoralDeep,
    onError = Color.White,
    errorContainer = CoralContainerLight,
    onErrorContainer = Color(0xFF991B1B),
)

val DevAtlasShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(14.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun DevAtlasTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) DevAtlasDarkColorScheme else DevAtlasLightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = DevAtlasTypography,
        shapes = DevAtlasShapes,
        content = content,
    )
}
