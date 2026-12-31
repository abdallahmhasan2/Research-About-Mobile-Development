package com.example.ui.screens

import android.util.Base64
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Book
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.Hub
import androidx.compose.material.icons.rounded.Link
import androidx.compose.material.icons.rounded.Public
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.DevGoal
import com.example.data.DiagramNode
import com.example.data.DiagramNodeType
import com.example.data.GoalStatus
import com.example.data.JournalEntry
import com.example.data.JournalMood
import com.example.ui.components.EmptyVaultState
import com.example.ui.theme.CodeBackground
import com.example.ui.theme.CodeString
import com.example.ui.theme.EmeraldOk
import com.example.ui.theme.JetBrainsMonoFontFamily
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID
import kotlin.math.roundToInt

@Composable
fun ToolsHubScreen(
    activeTool: com.example.data.ToolDestination,
    journalEntries: List<JournalEntry>,
    goals: List<DevGoal>,
    diagramNodes: List<DiagramNode>,
    onSelectTool: (com.example.data.ToolDestination) -> Unit,
    onSaveJournal: (JournalEntry) -> Unit,
    onDeleteJournal: (String) -> Unit,
    onSaveGoal: (DevGoal) -> Unit,
    onDeleteGoal: (String) -> Unit,
    onSaveNode: (DiagramNode) -> Unit,
    onMoveNode: (String, Double, Double) -> Unit,
    onToggleConnection: (DiagramNode, String) -> Unit,
    onDeleteNode: (String) -> Unit,
    onMessage: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    if (activeTool != com.example.data.ToolDestination.HUB) {
        BackHandler { onSelectTool(com.example.data.ToolDestination.HUB) }
    }

    Column(modifier = modifier.fillMaxSize()) {
        if (activeTool == com.example.data.ToolDestination.HUB) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Text("Developer Tools", style = MaterialTheme.typography.headlineMedium)
                    Spacer(Modifier.height(4.dp))
                    Text("Modular instruments from the DevAtlas desktop suite.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                item {
                    HubCard(
                        title = "Dev Journal",
                        subtitle = "${journalEntries.size} log${if (journalEntries.size == 1) "" else "s"} • Wins, blockers & mood",
                        icon = Icons.Rounded.Book,
                        tint = MaterialTheme.colorScheme.secondary,
                        onClick = { onSelectTool(com.example.data.ToolDestination.JOURNAL) },
                    )
                }
                item {
                    HubCard(
                        title = "Diagram Lab",
                        subtitle = "${diagramNodes.size} node${if (diagramNodes.size == 1) "" else "s"} • Interactive architecture canvas",
                        icon = Icons.Rounded.Hub,
                        tint = MaterialTheme.colorScheme.tertiary,
                        onClick = { onSelectTool(com.example.data.ToolDestination.DIAGRAMS) },
                    )
                }
                item {
                    HubCard(
                        title = "Goals & OKRs",
                        subtitle = "${goals.size} objective${if (goals.size == 1) "" else "s"} • Milestones & progress bars",
                        icon = Icons.Rounded.Flag,
                        tint = MaterialTheme.colorScheme.primary,
                        onClick = { onSelectTool(com.example.data.ToolDestination.GOALS) },
                    )
                }
                item {
                    HubCard(
                        title = "Dev Utilities",
                        subtitle = "JSON Formatter, Base64, Regex Tester, UUID & Timestamp",
                        icon = Icons.Rounded.Build,
                        tint = MaterialTheme.colorScheme.secondary,
                        onClick = { onSelectTool(com.example.data.ToolDestination.UTILITIES) },
                    )
                }
                item {
                    HubCard(
                        title = "Job Markets",
                        subtitle = "10 app languages × 10 countries • Demand & salary benchmarks",
                        icon = Icons.Rounded.Public,
                        tint = MaterialTheme.colorScheme.primary,
                        onClick = { onSelectTool(com.example.data.ToolDestination.MARKETS) },
                    )
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { onSelectTool(com.example.data.ToolDestination.HUB) }) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back to tools hub")
                }
                Text(activeTool.label, style = MaterialTheme.typography.headlineMedium)
            }
            when (activeTool) {
                com.example.data.ToolDestination.JOURNAL -> JournalView(journalEntries, onSaveJournal, onDeleteJournal)
                com.example.data.ToolDestination.DIAGRAMS -> DiagramCanvasView(diagramNodes, onSaveNode, onMoveNode, onToggleConnection, onDeleteNode)
                com.example.data.ToolDestination.GOALS -> GoalsView(goals, onSaveGoal, onDeleteGoal)
                com.example.data.ToolDestination.UTILITIES -> DevUtilitiesView(onMessage)
                com.example.data.ToolDestination.MARKETS -> MarketBenchmarksView()
                else -> Unit
            }
        }
    }
}

