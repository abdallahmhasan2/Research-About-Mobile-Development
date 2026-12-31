package com.example.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.GridView
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.TaskAlt
import androidx.compose.material.icons.rounded.Timer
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.DevTask
import com.example.data.EisenhowerQuadrant
import com.example.data.FocusSession
import com.example.data.TaskPriority
import com.example.data.TaskStatus
import com.example.data.TimerMode
import com.example.ui.components.EmptyVaultState
import com.example.ui.theme.CoralAlert
import com.example.ui.theme.EmeraldOk
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.viewmodel.PomodoroState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TasksFocusScreen(
    tasks: List<DevTask>,
    focusSessions: List<FocusSession>,
    pomodoro: PomodoroState,
    initialMode: Int = 0,
    onSaveTask: (DevTask) -> Unit,
    onUpdateStatus: (String, TaskStatus) -> Unit,
    onDeleteTask: (String) -> Unit,
    onSelectTimerMode: (TimerMode) -> Unit,
    onToggleTimer: () -> Unit,
    onResetTimer: () -> Unit,
    onCompleteTimer: () -> Unit,
    onLinkTask: (DevTask?) -> Unit,
    modifier: Modifier = Modifier,
) {
    var selectedSection by remember(initialMode) { mutableIntStateOf(initialMode) } // 0=Tasks, 1=Focus
    var filterKey by remember { mutableStateOf("ALL") } // ALL, TODO, IN_PROGRESS, DONE, MATRIX
    var editingTask by remember { mutableStateOf<DevTask?>(null) }
    var showTaskSheet by remember { mutableStateOf(false) }

    val filteredTasks = remember(tasks, filterKey) {
        when (filterKey) {
            "TODO" -> tasks.filter { it.status == TaskStatus.TODO.name }
            "IN_PROGRESS" -> tasks.filter { it.status == TaskStatus.IN_PROGRESS.name }
            "DONE" -> tasks.filter { it.status == TaskStatus.DONE.name }
            else -> tasks
        }
    }

    Column(modifier = modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("Tasks & Focus", style = MaterialTheme.typography.headlineMedium)
            if (selectedSection == 0) {
                Button(
                    onClick = { editingTask = null; showTaskSheet = true },
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                    modifier = Modifier.heightIn(min = 48.dp).testTag("add_task_button"),
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("New Task")
                }
            }
        }

        SingleChoiceSegmentedButtonRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            SegmentedButton(
                selected = selectedSection == 0,
                onClick = { selectedSection = 0 },
                shape = SegmentedButtonDefaults.itemShape(0, 2),
                icon = { Icon(Icons.Rounded.TaskAlt, contentDescription = null, modifier = Modifier.size(16.dp)) },
                label = { Text("Tasks (${tasks.size})") },
                modifier = Modifier.testTag("segment_tasks"),
            )
            SegmentedButton(
                selected = selectedSection == 1,
                onClick = { selectedSection = 1 },
                shape = SegmentedButtonDefaults.itemShape(1, 2),
                icon = { Icon(Icons.Rounded.Timer, contentDescription = null, modifier = Modifier.size(16.dp)) },
                label = { Text("Pomodoro") },
                modifier = Modifier.testTag("segment_pomodoro"),
            )
        }

        Spacer(Modifier.height(10.dp))

        if (selectedSection == 0) {
            // Filter chips
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf("ALL" to "All", "TODO" to "To Do", "IN_PROGRESS" to "Active", "DONE" to "Done", "MATRIX" to "Matrix").forEach { (key, label) ->
                    FilterChip(
                        selected = filterKey == key,
                        onClick = { filterKey = key },
                        label = { Text(label) },
                        leadingIcon = if (key == "MATRIX") {
                            { Icon(Icons.Rounded.GridView, contentDescription = null, modifier = Modifier.size(16.dp)) }
                        } else null,
                        modifier = Modifier.heightIn(min = 48.dp),
                    )
                }
            }
            Spacer(Modifier.height(8.dp))

            if (tasks.isEmpty()) {
                Box(Modifier.padding(16.dp)) {
                    EmptyVaultState(
                        icon = Icons.Rounded.TaskAlt,
                        title = "No tasks yet",
                        subtitle = "Capture sprint tickets, prioritize with the Eisenhower Matrix, and link directly to Pomodoro focus sessions.",
                        primaryActionLabel = "Create First Task",
                        onPrimaryAction = { editingTask = null; showTaskSheet = true },
                    )
                }
            } else if (filterKey == "MATRIX") {
                EisenhowerMatrixView(
                    tasks = tasks.filter { it.status != TaskStatus.DONE.name },
                    onEdit = { editingTask = it; showTaskSheet = true },
                )
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 28.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(filteredTasks, key = { it.id }) { task ->
                        TaskRowCard(
                            task = task,
                            onToggleDone = {
                                val next = if (task.status == TaskStatus.DONE.name) TaskStatus.TODO else TaskStatus.DONE
                                onUpdateStatus(task.id, next)
                            },
                            onFocus = {
                                onLinkTask(task)
                                selectedSection = 1
                            },
                            onEdit = { editingTask = task; showTaskSheet = true },
                            onDelete = { onDeleteTask(task.id) },
                        )
                    }
                }
            }
        } else {
            PomodoroPanel(
                tasks = tasks.filter { it.status != TaskStatus.DONE.name },
                sessions = focusSessions,
                pomodoro = pomodoro,
                onSelectMode = onSelectTimerMode,
                onToggleTimer = onToggleTimer,
                onResetTimer = onResetTimer,
                onCompleteTimer = onCompleteTimer,
                onLinkTask = onLinkTask,
            )
        }
    }

    if (showTaskSheet) {
        TaskEditorSheet(
            existing = editingTask,
            onDismiss = { showTaskSheet = false },
            onSave = {
                onSaveTask(it)
                showTaskSheet = false
            },
        )
    }
}

