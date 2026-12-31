package com.example.data

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

enum class WorkspaceTab(val label: String) {
    ATLAS("Home"),
    FOCUS("Tasks"),
    VAULT("Notes"),
    TOOLS("Tools"),
    AI("Assistant"),
}

enum class ToolDestination(val label: String) {
    HUB("Tools"),
    JOURNAL("Dev journal"),
    DIAGRAMS("Diagrams"),
    GOALS("Goals"),
    UTILITIES("Utilities"),
    MARKETS("Language markets"),
}

enum class TaskStatus(val label: String) {
    TODO("To Do"),
    IN_PROGRESS("In Progress"),
    DONE("Done");

    companion object {
        fun safeParse(raw: String): TaskStatus =
            entries.firstOrNull { it.name == raw } ?: TODO
    }
}

enum class TaskPriority(val label: String) {
    LOW("Low"),
    MEDIUM("Medium"),
    HIGH("High"),
    URGENT("Urgent");

    companion object {
        fun safeParse(raw: String): TaskPriority =
            entries.firstOrNull { it.name == raw } ?: MEDIUM
    }
}

enum class EisenhowerQuadrant(val label: String, val subtitle: String) {
    DO("Do Now", "Urgent & Important"),
    SCHEDULE("Schedule", "Important"),
    DELEGATE("Delegate", "Urgent"),
    DROP("Backlog", "Low Priority");

    companion object {
        fun safeParse(raw: String): EisenhowerQuadrant =
            entries.firstOrNull { it.name == raw } ?: DO
    }
}

enum class NoteCategory(val label: String) {
    NOTE("Note"),
    ADR("ADR"),
    MEETING("Meeting"),
    BUG("Bug Log"),
    RETRO("Retro"),
    SPEC("Spec");

    companion object {
        fun safeParse(raw: String): NoteCategory =
            entries.firstOrNull { it.name == raw } ?: NOTE
    }
}

enum class JournalMood(val label: String) {
    FLOW("Flow"),
    FOCUSED("Focused"),
    STEADY("Steady"),
    TIRED("Tired"),
    BLOCKED("Blocked");

    companion object {
        fun safeParse(raw: String): JournalMood =
            entries.firstOrNull { it.name == raw } ?: STEADY
    }
}

enum class GoalStatus(val label: String) {
    ACTIVE("Active"),
    COMPLETED("Completed"),
    PAUSED("Paused");

    companion object {
        fun safeParse(raw: String): GoalStatus =
            entries.firstOrNull { it.name == raw } ?: ACTIVE
    }
}

enum class TimerMode(val label: String) {
    FOCUS("Focus"),
    SHORT_BREAK("Short Break"),
    LONG_BREAK("Long Break");

    companion object {
        fun safeParse(raw: String): TimerMode =
            entries.firstOrNull { it.name == raw } ?: FOCUS
    }
}

enum class DiagramNodeType(val label: String) {
    SERVICE("Service"),
    DATABASE("Database"),
    CLIENT("Client"),
    API("API"),
    NOTE("Note");

    companion object {
        fun safeParse(raw: String): DiagramNodeType =
            entries.firstOrNull { it.name == raw } ?: SERVICE
    }
}

@Keep
@IgnoreExtraProperties
data class DevTask(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val description: String = "",
    val status: String = TaskStatus.TODO.name,
    val priority: String = TaskPriority.MEDIUM.name,
    val quadrant: String = EisenhowerQuadrant.DO.name,
    val tag: String = "",
    val dueDateLabel: String = "",
    val subtasks: List<String> = emptyList(),
    val completedSubtasks: List<String> = emptyList(),
    val pomodoroCount: Long = 0L,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class DevNote(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val content: String = "",
    val category: String = NoteCategory.NOTE.name,
    val tags: List<String> = emptyList(),
    val pinned: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class CodeSnippet(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val language: String = "Kotlin",
    val code: String = "",
    val description: String = "",
    val tags: List<String> = emptyList(),
    val favorite: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class JournalEntry(
    @DocumentId val id: String = "",
    val userId: String = "",
    val dateKey: String = "",
    val mood: String = JournalMood.STEADY.name,
    val wins: String = "",
    val blockers: String = "",
    val tomorrowFocus: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class DevGoal(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val timeframe: String = "Q1 2027",
    val progress: Long = 0L,
    val status: String = GoalStatus.ACTIVE.name,
    val keyResults: List<String> = emptyList(),
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class FocusSession(
    @DocumentId val id: String = "",
    val userId: String = "",
    val taskTitle: String = "",
    val durationMinutes: Long = 25L,
    val mode: String = TimerMode.FOCUS.name,
    @ServerTimestamp val completedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class DiagramNode(
    @DocumentId val id: String = "",
    val userId: String = "",
    val label: String = "",
    val nodeType: String = DiagramNodeType.SERVICE.name,
    val posX: Double = 0.5,
    val posY: Double = 0.5,
    val connections: List<String> = emptyList(),
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null,
)

data class ChatMessage(
    val id: String,
    val fromUser: Boolean,
    val text: String,
    val streaming: Boolean = false,
)

val SUPPORTED_LANGUAGES = listOf(
    "Kotlin", "Python", "TypeScript", "JavaScript", "Rust", "Go", "SQL", "Bash", "JSON", "YAML", "Swift", "C++"
)