@Composable
private fun HubCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    tint: Color,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = MaterialTheme.shapes.large,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().heightIn(min = 84.dp),
    ) {
        Row(
            modifier = Modifier.padding(18.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(tint.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(26.dp))
            }
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleLarge)
                Spacer(Modifier.height(2.dp))
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

// --- DEV JOURNAL ---
@Composable
private fun JournalView(
    entries: List<JournalEntry>,
    onSave: (JournalEntry) -> Unit,
    onDelete: (String) -> Unit,
) {
    val todayKey = remember { SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()) }
    var mood by remember { mutableStateOf(JournalMood.FOCUSED) }
    var wins by remember { mutableStateOf("") }
    var blockers by remember { mutableStateOf("") }
    var tomorrowFocus by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Surface(
                shape = MaterialTheme.shapes.large,
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Log for $todayKey", style = MaterialTheme.typography.titleLarge)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        JournalMood.entries.forEach { m ->
                            FilterChip(selected = mood == m, onClick = { mood = m }, label = { Text(m.label) }, modifier = Modifier.heightIn(min = 48.dp))
                        }
                    }
                    OutlinedTextField(value = wins, onValueChange = { wins = it.take(4000) }, label = { Text("Shipped wins") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = blockers, onValueChange = { blockers = it.take(4000) }, label = { Text("Blockers / notes") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = tomorrowFocus, onValueChange = { tomorrowFocus = it.take(2000) }, label = { Text("Tomorrow's focus") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                    Button(
                        onClick = {
                            onSave(JournalEntry(dateKey = todayKey, mood = mood.name, wins = wins, blockers = blockers, tomorrowFocus = tomorrowFocus))
                            wins = ""; blockers = ""; tomorrowFocus = ""
                        },
                        enabled = wins.isNotBlank() || blockers.isNotBlank() || tomorrowFocus.isNotBlank(),
                        modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp).testTag("save_journal_button"),
                    ) {
                        Text("Save Daily Log")
                    }
                }
            }
        }
        items(entries, key = { it.id }) { entry ->
            Surface(
                shape = MaterialTheme.shapes.medium,
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(entry.dateKey, fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.titleSmall)
                            Surface(shape = RoundedCornerShape(6.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
                                Text(entry.mood, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                            }
                        }
                        IconButton(onClick = { onDelete(entry.id) }) {
                            Icon(Icons.Rounded.Delete, contentDescription = "Delete entry", modifier = Modifier.size(18.dp))
                        }
                    }
                    if (entry.wins.isNotBlank()) Text("Wins: ${entry.wins}", style = MaterialTheme.typography.bodySmall)
                    if (entry.blockers.isNotBlank()) Text("Blockers: ${entry.blockers}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (entry.tomorrowFocus.isNotBlank()) Text("Next: ${entry.tomorrowFocus}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
    }
}

// --- DIAGRAM CANVAS ---
@Composable
private fun DiagramCanvasView(
    nodes: List<DiagramNode>,
    onSaveNode: (DiagramNode) -> Unit,
    onMoveNode: (String, Double, Double) -> Unit,
    onToggleConnection: (DiagramNode, String) -> Unit,
    onDeleteNode: (String) -> Unit,
) {
    var showAddDialog by remember { mutableStateOf(false) }
    var connectSource by remember { mutableStateOf<DiagramNode?>(null) }
    val localPositions = remember { mutableStateMapOf<String, Offset>() }

    Column(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Button(onClick = { showAddDialog = true }, modifier = Modifier.heightIn(min = 48.dp).testTag("add_node_button")) {
                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("Add Node")
            }
            if (connectSource != null) {
                OutlinedButton(onClick = { connectSource = null }, modifier = Modifier.heightIn(min = 48.dp)) {
                    Text("Cancel Link")
                }
            }
            Spacer(Modifier.weight(1f))
            Text(
                text = if (connectSource != null) "Tap target node" else "Drag nodes",
                style = MaterialTheme.typography.labelSmall,
                color = if (connectSource != null) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        if (nodes.isEmpty()) {
            EmptyVaultState(
                icon = Icons.Rounded.Hub,
                title = "Blank Architecture Canvas",
                subtitle = "Add services, APIs, clients, or databases, then drag to arrange and tap link icons to connect edges.",
                primaryActionLabel = "Add First Node",
                onPrimaryAction = { showAddDialog = true },
            )
        } else {
            val gridColor = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f)
            val edgeColor = MaterialTheme.colorScheme.primary
            val density = LocalDensity.current

            BoxWithConstraints(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clip(RoundedCornerShape(18.dp))
                    .background(CodeBackground)
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(18.dp)),
            ) {
                val widthPx = with(density) { maxWidth.toPx() }
                val heightPx = with(density) { maxHeight.toPx() }

                Canvas(modifier = Modifier.fillMaxSize()) {
                    val step = 32.dp.toPx()
                    var x = step
                    while (x < size.width) {
                        drawLine(gridColor, Offset(x, 0f), Offset(x, size.height), strokeWidth = 1f)
                        x += step
                    }
                    var y = step
                    while (y < size.height) {
                        drawLine(gridColor, Offset(0f, y), Offset(size.width, y), strokeWidth = 1f)
                        y += step
                    }
                    val nodeMap = nodes.associateBy { it.id }
                    nodes.forEach { src ->
                        val p1 = localPositions[src.id] ?: Offset((src.posX * size.width).toFloat(), (src.posY * size.height).toFloat())
                        src.connections.forEach { targetId ->
                            val dst = nodeMap[targetId] ?: return@forEach
                            val p2 = localPositions[dst.id] ?: Offset((dst.posX * size.width).toFloat(), (dst.posY * size.height).toFloat())
                            val midX = (p1.x + p2.x) / 2f
                            val path = Path().apply {
                                moveTo(p1.x, p1.y)
                                cubicTo(midX, p1.y, midX, p2.y, p2.x, p2.y)
                            }
                            drawPath(path, color = edgeColor, style = Stroke(width = 3.dp.toPx()))
                        }
                    }
                }

                nodes.forEach { node ->
                    val currentPos = localPositions[node.id] ?: Offset(
                        (node.posX * widthPx).toFloat(),
                        (node.posY * heightPx).toFloat(),
                    )
                    val nodeColor = when (DiagramNodeType.safeParse(node.nodeType)) {
                        DiagramNodeType.CLIENT -> MaterialTheme.colorScheme.primary
                        DiagramNodeType.API -> MaterialTheme.colorScheme.tertiary
                        DiagramNodeType.DATABASE -> MaterialTheme.colorScheme.secondary
                        DiagramNodeType.SERVICE -> EmeraldOk
                        DiagramNodeType.NOTE -> MaterialTheme.colorScheme.outline
                    }
                    val isSelectedSource = connectSource?.id == node.id

                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(if (isSelectedSource) 2.5.dp else 1.5.dp, if (isSelectedSource) MaterialTheme.colorScheme.primary else nodeColor),
                        modifier = Modifier
                            .offset {
                                IntOffset(
                                    (currentPos.x - with(density) { 64.dp.toPx() }).roundToInt(),
                                    (currentPos.y - with(density) { 26.dp.toPx() }).roundToInt(),
                                )
                            }
                            .width(128.dp)
                            .pointerInput(node.id, widthPx, heightPx) {
                                detectDragGestures(
                                    onDragEnd = {
                                        val finalPos = localPositions[node.id] ?: return@detectDragGestures
                                        if (widthPx > 0 && heightPx > 0) {
                                            onMoveNode(
                                                node.id,
                                                (finalPos.x / widthPx).toDouble().coerceIn(0.08, 0.92),
                                                (finalPos.y / heightPx).toDouble().coerceIn(0.08, 0.92),
                                            )
                                        }
                                    },
                                    onDrag = { change, dragAmount ->
                                        change.consume()
                                        val prev = localPositions[node.id] ?: currentPos
                                        localPositions[node.id] = Offset(
                                            (prev.x + dragAmount.x).coerceIn(40f, widthPx - 40f),
                                            (prev.y + dragAmount.y).coerceIn(40f, heightPx - 40f),
                                        )
                                    },
                                )
                            }
                            .clickable {
                                val src = connectSource
                                if (src != null && src.id != node.id) {
                                    onToggleConnection(src, node.id)
                                    connectSource = null
                                }
                            },
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(node.nodeType, style = MaterialTheme.typography.labelSmall, color = nodeColor)
                            Text(node.label, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(CircleShape)
                                        .clickable { connectSource = node },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(Icons.Rounded.Link, contentDescription = "Link node", tint = nodeColor, modifier = Modifier.size(16.dp))
                                }
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(CircleShape)
                                        .clickable {
                                            localPositions.remove(node.id)
                                            onDeleteNode(node.id)
                                        },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Delete node", tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(15.dp))
                                }
                            }
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(8.dp))
    }

    if (showAddDialog) {
        var label by remember { mutableStateOf("") }
        var nodeType by remember { mutableStateOf(DiagramNodeType.SERVICE) }
        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("Add Architecture Node") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(value = label, onValueChange = { label = it.take(60) }, label = { Text("Node label") }, singleLine = true)
                    Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        DiagramNodeType.entries.forEach { t ->
                            FilterChip(selected = nodeType == t, onClick = { nodeType = t }, label = { Text(t.label) })
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onSaveNode(
                            DiagramNode(
                                label = label.trim(),
                                nodeType = nodeType.name,
                                posX = 0.25 + ((nodes.size * 0.19) % 0.55),
                                posY = 0.25 + ((nodes.size * 0.17) % 0.55),
                            )
                        )
                        showAddDialog = false
                    },
                    enabled = label.isNotBlank(),
                ) { Text("Add") }
            },
            dismissButton = { TextButton(onClick = { showAddDialog = false }) { Text("Cancel") } },
        )
    }
}

