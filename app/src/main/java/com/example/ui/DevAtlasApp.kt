package com.example.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Build
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.Folder
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.Dashboard
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.ToolDestination
import com.example.data.UiState
import com.example.data.WorkspaceTab
import com.example.data.signOut
import com.example.ui.components.AccountSettingsSheet
import com.example.ui.components.GlobalSearchSheet
import com.example.ui.screens.AiAssistantScreen
import com.example.ui.screens.AtlasHomeScreen
import com.example.ui.screens.KnowledgeScreen
import com.example.ui.screens.TasksFocusScreen
import com.example.ui.screens.ToolsHubScreen
import com.example.viewmodel.DevAtlasViewModel
import kotlinx.coroutines.flow.collectLatest

private data class NavTabSpec(
    val tab: WorkspaceTab,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
)

private val NAV_ITEMS = listOf(
    NavTabSpec(WorkspaceTab.ATLAS, Icons.Rounded.Dashboard, Icons.Outlined.Dashboard),
    NavTabSpec(WorkspaceTab.FOCUS, Icons.Rounded.Timer, Icons.Outlined.Timer),
    NavTabSpec(WorkspaceTab.VAULT, Icons.Rounded.Folder, Icons.Outlined.Folder),
    NavTabSpec(WorkspaceTab.TOOLS, Icons.Rounded.Build, Icons.Outlined.Build),
    NavTabSpec(WorkspaceTab.AI, Icons.Rounded.AutoAwesome, Icons.Outlined.AutoAwesome),
)

