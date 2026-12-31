package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Code
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.PushPin
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarBorder
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.CodeSnippet
import com.example.data.DevNote
import com.example.data.NoteCategory
import com.example.data.SUPPORTED_LANGUAGES
import com.example.ui.components.CodeSyntaxView
import com.example.ui.components.EmptyVaultState
import com.example.ui.components.SimpleMarkdownView
import com.example.ui.theme.JetBrainsMonoFontFamily

@Composable
fun KnowledgeScreen(
    notes: List<DevNote>,
    snippets: List<CodeSnippet>,
    onSaveNote: (DevNote) -> Unit,
    onToggleNotePin: (String, Boolean) -> Unit,
    onDeleteNote: (String) -> Unit,
    onSaveSnippet: (CodeSnippet) -> Unit,
    onToggleSnippetFav: (String, Boolean) -> Unit,
    onDeleteSnippet: (String) -> Unit,
    onCopiedMessage: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val clipboard = LocalClipboardManager.current
    var section by remember { mutableIntStateOf(0) } // 0=Notes, 1=Snippets
    var noteFilter by remember { mutableStateOf("ALL") }
    var langFilter by remember { mutableStateOf("ALL") }

    var editingNote by remember { mutableStateOf<DevNote?>(null) }
    var showNoteSheet by remember { mutableStateOf(false) }
    var editingSnippet by remember { mutableStateOf<CodeSnippet?>(null) }
    var showSnippetSheet by remember { mutableStateOf(false) }

    val filteredNotes = remember(notes, noteFilter) {
        val base = if (noteFilter == "ALL") notes else notes.filter { it.category == noteFilter }
        base.sortedByDescending { it.pinned }
    }
    val filteredSnippets = remember(snippets, langFilter) {
        val base = if (langFilter == "ALL") snippets
        else if (langFilter == "FAV") snippets.filter { it.favorite }
        else snippets.filter { it.language.equals(langFilter, ignoreCase = true) }
        base.sortedByDescending { it.favorite }
    }

    Column(modifier = modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("Knowledge Vault", style = MaterialTheme.typography.headlineMedium)
            Button(
                onClick = {
                    if (section == 0) {
                        editingNote = null; showNoteSheet = true
                    } else {
                        editingSnippet = null; showSnippetSheet = true
                    }
                },
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                modifier = Modifier.heightIn(min = 48.dp).testTag("vault_add_button"),
            ) {
                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(4.dp))
                Text(if (section == 0) "New Note" else "New Snippet")
            }
        }

        SingleChoiceSegmentedButtonRow(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
        ) {
            SegmentedButton(
                selected = section == 0,
                onClick = { section = 0 },
                shape = SegmentedButtonDefaults.itemShape(0, 2),
                icon = { Icon(Icons.Rounded.Description, contentDescription = null, modifier = Modifier.size(16.dp)) },
                label = { Text("Notes (${notes.size})") },
                modifier = Modifier.testTag("segment_notes"),
            )
            SegmentedButton(
                selected = section == 1,
                onClick = { section = 1 },
                shape = SegmentedButtonDefaults.itemShape(1, 2),
                icon = { Icon(Icons.Rounded.Code, contentDescription = null, modifier = Modifier.size(16.dp)) },
                label = { Text("Snippets (${snippets.size})") },
                modifier = Modifier.testTag("segment_snippets"),
            )
        }

        Spacer(Modifier.height(10.dp))

        if (section == 0) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                FilterChip(
                    selected = noteFilter == "ALL",
                    onClick = { noteFilter = "ALL" },
                    label = { Text("All") },
                    modifier = Modifier.heightIn(min = 48.dp),
                )
                NoteCategory.entries.forEach { cat ->
                    FilterChip(
                        selected = noteFilter == cat.name,
                        onClick = { noteFilter = cat.name },
                        label = { Text(cat.label) },
                        modifier = Modifier.heightIn(min = 48.dp),
                    )
                }
            }
            Spacer(Modifier.height(8.dp))

            if (filteredNotes.isEmpty()) {
                Box(Modifier.padding(16.dp)) {
                    EmptyVaultState(
                        icon = Icons.Rounded.Description,
                        title = "No notes saved",
                        subtitle = "Write Markdown specs, ADRs, bug logs, or sprint retros with instant templates.",
                        primaryActionLabel = "Draft an ADR",
                        onPrimaryAction = {
                            editingNote = DevNote(
                                title = "ADR: ",
                                category = NoteCategory.ADR.name,
                                content = "## Context\nDescribe the problem.\n\n## Decision\nWhat did we decide?\n\n## Consequences\n- Trade-offs and follow-ups",
                            )
                            showNoteSheet = true
                        },
                        secondaryActionLabel = "Blank Note",
                        onSecondaryAction = { editingNote = null; showNoteSheet = true },
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 28.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(filteredNotes, key = { it.id }) { note ->
                        NoteCard(
                            note = note,
                            onClick = { editingNote = note; showNoteSheet = true },
                            onTogglePin = { onToggleNotePin(note.id, !note.pinned) },
                            onDelete = { onDeleteNote(note.id) },
                        )
                    }
                }
            }
        } else {
            val activeLangs = remember(snippets) { snippets.map { it.language }.distinct().sorted() }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                FilterChip(selected = langFilter == "ALL", onClick = { langFilter = "ALL" }, label = { Text("All") }, modifier = Modifier.heightIn(min = 48.dp))
                FilterChip(selected = langFilter == "FAV", onClick = { langFilter = "FAV" }, label = { Text("Favorites") }, modifier = Modifier.heightIn(min = 48.dp))
                activeLangs.forEach { lang ->
                    FilterChip(selected = langFilter == lang, onClick = { langFilter = lang }, label = { Text(lang) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            Spacer(Modifier.height(8.dp))

            if (filteredSnippets.isEmpty()) {
                Box(Modifier.padding(16.dp)) {
                    EmptyVaultState(
                        icon = Icons.Rounded.Code,
                        title = "Snippet vault is empty",
                        subtitle = "Save reusable Kotlin, Python, SQL, TypeScript, or Bash snippets with syntax highlighting and one-tap copy.",
                        primaryActionLabel = "Add Snippet",
                        onPrimaryAction = { editingSnippet = null; showSnippetSheet = true },
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 28.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    items(filteredSnippets, key = { it.id }) { snippet ->
                        SnippetCard(
                            snippet = snippet,
                            onEdit = { editingSnippet = snippet; showSnippetSheet = true },
                            onCopy = {
                                clipboard.setText(AnnotatedString(snippet.code))
                                onCopiedMessage("Copied ${snippet.title}")
                            },
                            onToggleFav = { onToggleSnippetFav(snippet.id, !snippet.favorite) },
                            onDelete = { onDeleteSnippet(snippet.id) },
                        )
                    }
                }
            }
        }
    }

    if (showNoteSheet) {
        NoteEditorSheet(
            existing = editingNote,
            onDismiss = { showNoteSheet = false },
            onSave = { onSaveNote(it); showNoteSheet = false },
        )
    }

    if (showSnippetSheet) {
        SnippetEditorSheet(
            existing = editingSnippet,
            onDismiss = { showSnippetSheet = false },
            onSave = { onSaveSnippet(it); showSnippetSheet = false },
        )
    }
}

@Composable
private fun NoteCard(
    note: DevNote,
    onClick: () -> Unit,
    onTogglePin: () -> Unit,
    onDelete: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = MaterialTheme.shapes.large,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            1.dp,
            if (note.pinned) MaterialTheme.colorScheme.primary.copy(alpha = 0.55f) else MaterialTheme.colorScheme.outlineVariant,
        ),
        modifier = Modifier.fillMaxWidth().testTag("note_card"),
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                    Surface(shape = RoundedCornerShape(6.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                        Text(
                            text = NoteCategory.safeParse(note.category).label.uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                        )
                    }
                    Text(note.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                Row {
                    IconButton(onClick = onTogglePin) {
                        Icon(
                            Icons.Rounded.PushPin,
                            contentDescription = if (note.pinned) "Unpin note" else "Pin note",
                            tint = if (note.pinned) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    IconButton(onClick = onDelete) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete note", tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
                    }
                }
            }
            Text(
                text = note.content.replace("#", "").trim(),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 3,
                overflow = TextOverflow.Ellipsis,
            )
            if (note.tags.isNotEmpty()) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    note.tags.take(4).forEach { tag ->
                        Text("#$tag", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.tertiary)
                    }
                }
            }
        }
    }
}