@Composable
private fun TaskRowCard(
    task: DevTask,
    onToggleDone: () -> Unit,
    onFocus: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
) {
    val isDone = task.status == TaskStatus.DONE.name
    val priority = TaskPriority.safeParse(task.priority)
    val accent = when (priority) {
        TaskPriority.URGENT -> CoralAlert
        TaskPriority.HIGH -> MaterialTheme.colorScheme.secondary
        TaskPriority.MEDIUM -> MaterialTheme.colorScheme.primary
        TaskPriority.LOW -> MaterialTheme.colorScheme.outline
    }

    Surface(
        onClick = onEdit,
        shape = MaterialTheme.shapes.medium,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().testTag("task_item_card"),
    ) {
        Row(
            modifier = Modifier.padding(start = 4.dp, end = 6.dp, top = 8.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .width(4.dp)
                    .height(44.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(if (isDone) EmeraldOk else accent)
            )
            IconButton(onClick = onToggleDone) {
                Icon(
                    imageVector = if (isDone) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                    contentDescription = if (isDone) "Mark incomplete" else "Mark complete",
                    tint = if (isDone) EmeraldOk else accent,
                )
            }
            Column(Modifier.weight(1f)) {
                Text(
                    text = task.title,
                    style = MaterialTheme.typography.titleSmall,
                    textDecoration = if (isDone) TextDecoration.LineThrough else TextDecoration.None,
                    color = if (isDone) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(3.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(priority.label.uppercase(), style = MaterialTheme.typography.labelSmall, color = accent)
                    if (task.tag.isNotBlank()) {
                        Text("#${task.tag}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.tertiary)
                    }
                    if (task.dueDateLabel.isNotBlank()) {
                        Text(task.dueDateLabel, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    if (task.pomodoroCount > 0) {
                        Text("${task.pomodoroCount}🍅", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary)
                    }
                }
            }
            if (!isDone) {
                IconButton(onClick = onFocus) {
                    Icon(Icons.Rounded.Timer, contentDescription = "Focus on task", tint = MaterialTheme.colorScheme.secondary, modifier = Modifier.size(20.dp))
                }
            }
            IconButton(onClick = onDelete) {
                Icon(Icons.Rounded.Delete, contentDescription = "Delete task", tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(18.dp))
            }
        }
    }
}

@Composable
private fun EisenhowerMatrixView(
    tasks: List<DevTask>,
    onEdit: (DevTask) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 6.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        val pairs = listOf(
            EisenhowerQuadrant.DO to EisenhowerQuadrant.SCHEDULE,
            EisenhowerQuadrant.DELEGATE to EisenhowerQuadrant.DROP,
        )
        pairs.forEach { (leftQ, rightQ) ->
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                QuadrantCard(leftQ, tasks.filter { it.quadrant == leftQ.name }, onEdit, Modifier.weight(1f))
                QuadrantCard(rightQ, tasks.filter { it.quadrant == rightQ.name }, onEdit, Modifier.weight(1f))
            }
        }
        Spacer(Modifier.height(16.dp))
    }
}

@Composable
private fun QuadrantCard(
    quadrant: EisenhowerQuadrant,
    items: List<DevTask>,
    onEdit: (DevTask) -> Unit,
    modifier: Modifier = Modifier,
) {
    val accent = when (quadrant) {
        EisenhowerQuadrant.DO -> CoralAlert
        EisenhowerQuadrant.SCHEDULE -> MaterialTheme.colorScheme.primary
        EisenhowerQuadrant.DELEGATE -> MaterialTheme.colorScheme.secondary
        EisenhowerQuadrant.DROP -> MaterialTheme.colorScheme.outline
    }
    Surface(
        shape = MaterialTheme.shapes.medium,
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, accent.copy(alpha = 0.45f)),
        modifier = modifier.heightIn(min = 180.dp),
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Column {
                    Text(quadrant.label, style = MaterialTheme.typography.titleSmall, color = accent)
                    Text(quadrant.subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Text("${items.size}", fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.labelMedium, color = accent)
            }
            if (items.isEmpty()) {
                Text("Empty", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            } else {
                items.take(4).forEach { task ->
                    Surface(
                        onClick = { onEdit(task) },
                        shape = RoundedCornerShape(8.dp),
                        color = MaterialTheme.colorScheme.surfaceContainer,
                        modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp),
                    ) {
                        Box(contentAlignment = Alignment.CenterStart, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)) {
                            Text(task.title, style = MaterialTheme.typography.bodySmall, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PomodoroPanel(
    tasks: List<DevTask>,
    sessions: List<FocusSession>,
    pomodoro: PomodoroState,
    onSelectMode: (TimerMode) -> Unit,
    onToggleTimer: () -> Unit,
    onResetTimer: () -> Unit,
    onCompleteTimer: () -> Unit,
    onLinkTask: (DevTask?) -> Unit,
) {
    val progress = if (pomodoro.totalSeconds > 0) {
        pomodoro.remainingSeconds.toFloat() / pomodoro.totalSeconds.toFloat()
    } else 1f
    val animatedProgress by animateFloatAsState(
        targetValue = progress.coerceIn(0f, 1f),
        animationSpec = tween(400),
        label = "pomodoro_ring",
    )
    val ringColor = when (pomodoro.mode) {
        TimerMode.FOCUS -> MaterialTheme.colorScheme.primary
        TimerMode.SHORT_BREAK -> MaterialTheme.colorScheme.secondary
        TimerMode.LONG_BREAK -> MaterialTheme.colorScheme.tertiary
    }
    val trackColor = MaterialTheme.colorScheme.surfaceContainerHigh

    val mins = pomodoro.remainingSeconds / 60
    val secs = pomodoro.remainingSeconds % 60
    val totalFocusMins = sessions.filter { it.mode == TimerMode.FOCUS.name }.sumOf { it.durationMinutes }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 28.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // Mode chips
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TimerMode.entries.forEach { mode ->
                    FilterChip(
                        selected = pomodoro.mode == mode,
                        onClick = { onSelectMode(mode) },
                        label = { Text(mode.label) },
                        modifier = Modifier.heightIn(min = 48.dp),
                    )
                }
            }
        }

        // Circular Canvas Dial
        item {
            Box(
                modifier = Modifier.size(230.dp),
                contentAlignment = Alignment.Center,
            ) {
                Canvas(modifier = Modifier.fillMaxSize().padding(12.dp)) {
                    val stroke = 14.dp.toPx()
                    val diameter = size.minDimension
                    val topLeft = Offset((size.width - diameter) / 2f, (size.height - diameter) / 2f)
                    drawArc(
                        color = trackColor,
                        startAngle = -90f,
                        sweepAngle = 360f,
                        useCenter = false,
                        topLeft = topLeft,
                        size = Size(diameter, diameter),
                        style = Stroke(stroke, cap = StrokeCap.Round),
                    )
                    drawArc(
                        color = ringColor,
                        startAngle = -90f,
                        sweepAngle = 360f * animatedProgress,
                        useCenter = false,
                        topLeft = topLeft,
                        size = Size(diameter, diameter),
                        style = Stroke(stroke, cap = StrokeCap.Round),
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = pomodoro.mode.label.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        color = ringColor,
                    )
                    Text(
                        text = "%02d:%02d".format(mins, secs),
                        fontFamily = JetBrainsMonoFontFamily,
                        fontSize = 44.sp,
                        color = MaterialTheme.colorScheme.onBackground,
                    )
                    if (pomodoro.linkedTaskTitle.isNotBlank()) {
                        Text(
                            text = pomodoro.linkedTaskTitle,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 28.dp),
                        )
                    }
                }
            }
        }

        // Controls
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton(
                    onClick = onResetTimer,
                    modifier = Modifier.heightIn(min = 48.dp).testTag("timer_reset_button"),
                ) {
                    Icon(Icons.Rounded.Refresh, contentDescription = "Reset timer")
                }
                Button(
                    onClick = onToggleTimer,
                    contentPadding = PaddingValues(horizontal = 28.dp, vertical = 12.dp),
                    modifier = Modifier.heightIn(min = 54.dp).testTag("timer_toggle_button"),
                ) {
                    Icon(if (pomodoro.running) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text(if (pomodoro.running) "Pause" else "Start", style = MaterialTheme.typography.titleMedium)
                }
                OutlinedButton(
                    onClick = onCompleteTimer,
                    modifier = Modifier.heightIn(min = 48.dp).testTag("timer_complete_button"),
                ) {
                    Icon(Icons.Rounded.SkipNext, contentDescription = "Log complete session")
                }
            }
        }

        // Link to task
        if (tasks.isNotEmpty()) {
            item {
                Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("LINKED TASK", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        FilterChip(
                            selected = pomodoro.linkedTaskId == null,
                            onClick = { onLinkTask(null) },
                            label = { Text("None") },
                            modifier = Modifier.heightIn(min = 48.dp),
                        )
                        tasks.take(6).forEach { t ->
                            FilterChip(
                                selected = pomodoro.linkedTaskId == t.id,
                                onClick = { onLinkTask(t) },
                                label = { Text(t.title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                                modifier = Modifier.heightIn(min = 48.dp),
                            )
                        }
                    }
                }
            }
        }

        // Stats Summary
        item {
            Surface(
                shape = MaterialTheme.shapes.medium,
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${sessions.size}", fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.primary)
                        Text("SESSIONS", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${totalFocusMins}m", fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.secondary)
                        Text("FOCUS TIME", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${pomodoro.completedInRun}", fontFamily = JetBrainsMonoFontFamily, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.tertiary)
                        Text("THIS RUN", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        // Session History
        if (sessions.isNotEmpty()) {
            item {
                Text(
                    "RECENT SESSIONS",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            items(sessions.take(8), key = { it.id }) { session ->
                Surface(
                    shape = MaterialTheme.shapes.small,
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text(
                                text = session.taskTitle.ifBlank { TimerMode.safeParse(session.mode).label },
                                style = MaterialTheme.typography.titleSmall,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(TimerMode.safeParse(session.mode).label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Text(
                            text = "${session.durationMinutes}m",
                            fontFamily = JetBrainsMonoFontFamily,
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TaskEditorSheet(
    existing: DevTask?,
    onDismiss: () -> Unit,
    onSave: (DevTask) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var title by remember(existing) { mutableStateOf(existing?.title.orEmpty()) }
    var description by remember(existing) { mutableStateOf(existing?.description.orEmpty()) }
    var tag by remember(existing) { mutableStateOf(existing?.tag.orEmpty()) }
    var dueDate by remember(existing) { mutableStateOf(existing?.dueDateLabel.orEmpty()) }
    var status by remember(existing) { mutableStateOf(TaskStatus.safeParse(existing?.status.orEmpty())) }
    var priority by remember(existing) { mutableStateOf(TaskPriority.safeParse(existing?.priority.orEmpty())) }
    var quadrant by remember(existing) { mutableStateOf(EisenhowerQuadrant.safeParse(existing?.quadrant.orEmpty())) }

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
            Text(if (existing == null) "New Task" else "Edit Task", style = MaterialTheme.typography.headlineMedium)
            OutlinedTextField(
                value = title,
                onValueChange = { title = it.take(160) },
                label = { Text("Task title") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().testTag("task_title_input"),
            )
            OutlinedTextField(
                value = description,
                onValueChange = { description = it.take(1000) },
                label = { Text("Notes / acceptance criteria") },
                minLines = 2,
                maxLines = 4,
                modifier = Modifier.fillMaxWidth(),
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = tag,
                    onValueChange = { tag = it.take(40) },
                    label = { Text("Tag") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
                OutlinedTextField(
                    value = dueDate,
                    onValueChange = { dueDate = it.take(40) },
                    label = { Text("Due label") },
                    placeholder = { Text("Today") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
            }
            Text("Status", style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TaskStatus.entries.forEach { st ->
                    FilterChip(selected = status == st, onClick = { status = st }, label = { Text(st.label) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            Text("Priority", style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                TaskPriority.entries.forEach { p ->
                    FilterChip(selected = priority == p, onClick = { priority = p }, label = { Text(p.label) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            Text("Eisenhower Quadrant", style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                EisenhowerQuadrant.entries.forEach { q ->
                    FilterChip(selected = quadrant == q, onClick = { quadrant = q }, label = { Text(q.label) }, modifier = Modifier.heightIn(min = 48.dp))
                }
            }
            Button(
                onClick = {
                    val base = existing ?: DevTask()
                    onSave(
                        base.copy(
                            title = title.trim(),
                            description = description.trim(),
                            tag = tag.trim(),
                            dueDateLabel = dueDate.trim(),
                            status = status.name,
                            priority = priority.name,
                            quadrant = quadrant.name,
                        )
                    )
                },
                enabled = title.isNotBlank(),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp).testTag("save_task_button"),
            ) {
                Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(if (existing == null) "Create Task" else "Save Changes")
            }
        }
    }
}
