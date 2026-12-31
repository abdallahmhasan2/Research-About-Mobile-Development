package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Logout
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Code
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.TaskAlt
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.CodeSnippet
import com.example.data.DevAtlasPrefs
import com.example.data.DevNote
import com.example.data.DevTask
import com.example.ui.theme.CodeAnnotation
import com.example.ui.theme.CodeBackground
import com.example.ui.theme.CodeComment
import com.example.ui.theme.CodeKeyword
import com.example.ui.theme.CodeNumber
import com.example.ui.theme.CodePlain
import com.example.ui.theme.CodeString
import com.example.ui.theme.JetBrainsMonoFontFamily

@Composable
fun SectionHeader(
    title: String,
    modifier: Modifier = Modifier,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null,
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleLarge,
            color = MaterialTheme.colorScheme.onBackground,
        )
        if (actionLabel != null && onAction != null) {
            Box(
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(onClick = onAction)
                    .padding(horizontal = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = actionLabel,
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
        }
    }
}

@Composable
fun EmptyVaultState(
    icon: ImageVector,
    title: String,
    subtitle: String,
    primaryActionLabel: String? = null,
    onPrimaryAction: (() -> Unit)? = null,
    secondaryActionLabel: String? = null,
    onSecondaryAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 24.dp, vertical = 32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(28.dp),
                )
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = title,
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            if (primaryActionLabel != null && onPrimaryAction != null) {
                Spacer(Modifier.height(18.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Button(
                        onClick = onPrimaryAction,
                        modifier = Modifier.heightIn(min = 48.dp),
                    ) {
                        Text(primaryActionLabel)
                    }
                    if (secondaryActionLabel != null && onSecondaryAction != null) {
                        OutlinedButton(
                            onClick = onSecondaryAction,
                            modifier = Modifier.heightIn(min = 48.dp),
                        ) {
                            Text(secondaryActionLabel)
                        }
                    }
                }
            }
        }
    }
}

private val CODE_KEYWORDS = setOf(
    "fun", "suspend", "val", "var", "class", "data", "object", "interface", "sealed",
    "return", "if", "else", "when", "for", "while", "try", "catch", "finally", "throw",
    "import", "package", "private", "public", "override", "async", "await", "const", "let",
    "function", "def", "from", "select", "where", "insert", "update", "delete", "fn", "pub",
    "struct", "impl", "match", "true", "false", "null", "None", "True", "False", "repeat",
)

fun highlightCode(code: String): AnnotatedString = buildAnnotatedString {
    val lines = code.split("\n")
    lines.forEachIndexed { idx, line ->
        val trimmed = line.trimStart()
        if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("--")) {
            pushStyle(SpanStyle(color = CodeComment, fontStyle = FontStyle.Italic))
            append(line)
            pop()
        } else {
            var i = 0
            while (i < line.length) {
                val ch = line[i]
                when {
                    ch == '"' || ch == '\'' -> {
                        val end = line.indexOf(ch, i + 1).let { if (it == -1) line.length else it + 1 }
                        pushStyle(SpanStyle(color = CodeString))
                        append(line.substring(i, end))
                        pop()
                        i = end
                    }
                    ch == '@' -> {
                        var end = i + 1
                        while (end < line.length && (line[end].isLetterOrDigit() || line[end] == '_')) end++
                        pushStyle(SpanStyle(color = CodeAnnotation))
                        append(line.substring(i, end))
                        pop()
                        i = end
                    }
                    ch.isDigit() -> {
                        var end = i + 1
                        while (end < line.length && (line[end].isLetterOrDigit() || line[end] == '.' || line[end] == '_')) end++
                        pushStyle(SpanStyle(color = CodeNumber))
                        append(line.substring(i, end))
                        pop()
                        i = end
                    }
                    ch.isLetter() || ch == '_' -> {
                        var end = i + 1
                        while (end < line.length && (line[end].isLetterOrDigit() || line[end] == '_')) end++
                        val word = line.substring(i, end)
                        if (word in CODE_KEYWORDS) {
                            pushStyle(SpanStyle(color = CodeKeyword, fontWeight = FontWeight.SemiBold))
                            append(word)
                            pop()
                        } else {
                            pushStyle(SpanStyle(color = CodePlain))
                            append(word)
                            pop()
                        }
                        i = end
                    }
                    else -> {
                        pushStyle(SpanStyle(color = CodePlain))
                        append(ch)
                        pop()
                        i++
                    }
                }
            }
        }
        if (idx < lines.lastIndex) append("\n")
    }
}