@Composable
fun DevAtlasApp(
    viewModel: DevAtlasViewModel,
    displayName: String,
    email: String,
    onSignedOut: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }
    val snackbarHostState = remember { SnackbarHostState() }

    val prefs by viewModel.prefs.collectAsStateWithLifecycle()
    val tasksState by viewModel.tasksState.collectAsStateWithLifecycle()
    val notesState by viewModel.notesState.collectAsStateWithLifecycle()
    val snippetsState by viewModel.snippetsState.collectAsStateWithLifecycle()
    val journalState by viewModel.journalState.collectAsStateWithLifecycle()
    val goalsState by viewModel.goalsState.collectAsStateWithLifecycle()
    val focusSessionsState by viewModel.focusSessionsState.collectAsStateWithLifecycle()
    val diagramNodesState by viewModel.diagramNodesState.collectAsStateWithLifecycle()
    val pomodoro by viewModel.pomodoro.collectAsStateWithLifecycle()
    val chatMessages by viewModel.chatMessages.collectAsStateWithLifecycle()
    val aiBusy by viewModel.aiBusy.collectAsStateWithLifecycle()
    val aiError by viewModel.aiError.collectAsStateWithLifecycle()
    val includeContext by viewModel.includeWorkspaceContext.collectAsStateWithLifecycle()

    val tasks = (tasksState as? UiState.Success)?.data.orEmpty()
    val notes = (notesState as? UiState.Success)?.data.orEmpty()
    val snippets = (snippetsState as? UiState.Success)?.data.orEmpty()
    val journal = (journalState as? UiState.Success)?.data.orEmpty()
    val goals = (goalsState as? UiState.Success)?.data.orEmpty()
    val focusSessions = (focusSessionsState as? UiState.Success)?.data.orEmpty()
    val diagramNodes = (diagramNodesState as? UiState.Success)?.data.orEmpty()

    var currentTab by remember { mutableStateOf(WorkspaceTab.ATLAS) }
    var focusInitialMode by remember { mutableIntStateOf(0) }
    var activeTool by remember { mutableStateOf(ToolDestination.HUB) }
    var showSearch by remember { mutableStateOf(false) }
    var showSettings by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.events.collectLatest { msg ->
            snackbarHostState.showSnackbar(msg)
        }
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useRail = maxWidth >= 600.dp

        Scaffold(
            snackbarHost = { SnackbarHost(snackbarHostState) },
            contentWindowInsets = WindowInsets.safeDrawing,
            containerColor = MaterialTheme.colorScheme.background,
            bottomBar = {
                if (!useRail) {
                    NavigationBar(
                        containerColor = MaterialTheme.colorScheme.surface,
                        tonalElevation = 0.dp,
                    ) {
                        NAV_ITEMS.forEach { item ->
                            val selected = currentTab == item.tab
                            NavigationBarItem(
                                selected = selected,
                                onClick = { currentTab = item.tab },
                                icon = {
                                    Icon(
                                        imageVector = if (selected) item.selectedIcon else item.unselectedIcon,
                                        contentDescription = item.tab.label,
                                    )
                                },
                                label = { Text(item.tab.label) },
                                colors = NavigationBarItemDefaults.colors(
                                    indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                    selectedIconColor = MaterialTheme.colorScheme.primary,
                                    selectedTextColor = MaterialTheme.colorScheme.primary,
                                ),
                                modifier = Modifier.testTag("nav_${item.tab.name.lowercase()}"),
                            )
                        }
                    }
                }
            },
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
            ) {
                if (useRail) {
                    NavigationRail(
                        containerColor = MaterialTheme.colorScheme.surface,
                        modifier = Modifier.windowInsetsPadding(WindowInsets.safeDrawing),
                    ) {
                        NAV_ITEMS.forEach { item ->
                            val selected = currentTab == item.tab
                            NavigationRailItem(
                                selected = selected,
                                onClick = { currentTab = item.tab },
                                icon = {
                                    Icon(
                                        imageVector = if (selected) item.selectedIcon else item.unselectedIcon,
                                        contentDescription = item.tab.label,
                                    )
                                },
                                label = { Text(item.tab.label) },
                            )
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                    when (currentTab) {
                        WorkspaceTab.ATLAS -> AtlasHomeScreen(
                            displayName = displayName,
                            tasks = tasks,
                            notes = notes,
                            snippets = snippets,
                            focusSessions = focusSessions,
                            pomodoro = pomodoro,
                            onOpenSearch = { showSearch = true },
                            onOpenSettings = { showSettings = true },
                            onNavigateTab = {
                                focusInitialMode = 0
                                currentTab = it
                            },
                            onOpenTool = { dest ->
                                activeTool = dest
                                currentTab = WorkspaceTab.TOOLS
                            },
                            onStartFocusForTask = { task ->
                                viewModel.linkTaskToFocus(task)
                                focusInitialMode = 1
                                currentTab = WorkspaceTab.FOCUS
                            },
                            onLoadStarter = { viewModel.loadStarterWorkspace() },
                        )
                        WorkspaceTab.FOCUS -> TasksFocusScreen(
                            tasks = tasks,
                            focusSessions = focusSessions,
                            pomodoro = pomodoro,
                            initialMode = focusInitialMode,
                            onSaveTask = viewModel::saveTask,
                            onUpdateStatus = viewModel::updateTaskStatus,
                            onDeleteTask = viewModel::deleteTask,
                            onSelectTimerMode = viewModel::selectTimerMode,
                            onToggleTimer = viewModel::toggleTimer,
                            onResetTimer = viewModel::resetTimer,
                            onCompleteTimer = viewModel::completeCurrentSession,
                            onLinkTask = viewModel::linkTaskToFocus,
                        )
                        WorkspaceTab.VAULT -> KnowledgeScreen(
                            notes = notes,
                            snippets = snippets,
                            onSaveNote = viewModel::saveNote,
                            onToggleNotePin = viewModel::toggleNotePinned,
                            onDeleteNote = viewModel::deleteNote,
                            onSaveSnippet = viewModel::saveSnippet,
                            onToggleSnippetFav = viewModel::toggleSnippetFavorite,
                            onDeleteSnippet = viewModel::deleteSnippet,
                            onCopiedMessage = viewModel::emitMessage,
                        )
                        WorkspaceTab.TOOLS -> ToolsHubScreen(
                            activeTool = activeTool,
                            journalEntries = journal,
                            goals = goals,
                            diagramNodes = diagramNodes,
                            onSelectTool = { activeTool = it },
                            onSaveJournal = viewModel::saveJournal,
                            onDeleteJournal = viewModel::deleteJournal,
                            onSaveGoal = viewModel::saveGoal,
                            onDeleteGoal = viewModel::deleteGoal,
                            onSaveNode = viewModel::saveDiagramNode,
                            onMoveNode = viewModel::moveDiagramNode,
                            onToggleConnection = viewModel::toggleDiagramConnection,
                            onDeleteNode = viewModel::deleteDiagramNode,
                            onMessage = viewModel::emitMessage,
                        )
                        WorkspaceTab.AI -> AiAssistantScreen(
                            messages = chatMessages,
                            busy = aiBusy,
                            errorMessage = aiError,
                            includeContext = includeContext,
                            onToggleContext = viewModel::toggleIncludeWorkspaceContext,
                            onSendPrompt = viewModel::sendAiMessage,
                            onClearChat = viewModel::clearChat,
                            onCopied = viewModel::emitMessage,
                        )
                    }
                }
            }
        }
    }

    if (showSearch) {
        GlobalSearchSheet(
            tasks = tasks,
            notes = notes,
            snippets = snippets,
            onDismiss = { showSearch = false },
            onSelectTask = { focusInitialMode = 0; currentTab = WorkspaceTab.FOCUS },
            onSelectNote = { currentTab = WorkspaceTab.VAULT },
            onSelectSnippet = { currentTab = WorkspaceTab.VAULT },
            onAskAi = { query ->
                currentTab = WorkspaceTab.AI
                viewModel.sendAiMessage(query)
            },
        )
    }

    if (showSettings) {
        AccountSettingsSheet(
            displayName = displayName,
            email = email,
            prefs = prefs,
            onDismiss = { showSettings = false },
            onToggleTheme = viewModel::setDarkTheme,
            onSaveTimers = viewModel::saveTimerDurations,
            onLoadStarter = { viewModel.loadStarterWorkspace() },
            onSignOut = {
                signOut(credentialManager, scope) {
                    onSignedOut()
                }
            },
        )
    }
}