@Composable
private fun SnippetCard(
    snippet: CodeSnippet,
    onEdit: () -> Unit,
    onCopy: () -> Unit,
    onToggleFav: () -> Unit,
    onDelete: () -> Unit,
) {
    Surface(
        onClick = onEdit,
        shape = MaterialTheme.shapes.large,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().testTag("snippet_card"),
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.weight(1f)) {
                    Text(snippet.title, style = MaterialTheme.typography.titleMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (snippet.description.isNotBlank()) {
                        Text(snippet.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
                Row {
                    IconButton(onClick = onToggleFav) {
                        Icon(
                            if (snippet.favorite) Icons.Rounded.Star else Icons.Rounded.StarBorder,
                            contentDescription = "Toggle favorite",
                            tint = if (snippet.favorite) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    IconButton(onClick = onDelete) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete snippet", tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
                    }
                }
            }
            CodeSyntaxView(code = snippet.code, language = snippet.language, onCopy = onCopy, maxLines = 10)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NoteEditorSheet(
    existing: DevNote?,
    onDismiss: () -> Unit,
    onSave: (DevNote) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var title by remember(existing) { mutableStateOf(existing?.title.orEmpty()) }
    var content by remember(existing) { mutableStateOf(existing?.content.orEmpty()) }
    var tagsRaw by remember(existing) { mutableStateOf(existing?.tags?.joinToString(", ").orEmpty()) }
    var category by remember(existing) { mutableStateOf(NoteCategory.safeParse(existing?.category.orEmpty())) }
    var previewMode by remember { mutableStateOf(false) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(if (existing?.id.isNullOrBlank()) "New Note" else "Edit Note", style = MaterialTheme.typography.headlineMedium)
                OutlinedButton(
                    onClick = { previewMode = !previewMode },
                    modifier = Modifier.heightIn(min = 48.dp),
                ) {
                    Text(if (previewMode) "Edit" else "Preview")
                }
            }
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                NoteCategory.entries.forEach { cat ->
                    FilterChip(selected = category == cat, onClick = { category = cat }, label = { Text(cat.label) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            OutlinedTextField(
                value = title,
                onValueChange = { title = it.take(160) },
                label = { Text("Title") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().testTag("note_title_input"),
            )
            if (previewMode) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    modifier = Modifier.fillMaxWidth().heightIn(min = 180.dp),
                ) {
                    Box(Modifier.padding(14.dp)) {
                        SimpleMarkdownView(content.ifBlank { "_Nothing to preview yet._" })
                    }
                }
            } else {
                OutlinedTextField(
                    value = content,
                    onValueChange = { content = it.take(20000) },
                    label = { Text("Markdown content") },
                    minLines = 6,
                    maxLines = 12,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            OutlinedTextField(
                value = tagsRaw,
                onValueChange = { tagsRaw = it },
                label = { Text("Tags (comma separated)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Button(
                onClick = {
                    val base = existing ?: DevNote()
                    onSave(
                        base.copy(
                            title = title.trim(),
                            content = content,
                            category = category.name,
                            tags = tagsRaw.split(",").map { it.trim() }.filter { it.isNotEmpty() }.take(10),
                        )
                    )
                },
                enabled = title.isNotBlank(),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp).testTag("save_note_button"),
            ) {
                Text("Save Note")
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SnippetEditorSheet(
    existing: CodeSnippet?,
    onDismiss: () -> Unit,
    onSave: (CodeSnippet) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var title by remember(existing) { mutableStateOf(existing?.title.orEmpty()) }
    var description by remember(existing) { mutableStateOf(existing?.description.orEmpty()) }
    var language by remember(existing) { mutableStateOf(existing?.language.orEmpty().ifBlank { "Kotlin" }) }
    var code by remember(existing) { mutableStateOf(existing?.code.orEmpty()) }
    var tagsRaw by remember(existing) { mutableStateOf(existing?.tags?.joinToString(", ").orEmpty()) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(if (existing?.id.isNullOrBlank()) "New Snippet" else "Edit Snippet", style = MaterialTheme.typography.headlineMedium)
            OutlinedTextField(
                value = title,
                onValueChange = { title = it.take(120) },
                label = { Text("Snippet title") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().testTag("snippet_title_input"),
            )
            Text("Language", style = MaterialTheme.typography.labelLarge)
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SUPPORTED_LANGUAGES.forEach { lang ->
                    FilterChip(selected = language == lang, onClick = { language = lang }, label = { Text(lang) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            OutlinedTextField(
                value = description,
                onValueChange = { description = it.take(500) },
                label = { Text("Description (optional)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            OutlinedTextField(
                value = code,
                onValueChange = { code = it.take(15000) },
                label = { Text("Code") },
                textStyle = TextStyle(fontFamily = JetBrainsMonoFontFamily, fontSize = 13.sp),
                minLines = 6,
                maxLines = 12,
                modifier = Modifier.fillMaxWidth().testTag("snippet_code_input"),
            )
            OutlinedTextField(
                value = tagsRaw,
                onValueChange = { tagsRaw = it },
                label = { Text("Tags (comma separated)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Button(
                onClick = {
                    val base = existing ?: CodeSnippet()
                    onSave(
                        base.copy(
                            title = title.trim(),
                            language = language,
                            description = description.trim(),
                            code = code,
                            tags = tagsRaw.split(",").map { it.trim() }.filter { it.isNotEmpty() }.take(10),
                        )
                    )
                },
                enabled = title.isNotBlank() && code.isNotBlank(),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp).testTag("save_snippet_button"),
            ) {
                Text("Save Snippet")
            }
        }
    }
}