@Composable
fun CodeSyntaxView(
    code: String,
    language: String,
    onCopy: () -> Unit,
    modifier: Modifier = Modifier,
    maxLines: Int = Int.MAX_VALUE,
) {
    val highlighted = remember(code) { highlightCode(code) }
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(CodeBackground)
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp)),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF121822))
                .padding(start = 12.dp, end = 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = language.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                color = CodeAnnotation,
            )
            IconButton(
                onClick = onCopy,
                modifier = Modifier.testTag("copy_code_button"),
            ) {
                Icon(
                    imageVector = Icons.Rounded.ContentCopy,
                    contentDescription = "Copy code",
                    tint = CodePlain,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(12.dp),
        ) {
            Text(
                text = highlighted,
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 12.sp,
                lineHeight = 18.sp,
                maxLines = maxLines,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
fun SimpleMarkdownView(
    text: String,
    textColor: Color = MaterialTheme.colorScheme.onSurface,
    modifier: Modifier = Modifier,
) {
    val segments = remember(text) { parseMarkdownSegments(text) }
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        segments.forEach { seg ->
            when (seg) {
                is MdSegment.CodeBlock -> {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(CodeBackground)
                            .padding(10.dp),
                    ) {
                        if (seg.lang.isNotBlank()) {
                            Text(
                                text = seg.lang.uppercase(),
                                style = MaterialTheme.typography.labelSmall,
                                color = CodeAnnotation,
                            )
                            Spacer(Modifier.height(4.dp))
                        }
                        Text(
                            text = highlightCode(seg.code),
                            fontFamily = JetBrainsMonoFontFamily,
                            fontSize = 12.sp,
                            lineHeight = 17.sp,
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                        )
                    }
                }
                is MdSegment.Heading -> {
                    Text(
                        text = seg.content,
                        style = if (seg.level <= 2) MaterialTheme.typography.titleMedium else MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                is MdSegment.Bullet -> {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Text("•", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text(
                            text = formatInlineBold(seg.content),
                            style = MaterialTheme.typography.bodyMedium,
                            color = textColor,
                        )
                    }
                }
                is MdSegment.Paragraph -> {
                    if (seg.content.isNotBlank()) {
                        Text(
                            text = formatInlineBold(seg.content),
                            style = MaterialTheme.typography.bodyMedium,
                            color = textColor,
                        )
                    }
                }
            }
        }
    }
}

private sealed interface MdSegment {
    data class Heading(val level: Int, val content: String) : MdSegment
    data class Bullet(val content: String) : MdSegment
    data class CodeBlock(val lang: String, val code: String) : MdSegment
    data class Paragraph(val content: String) : MdSegment
}

private fun parseMarkdownSegments(raw: String): List<MdSegment> {
    val result = mutableListOf<MdSegment>()
    val lines = raw.split("\n")
    var inCode = false
    var codeLang = ""
    val codeBuf = StringBuilder()

    for (line in lines) {
        val trimmed = line.trim()
        if (trimmed.startsWith("```")) {
            if (!inCode) {
                inCode = true
                codeLang = trimmed.removePrefix("```").trim()
                codeBuf.clear()
            } else {
                result.add(MdSegment.CodeBlock(codeLang, codeBuf.toString().trimEnd()))
                inCode = false
                codeLang = ""
            }
            continue
        }
        if (inCode) {
            codeBuf.appendLine(line)
            continue
        }
        when {
            trimmed.startsWith("### ") -> result.add(MdSegment.Heading(3, trimmed.removePrefix("### ")))
            trimmed.startsWith("## ") -> result.add(MdSegment.Heading(2, trimmed.removePrefix("## ")))
            trimmed.startsWith("# ") -> result.add(MdSegment.Heading(1, trimmed.removePrefix("# ")))
            trimmed.startsWith("- ") || trimmed.startsWith("* ") -> result.add(MdSegment.Bullet(trimmed.drop(2)))
            trimmed.isNotEmpty() -> result.add(MdSegment.Paragraph(trimmed))
        }
    }
    if (inCode && codeBuf.isNotEmpty()) {
        result.add(MdSegment.CodeBlock(codeLang, codeBuf.toString().trimEnd()))
    }
    return result
}

private fun formatInlineBold(input: String): AnnotatedString = buildAnnotatedString {
    var i = 0
    while (i < input.length) {
        if (input.startsWith("**", i)) {
            val end = input.indexOf("**", i + 2)
            if (end != -1) {
                pushStyle(SpanStyle(fontWeight = FontWeight.Bold))
                append(input.substring(i + 2, end))
                pop()
                i = end + 2
                continue
            }
        }
        if (input[i] == '`') {
            val end = input.indexOf('`', i + 1)
            if (end != -1) {
                pushStyle(SpanStyle(fontFamily = JetBrainsMonoFontFamily, color = CodeAnnotation, fontSize = 12.sp))
                append(input.substring(i + 1, end))
                pop()
                i = end + 1
                continue
            }
        }
        append(input[i])
        i++
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun GlobalSearchSheet(
    tasks: List<DevTask>,
    notes: List<DevNote>,
    snippets: List<CodeSnippet>,
    onDismiss: () -> Unit,
    onSelectTask: () -> Unit,
    onSelectNote: () -> Unit,
    onSelectSnippet: () -> Unit,
    onAskAi: (String) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var query by remember { mutableStateOf("") }
    val q = query.trim().lowercase()

    val matchedTasks = remember(tasks, q) {
        if (q.isEmpty()) tasks.take(3) else tasks.filter {
            it.title.lowercase().contains(q) || it.tag.lowercase().contains(q) || it.description.lowercase().contains(q)
        }
    }
    val matchedNotes = remember(notes, q) {
        if (q.isEmpty()) notes.take(3) else notes.filter {
            it.title.lowercase().contains(q) || it.content.lowercase().contains(q) || it.category.lowercase().contains(q)
        }
    }
    val matchedSnippets = remember(snippets, q) {
        if (q.isEmpty()) snippets.take(3) else snippets.filter {
            it.title.lowercase().contains(q) || it.language.lowercase().contains(q) || it.code.lowercase().contains(q)
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(bottom = 24.dp),
        ) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("Search tasks, notes, snippets, or ask AI...") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { query = "" }) {
                            Icon(Icons.Rounded.Close, contentDescription = "Clear search")
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("global_search_input"),
            )
            Spacer(Modifier.height(12.dp))
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 420.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                if (q.isNotBlank()) {
                    item {
                        Surface(
                            onClick = { onAskAi(query); onDismiss() },
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.tertiaryContainer,
                            modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp),
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Icon(Icons.Rounded.AutoAwesome, contentDescription = null, tint = MaterialTheme.colorScheme.tertiary)
                                Text(
                                    text = "Ask DevAtlas AI: \"$query\"",
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onTertiaryContainer,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
                if (matchedTasks.isNotEmpty()) {
                    item { Text("TASKS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    items(matchedTasks, key = { "t_${it.id}" }) { task ->
                        SearchRow(
                            icon = Icons.Rounded.TaskAlt,
                            title = task.title,
                            subtitle = "${task.status} • ${task.priority}",
                            tint = MaterialTheme.colorScheme.primary,
                            onClick = { onSelectTask(); onDismiss() },
                        )
                    }
                }
                if (matchedNotes.isNotEmpty()) {
                    item { Text("NOTES", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    items(matchedNotes, key = { "n_${it.id}" }) { note ->
                        SearchRow(
                            icon = Icons.Rounded.Description,
                            title = note.title,
                            subtitle = note.category,
                            tint = MaterialTheme.colorScheme.secondary,
                            onClick = { onSelectNote(); onDismiss() },
                        )
                    }
                }
                if (matchedSnippets.isNotEmpty()) {
                    item { Text("SNIPPETS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                    items(matchedSnippets, key = { "s_${it.id}" }) { snip ->
                        SearchRow(
                            icon = Icons.Rounded.Code,
                            title = snip.title,
                            subtitle = snip.language,
                            tint = MaterialTheme.colorScheme.tertiary,
                            onClick = { onSelectSnippet(); onDismiss() },
                        )
                    }
                }
                if (matchedTasks.isEmpty() && matchedNotes.isEmpty() && matchedSnippets.isEmpty()) {
                    item {
                        Text(
                            text = "No matches found in your workspace.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 16.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SearchRow(
    icon: ImageVector,
    title: String,
    subtitle: String,
    tint: Color,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceContainer,
        modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(20.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountSettingsSheet(
    displayName: String,
    email: String,
    prefs: DevAtlasPrefs,
    onDismiss: () -> Unit,
    onToggleTheme: (Boolean) -> Unit,
    onSaveTimers: (Int, Int, Int) -> Unit,
    onLoadStarter: () -> Unit,
    onSignOut: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var focusMins by remember(prefs.focusMinutes) { mutableFloatStateOf(prefs.focusMinutes.toFloat()) }
    var shortMins by remember(prefs.shortBreakMinutes) { mutableFloatStateOf(prefs.shortBreakMinutes.toFloat()) }
    var longMins by remember(prefs.longBreakMinutes) { mutableFloatStateOf(prefs.longBreakMinutes.toFloat()) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.primaryContainer),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = displayName.firstOrNull()?.uppercase() ?: "D",
                        style = MaterialTheme.typography.titleLarge,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                Column {
                    Text(displayName.ifBlank { "Developer" }, style = MaterialTheme.typography.titleLarge)
                    Text(email.ifBlank { "Signed in with Google" }, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(
                        if (prefs.darkTheme) Icons.Rounded.DarkMode else Icons.Rounded.LightMode,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                    )
                    Text("Obsidian Dark Theme", style = MaterialTheme.typography.titleMedium)
                }
                Switch(
                    checked = prefs.darkTheme,
                    onCheckedChange = onToggleTheme,
                    modifier = Modifier.testTag("theme_switch"),
                )
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Rounded.Timer, contentDescription = null, tint = MaterialTheme.colorScheme.secondary)
                Text("Pomodoro Intervals", style = MaterialTheme.typography.titleMedium)
            }
            Column {
                Text("Focus: ${focusMins.toInt()} min", style = MaterialTheme.typography.bodySmall)
                Slider(value = focusMins, onValueChange = { focusMins = it }, valueRange = 5f..60f)
                Text("Short Break: ${shortMins.toInt()} min", style = MaterialTheme.typography.bodySmall)
                Slider(value = shortMins, onValueChange = { shortMins = it }, valueRange = 1f..15f)
                Text("Long Break: ${longMins.toInt()} min", style = MaterialTheme.typography.bodySmall)
                Slider(value = longMins, onValueChange = { longMins = it }, valueRange = 5f..30f)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = {
                        onSaveTimers(focusMins.toInt(), shortMins.toInt(), longMins.toInt())
                        onDismiss()
                    },
                    modifier = Modifier.weight(1f).heightIn(min = 48.dp),
                ) {
                    Text("Save Intervals")
                }
                OutlinedButton(
                    onClick = { onLoadStarter(); onDismiss() },
                    modifier = Modifier.weight(1f).heightIn(min = 48.dp),
                ) {
                    Text("Load Starter")
                }
            }
            OutlinedButton(
                onClick = { onDismiss(); onSignOut() },
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
                    .testTag("sign_out_button"),
            ) {
                Icon(Icons.AutoMirrored.Rounded.Logout, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Sign out")
            }
        }
    }
}
