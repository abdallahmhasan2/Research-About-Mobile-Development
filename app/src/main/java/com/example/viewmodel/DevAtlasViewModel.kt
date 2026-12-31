package com.example.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.ChatMessage
import com.example.data.CodeSnippet
import com.example.data.DevAtlasAiRepository
import com.example.data.DevAtlasPrefs
import com.example.data.DevAtlasRepository
import com.example.data.DevGoal
import com.example.data.DevNote
import com.example.data.DevTask
import com.example.data.DiagramNode
import com.example.data.FocusSession
import com.example.data.JournalEntry
import com.example.data.PreferencesManager
import com.example.data.TaskStatus
import com.example.data.TimerMode
import com.example.data.UiState
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.content
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.UUID

data class PomodoroState(
    val mode: TimerMode = TimerMode.FOCUS,
    val totalSeconds: Int = 25 * 60,
    val remainingSeconds: Int = 25 * 60,
    val running: Boolean = false,
    val linkedTaskId: String? = null,
    val linkedTaskTitle: String = "",
    val completedInRun: Int = 0,
)

class DevAtlasViewModel(
    private val repository: DevAtlasRepository,
    private val aiRepository: DevAtlasAiRepository,
    private val prefsManager: PreferencesManager,
) : ViewModel() {

    private fun <T> Flow<List<T>>.asUiState(label: String): StateFlow<UiState<List<T>>> =
        this.map<List<T>, UiState<List<T>>> { UiState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val rootError = firestoreError ?: error
                emit(UiState.Error(rootError.message ?: "Failed to load $label"))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(5000L),
                initialValue = UiState.Loading,
            )

    val prefs: StateFlow<DevAtlasPrefs> = prefsManager.prefsFlow.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000L),
        initialValue = DevAtlasPrefs(),
    )

    val tasksState: StateFlow<UiState<List<DevTask>>> = repository.observeTasks().asUiState("tasks")
    val notesState: StateFlow<UiState<List<DevNote>>> = repository.observeNotes().asUiState("notes")
    val snippetsState: StateFlow<UiState<List<CodeSnippet>>> = repository.observeSnippets().asUiState("snippets")
    val journalState: StateFlow<UiState<List<JournalEntry>>> = repository.observeJournal().asUiState("journal")
    val goalsState: StateFlow<UiState<List<DevGoal>>> = repository.observeGoals().asUiState("goals")
    val focusSessionsState: StateFlow<UiState<List<FocusSession>>> = repository.observeFocusSessions().asUiState("focus sessions")
    val diagramNodesState: StateFlow<UiState<List<DiagramNode>>> = repository.observeDiagramNodes().asUiState("diagram nodes")

    private val _events = MutableSharedFlow<String>(extraBufferCapacity = 8)
    val events: SharedFlow<String> = _events.asSharedFlow()

    private val _pomodoro = MutableStateFlow(PomodoroState())
    val pomodoro: StateFlow<PomodoroState> = _pomodoro.asStateFlow()
    private var timerJob: Job? = null

    private val _chatMessages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val chatMessages: StateFlow<List<ChatMessage>> = _chatMessages.asStateFlow()
    private val _aiBusy = MutableStateFlow(false)
    val aiBusy: StateFlow<Boolean> = _aiBusy.asStateFlow()
    private val _aiError = MutableStateFlow<String?>(null)
    val aiError: StateFlow<String?> = _aiError.asStateFlow()
    private val _includeWorkspaceContext = MutableStateFlow(true)
    val includeWorkspaceContext: StateFlow<Boolean> = _includeWorkspaceContext.asStateFlow()
    private var aiJob: Job? = null
    private val chatHistory = mutableListOf<Content>()

    private fun durationSecondsFor(mode: TimerMode): Int {
        val p = prefs.value
        return when (mode) {
            TimerMode.FOCUS -> p.focusMinutes * 60
            TimerMode.SHORT_BREAK -> p.shortBreakMinutes * 60
            TimerMode.LONG_BREAK -> p.longBreakMinutes * 60
        }
    }

    fun selectTimerMode(mode: TimerMode) {
        timerJob?.cancel()
        val secs = durationSecondsFor(mode)
        _pomodoro.value = _pomodoro.value.copy(
            mode = mode,
            totalSeconds = secs,
            remainingSeconds = secs,
            running = false,
        )
    }

    fun linkTaskToFocus(task: DevTask?) {
        _pomodoro.value = _pomodoro.value.copy(
            linkedTaskId = task?.id,
            linkedTaskTitle = task?.title.orEmpty(),
        )
    }

    fun toggleTimer() {
        val current = _pomodoro.value
        if (current.running) {
            timerJob?.cancel()
            _pomodoro.value = current.copy(running = false)
            return
        }
        _pomodoro.value = current.copy(running = true)
        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            while (_pomodoro.value.remainingSeconds > 0 && _pomodoro.value.running) {
                delay(1000L)
                _pomodoro.value = _pomodoro.value.copy(
                    remainingSeconds = (_pomodoro.value.remainingSeconds - 1).coerceAtLeast(0)
                )
            }
            if (_pomodoro.value.remainingSeconds == 0 && _pomodoro.value.running) {
                completeCurrentSession()
            }
        }
    }

    fun resetTimer() {
        timerJob?.cancel()
        val secs = durationSecondsFor(_pomodoro.value.mode)
        _pomodoro.value = _pomodoro.value.copy(
            totalSeconds = secs,
            remainingSeconds = secs,
            running = false,
        )
    }

    fun completeCurrentSession() {
        timerJob?.cancel()
        val state = _pomodoro.value
        val mins = (state.totalSeconds / 60).coerceAtLeast(1)
        viewModelScope.launch {
            repository.logFocusSession(
                taskTitle = state.linkedTaskTitle,
                durationMinutes = mins,
                mode = state.mode,
            ).onFailure {
                _events.tryEmit("Could not log session: ${it.localizedMessage ?: "error"}")
            }
            if (state.mode == TimerMode.FOCUS && !state.linkedTaskId.isNullOrBlank()) {
                repository.incrementTaskPomodoro(state.linkedTaskId)
            }
            val nextMode = if (state.mode == TimerMode.FOCUS) TimerMode.SHORT_BREAK else TimerMode.FOCUS
            val nextSecs = durationSecondsFor(nextMode)
            _pomodoro.value = state.copy(
                mode = nextMode,
                totalSeconds = nextSecs,
                remainingSeconds = nextSecs,
                running = false,
                completedInRun = if (state.mode == TimerMode.FOCUS) state.completedInRun + 1 else state.completedInRun,
            )
            _events.tryEmit("${state.mode.label} complete! Logged ${mins}m.")
        }
    }

    fun setDarkTheme(enabled: Boolean) {
        viewModelScope.launch { prefsManager.setDarkTheme(enabled) }
    }

    fun saveTimerDurations(focus: Int, shortBreak: Int, longBreak: Int) {
        viewModelScope.launch {
            prefsManager.setTimerDurations(focus, shortBreak, longBreak)
            if (!_pomodoro.value.running) {
                val secs = when (_pomodoro.value.mode) {
                    TimerMode.FOCUS -> focus * 60
                    TimerMode.SHORT_BREAK -> shortBreak * 60
                    TimerMode.LONG_BREAK -> longBreak * 60
                }
                _pomodoro.value = _pomodoro.value.copy(totalSeconds = secs, remainingSeconds = secs)
            }
            _events.tryEmit("Timer intervals saved")
        }
    }

    fun saveTask(task: DevTask) = launchMutation("Task saved") { repository.saveTask(task) }
    fun updateTaskStatus(taskId: String, status: TaskStatus) =
        launchMutation("Moved to ${status.label}") { repository.updateTaskStatus(taskId, status) }
    fun deleteTask(taskId: String) = launchMutation("Task deleted") { repository.deleteDocument("tasks", taskId) }

    fun saveNote(note: DevNote) = launchMutation("Note saved") { repository.saveNote(note) }
    fun toggleNotePinned(noteId: String, pinned: Boolean) =
        launchMutation(if (pinned) "Note pinned" else "Note unpinned") { repository.toggleNotePinned(noteId, pinned) }
    fun deleteNote(noteId: String) = launchMutation("Note deleted") { repository.deleteDocument("notes", noteId) }

    fun saveSnippet(snippet: CodeSnippet) = launchMutation("Snippet saved") { repository.saveSnippet(snippet) }
    fun toggleSnippetFavorite(id: String, favorite: Boolean) =
        launchMutation(if (favorite) "Added to favorites" else "Removed from favorites") {
            repository.toggleSnippetFavorite(id, favorite)
        }
    fun deleteSnippet(id: String) = launchMutation("Snippet deleted") { repository.deleteDocument("snippets", id) }

    fun saveJournal(entry: JournalEntry) = launchMutation("Journal entry saved") { repository.saveJournalEntry(entry) }
    fun deleteJournal(id: String) = launchMutation("Entry deleted") { repository.deleteDocument("journal", id) }

    fun saveGoal(goal: DevGoal) = launchMutation("Goal saved") { repository.saveGoal(goal) }
    fun deleteGoal(id: String) = launchMutation("Goal deleted") { repository.deleteDocument("goals", id) }

    fun saveDiagramNode(node: DiagramNode) = launchMutation("Node saved") { repository.saveDiagramNode(node) }
    fun moveDiagramNode(nodeId: String, posX: Double, posY: Double) {
        viewModelScope.launch { repository.updateNodePosition(nodeId, posX, posY) }
    }
    fun toggleDiagramConnection(from: DiagramNode, toId: String) {
        viewModelScope.launch {
            repository.toggleDiagramConnection(from, toId).onFailure {
                _events.tryEmit("Failed to update link")
            }
        }
    }
    fun deleteDiagramNode(id: String) = launchMutation("Node removed") { repository.deleteDocument("diagram_nodes", id) }

    fun loadStarterWorkspace() = launchMutation("Starter workspace loaded!") {
        repository.loadStarterWorkspace()
    }

    fun emitMessage(msg: String) {
        _events.tryEmit(msg)
    }

    private fun launchMutation(successMsg: String, block: suspend () -> Result<Unit>) {
        viewModelScope.launch {
            block()
                .onSuccess { _events.tryEmit(successMsg) }
                .onFailure { _events.tryEmit(it.localizedMessage ?: "Operation failed") }
        }
    }

    // --- AI ASSISTANT ---
    fun toggleIncludeWorkspaceContext(enabled: Boolean) {
        _includeWorkspaceContext.value = enabled
    }

    fun clearChat() {
        aiJob?.cancel()
        chatHistory.clear()
        _chatMessages.value = emptyList()
        _aiError.value = null
        _aiBusy.value = false
    }

    private fun buildWorkspaceContextSummary(): String {
        val tasks = (tasksState.value as? UiState.Success)?.data.orEmpty()
        val notes = (notesState.value as? UiState.Success)?.data.orEmpty()
        val snippets = (snippetsState.value as? UiState.Success)?.data.orEmpty()
        val journal = (journalState.value as? UiState.Success)?.data.orEmpty()
        val goals = (goalsState.value as? UiState.Success)?.data.orEmpty()

        val activeTasks = tasks.filter { it.status != TaskStatus.DONE.name }.take(6)
            .joinToString("; ") { "${it.title} (${it.priority})" }
        val recentNotes = notes.take(4).joinToString("; ") { "${it.title} [${it.category}]" }
        val recentSnips = snippets.take(4).joinToString("; ") { "${it.title} (${it.language})" }
        val latestJournal = journal.firstOrNull()?.let { "Mood ${it.mood}, Wins: ${it.wins.take(120)}, Blockers: ${it.blockers.take(80)}" }.orEmpty()
        val activeGoals = goals.take(3).joinToString("; ") { "${it.title} (${it.progress}%)" }

        return buildString {
            appendLine("[Workspace Snapshot]")
            appendLine("Tasks (${tasks.size} total): ${activeTasks.ifBlank { "none active" }}")
            appendLine("Notes (${notes.size}): ${recentNotes.ifBlank { "none" }}")
            appendLine("Snippets (${snippets.size}): ${recentSnips.ifBlank { "none" }}")
            if (latestJournal.isNotBlank()) appendLine("Latest Journal: $latestJournal")
            if (activeGoals.isNotBlank()) appendLine("Goals: $activeGoals")
        }
    }

    fun sendAiMessage(rawPrompt: String) {
        val prompt = rawPrompt.trim()
        if (prompt.isEmpty() || _aiBusy.value) return

        val userMsg = ChatMessage(id = UUID.randomUUID().toString(), fromUser = true, text = prompt)
        val assistantMsgId = UUID.randomUUID().toString()
        val placeholder = ChatMessage(id = assistantMsgId, fromUser = false, text = "", streaming = true)
        _chatMessages.value = _chatMessages.value + userMsg + placeholder
        _aiError.value = null
        _aiBusy.value = true

        val enrichedPrompt = if (_includeWorkspaceContext.value) {
            "${buildWorkspaceContextSummary()}\n\nUser request: $prompt"
        } else {
            prompt
        }

        aiJob = viewModelScope.launch {
            try {
                val reply = aiRepository.streamChatReply(
                    history = chatHistory.toList(),
                    userPrompt = enrichedPrompt,
                    onChunk = { accumulated ->
                        _chatMessages.value = _chatMessages.value.map { msg ->
                            if (msg.id == assistantMsgId) msg.copy(text = accumulated, streaming = true) else msg
                        }
                    },
                )
                if (reply.isNotBlank()) {
                    chatHistory.add(content("user") { text(enrichedPrompt) })
                    chatHistory.add(content("model") { text(reply) })
                    _chatMessages.value = _chatMessages.value.map { msg ->
                        if (msg.id == assistantMsgId) msg.copy(text = reply, streaming = false) else msg
                    }
                } else {
                    _chatMessages.value = _chatMessages.value.filterNot { it.id == assistantMsgId }
                    _aiError.value = "The AI returned an empty response. Please try again."
                }
            } catch (e: TimeoutCancellationException) {
                Log.e("DevAtlasVM", "AI request timed out", e)
                _chatMessages.value = _chatMessages.value.filterNot { it.id == assistantMsgId }
                _aiError.value = "Request timed out. Check your connection and retry."
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e("DevAtlasVM", "AI chat failed", e)
                _chatMessages.value = _chatMessages.value.filterNot { it.id == assistantMsgId }
                _aiError.value = e.localizedMessage ?: "AI assistant failed to respond."
            } finally {
                _aiBusy.value = false
            }
        }
    }

    override fun onCleared() {
        timerJob?.cancel()
        aiJob?.cancel()
        super.onCleared()
    }
}