// --- GOALS / OKRs ---
@Composable
private fun GoalsView(
    goals: List<DevGoal>,
    onSave: (DevGoal) -> Unit,
    onDelete: (String) -> Unit,
) {
    var showDialog by remember { mutableStateOf(false) }

    Column(modifier = Modifier.fillMaxSize()) {
        Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
            Button(onClick = { showDialog = true }, modifier = Modifier.heightIn(min = 48.dp)) {
                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("New Objective")
            }
        }
        if (goals.isEmpty()) {
            Box(Modifier.padding(16.dp)) {
                EmptyVaultState(
                    icon = Icons.Rounded.Flag,
                    title = "No goals defined",
                    subtitle = "Set quarterly OKRs with measurable key results and track completion percentages.",
                    primaryActionLabel = "Create Goal",
                    onPrimaryAction = { showDialog = true },
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(goals, key = { it.id }) { goal ->
                    var sliderVal by remember(goal.id, goal.progress) { mutableFloatStateOf(goal.progress.toFloat()) }
                    Surface(
                        shape = MaterialTheme.shapes.large,
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                                Column(Modifier.weight(1f)) {
                                    Text(goal.timeframe.uppercase(), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                    Text(goal.title, style = MaterialTheme.typography.titleMedium)
                                }
                                Text("${sliderVal.roundToInt()}%", fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                                IconButton(onClick = { onDelete(goal.id) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Delete goal", modifier = Modifier.size(18.dp))
                                }
                            }
                            LinearProgressIndicator(
                                progress = { (sliderVal / 100f).coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(6.dp)),
                            )
                            Slider(
                                value = sliderVal,
                                onValueChange = { sliderVal = it },
                                onValueChangeFinished = {
                                    onSave(goal.copy(progress = sliderVal.roundToInt().toLong()))
                                },
                                valueRange = 0f..100f,
                            )
                            goal.keyResults.forEach { kr ->
                                Text("• $kr", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showDialog) {
        var title by remember { mutableStateOf("") }
        var timeframe by remember { mutableStateOf("Q1 2027") }
        var krs by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showDialog = false },
            title = { Text("New Goal / OKR") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it.take(160) }, label = { Text("Objective title") }, singleLine = true)
                    OutlinedTextField(value = timeframe, onValueChange = { timeframe = it.take(40) }, label = { Text("Timeframe") }, singleLine = true)
                    OutlinedTextField(value = krs, onValueChange = { krs = it }, label = { Text("Key results (one per line)") }, minLines = 3)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onSave(
                            DevGoal(
                                title = title.trim(),
                                timeframe = timeframe.trim().ifBlank { "Q1 2027" },
                                progress = 0L,
                                status = GoalStatus.ACTIVE.name,
                                keyResults = krs.lines().map { it.trim() }.filter { it.isNotEmpty() }.take(15),
                            )
                        )
                        showDialog = false
                    },
                    enabled = title.isNotBlank(),
                ) { Text("Save") }
            },
            dismissButton = { TextButton(onClick = { showDialog = false }) { Text("Cancel") } },
        )
    }
}

// --- DEV UTILITIES ---
@Composable
private fun DevUtilitiesView(onMessage: (String) -> Unit) {
    val clipboard = LocalClipboardManager.current
    val tabs = listOf("JSON", "Base64", "Regex", "UUID", "Time")
    var selectedTab by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 6.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            tabs.forEachIndexed { idx, label ->
                FilterChip(selected = selectedTab == idx, onClick = { selectedTab = idx }, label = { Text(label) }, modifier = Modifier.heightIn(min = 48.dp))
            }
        }

        when (selectedTab) {
            0 -> { // JSON Formatter
                var raw by remember { mutableStateOf("{\"app\":\"DevAtlas\",\"offline\":true,\"tools\":26}") }
                var output by remember { mutableStateOf("") }
                OutlinedTextField(value = raw, onValueChange = { raw = it }, label = { Text("JSON input") }, textStyle = TextStyle(fontFamily = JetBrainsMonoFontFamily, fontSize = 12.sp), minLines = 5, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = {
                        output = try {
                            val trimmed = raw.trim()
                            if (trimmed.startsWith("[")) JSONArray(trimmed).toString(2) else JSONObject(trimmed).toString(2)
                        } catch (e: Exception) {
                            "Invalid JSON: ${e.message}"
                        }
                    }, modifier = Modifier.heightIn(min = 48.dp)) { Text("Format") }
                    OutlinedButton(onClick = {
                        output = try {
                            val trimmed = raw.trim()
                            if (trimmed.startsWith("[")) JSONArray(trimmed).toString() else JSONObject(trimmed).toString()
                        } catch (e: Exception) {
                            "Invalid JSON: ${e.message}"
                        }
                    }, modifier = Modifier.heightIn(min = 48.dp)) { Text("Minify") }
                }
                if (output.isNotEmpty()) UtilityOutputBox(output) { clipboard.setText(AnnotatedString(output)); onMessage("JSON copied") }
            }
            1 -> { // Base64
                var input by remember { mutableStateOf("DevAtlas mobile workspace") }
                var output by remember { mutableStateOf("") }
                OutlinedTextField(value = input, onValueChange = { input = it }, label = { Text("Text or Base64") }, minLines = 3, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = {
                        output = Base64.encodeToString(input.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
                    }, modifier = Modifier.heightIn(min = 48.dp)) { Text("Encode") }
                    OutlinedButton(onClick = {
                        output = try {
                            String(Base64.decode(input.trim(), Base64.DEFAULT), Charsets.UTF_8)
                        } catch (e: Exception) { "Decode error: ${e.message}" }
                    }, modifier = Modifier.heightIn(min = 48.dp)) { Text("Decode") }
                }
                if (output.isNotEmpty()) UtilityOutputBox(output) { clipboard.setText(AnnotatedString(output)); onMessage("Result copied") }
            }
            2 -> { // Regex Tester
                var pattern by remember { mutableStateOf("\\b[A-Z]{2,}-\\d+\\b") }
                var sample by remember { mutableStateOf("Shipped DEV-104 and fixed API-289 before standup.") }
                OutlinedTextField(value = pattern, onValueChange = { pattern = it }, label = { Text("Regex pattern") }, textStyle = TextStyle(fontFamily = JetBrainsMonoFontFamily, fontSize = 13.sp), singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = sample, onValueChange = { sample = it }, label = { Text("Test text") }, minLines = 3, modifier = Modifier.fillMaxWidth())
                val matches = remember(pattern, sample) {
                    try {
                        Regex(pattern).findAll(sample).map { "\"${it.value}\" @ ${it.range.first}" }.toList()
                    } catch (e: Exception) { listOf("Invalid regex: ${e.message}") }
                }
                UtilityOutputBox(
                    if (matches.isEmpty()) "No matches" else "${matches.size} match(es):\n" + matches.joinToString("\n")
                ) { clipboard.setText(AnnotatedString(matches.joinToString("\n"))); onMessage("Matches copied") }
            }
            3 -> { // UUID Generator
                var uuids by remember { mutableStateOf(List(5) { UUID.randomUUID().toString() }) }
                Button(onClick = { uuids = List(5) { UUID.randomUUID().toString() } }, modifier = Modifier.heightIn(min = 48.dp)) {
                    Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Generate 5 UUIDs")
                }
                uuids.forEach { u ->
                    UtilityOutputBox(u) { clipboard.setText(AnnotatedString(u)); onMessage("UUID copied") }
                }
            }
            4 -> { // Timestamp Converter
                var epochStr by remember { mutableStateOf((System.currentTimeMillis() / 1000L).toString()) }
                OutlinedTextField(value = epochStr, onValueChange = { epochStr = it.filter { ch -> ch.isDigit() } }, label = { Text("Unix epoch (seconds)") }, textStyle = TextStyle(fontFamily = JetBrainsMonoFontFamily), singleLine = true, modifier = Modifier.fillMaxWidth())
                Button(onClick = { epochStr = (System.currentTimeMillis() / 1000L).toString() }, modifier = Modifier.heightIn(min = 48.dp)) {
                    Text("Use Current Time")
                }
                val formatted = remember(epochStr) {
                    val secs = epochStr.toLongOrNull() ?: return@remember "Invalid timestamp"
                    val d = Date(secs * 1000L)
                    val iso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).format(d)
                    val human = SimpleDateFormat("EEE, MMM d, yyyy • HH:mm:ss", Locale.US).format(d)
                    "ISO: $iso\nLocal: $human\nMillis: ${secs * 1000L}"
                }
                UtilityOutputBox(formatted) { clipboard.setText(AnnotatedString(formatted)); onMessage("Timestamp copied") }
            }
        }
    }
}

@Composable
private fun UtilityOutputBox(text: String, onCopy: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = CodeBackground,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(start = 12.dp, end = 4.dp, top = 8.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = text,
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 12.sp,
                color = CodeString,
                modifier = Modifier.weight(1f),
            )
            IconButton(onClick = onCopy) {
                Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy output", tint = CodeString, modifier = Modifier.size(18.dp))
            }
        }
    }
}
