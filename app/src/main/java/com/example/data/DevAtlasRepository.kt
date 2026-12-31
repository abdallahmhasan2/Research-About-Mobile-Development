package com.example.data

import android.content.Context
import com.example.R
import com.google.firebase.Firebase
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot.ServerTimestampBehavior
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await

class DevAtlasRepository(private val db: FirebaseFirestore) {

    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private val auth = Firebase.auth

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("Please sign in with Google to access your DevAtlas workspace.")

    private fun <T> observeUserCollection(
        collectionName: String,
        clazz: Class<T>,
        orderField: String = "updatedAt",
        descending: Boolean = true,
    ): Flow<List<T>> = flow {
        val uid = requireUserId()
        val path = "users/$uid/$collectionName"
        val query: Query = db.collection("users").document(uid).collection(collectionName)
            .orderBy(orderField, if (descending) Query.Direction.DESCENDING else Query.Direction.ASCENDING)
        emitAll(
            query.snapshots()
                .map { snapshot -> snapshot.toObjects(clazz, ServerTimestampBehavior.ESTIMATE) }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val exceptionToLog = firestoreError ?: (error as? Exception)
                    if (exceptionToLog != null && auth.currentUser?.uid == uid) {
                        handleFirestoreError(exceptionToLog, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    fun observeTasks(): Flow<List<DevTask>> =
        observeUserCollection("tasks", DevTask::class.java, "updatedAt")

    fun observeNotes(): Flow<List<DevNote>> =
        observeUserCollection("notes", DevNote::class.java, "updatedAt")

    fun observeSnippets(): Flow<List<CodeSnippet>> =
        observeUserCollection("snippets", CodeSnippet::class.java, "updatedAt")

    fun observeJournal(): Flow<List<JournalEntry>> =
        observeUserCollection("journal", JournalEntry::class.java, "updatedAt")

    fun observeGoals(): Flow<List<DevGoal>> =
        observeUserCollection("goals", DevGoal::class.java, "updatedAt")

    fun observeFocusSessions(): Flow<List<FocusSession>> =
        observeUserCollection("focus_sessions", FocusSession::class.java, "completedAt")

    fun observeDiagramNodes(): Flow<List<DiagramNode>> =
        observeUserCollection("diagram_nodes", DiagramNode::class.java, "createdAt", descending = false)

    // --- TASKS ---
    suspend fun saveTask(task: DevTask): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/tasks"
        return try {
            val uid = requireUserId()
            val cleanTitle = task.title.trim().take(160)
            require(cleanTitle.isNotEmpty()) { "Task title is required." }
            val col = db.collection("users").document(uid).collection("tasks")
            if (task.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                val payload = mapOf(
                    "userId" to uid,
                    "title" to cleanTitle,
                    "description" to task.description.trim().take(1000),
                    "status" to TaskStatus.safeParse(task.status).name,
                    "priority" to TaskPriority.safeParse(task.priority).name,
                    "quadrant" to EisenhowerQuadrant.safeParse(task.quadrant).name,
                    "tag" to task.tag.trim().take(40),
                    "dueDateLabel" to task.dueDateLabel.trim().take(40),
                    "subtasks" to task.subtasks.map { it.trim().take(100) }.filter { it.isNotEmpty() }.take(20),
                    "completedSubtasks" to task.completedSubtasks.take(20),
                    "pomodoroCount" to task.pomodoroCount.coerceIn(0L, 999L),
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
                docRef.set(payload).await()
            } else {
                val docRef = col.document(task.id)
                path = docRef.path
                val updates = mapOf(
                    "title" to cleanTitle,
                    "description" to task.description.trim().take(1000),
                    "status" to TaskStatus.safeParse(task.status).name,
                    "priority" to TaskPriority.safeParse(task.priority).name,
                    "quadrant" to EisenhowerQuadrant.safeParse(task.quadrant).name,
                    "tag" to task.tag.trim().take(40),
                    "dueDateLabel" to task.dueDateLabel.trim().take(40),
                    "subtasks" to task.subtasks.map { it.trim().take(100) }.filter { it.isNotEmpty() }.take(20),
                    "completedSubtasks" to task.completedSubtasks.take(20),
                    "pomodoroCount" to task.pomodoroCount.coerceIn(0L, 999L),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
                docRef.update(updates).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (task.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun updateTaskStatus(taskId: String, status: TaskStatus): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/tasks/$taskId"
        return try {
            val uid = requireUserId()
            require(taskId.isNotBlank())
            val docRef = db.collection("users").document(uid).collection("tasks").document(taskId)
            path = docRef.path
            docRef.update(
                mapOf("status" to status.name, "updatedAt" to FieldValue.serverTimestamp())
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun incrementTaskPomodoro(taskId: String): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/tasks/$taskId"
        return try {
            val uid = requireUserId()
            require(taskId.isNotBlank())
            val docRef = db.collection("users").document(uid).collection("tasks").document(taskId)
            path = docRef.path
            docRef.update(
                mapOf(
                    "pomodoroCount" to FieldValue.increment(1L),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun deleteDocument(collection: String, docId: String): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/$collection/$docId"
        return try {
            val uid = requireUserId()
            require(docId.isNotBlank())
            val docRef = db.collection("users").document(uid).collection(collection).document(docId)
            path = docRef.path
            docRef.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, path)
            Result.failure(e)
        }
    }

    // --- NOTES ---
    suspend fun saveNote(note: DevNote): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/notes"
        return try {
            val uid = requireUserId()
            val cleanTitle = note.title.trim().take(160)
            require(cleanTitle.isNotEmpty()) { "Note title is required." }
            val col = db.collection("users").document(uid).collection("notes")
            val tags = note.tags.map { it.trim().take(32) }.filter { it.isNotEmpty() }.take(10)
            if (note.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                docRef.set(
                    mapOf(
                        "userId" to uid,
                        "title" to cleanTitle,
                        "content" to note.content.take(20000),
                        "category" to NoteCategory.safeParse(note.category).name,
                        "tags" to tags,
                        "pinned" to note.pinned,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                val docRef = col.document(note.id)
                path = docRef.path
                docRef.update(
                    mapOf(
                        "title" to cleanTitle,
                        "content" to note.content.take(20000),
                        "category" to NoteCategory.safeParse(note.category).name,
                        "tags" to tags,
                        "pinned" to note.pinned,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (note.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun toggleNotePinned(noteId: String, pinned: Boolean): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/notes/$noteId"
        return try {
            val uid = requireUserId()
            val docRef = db.collection("users").document(uid).collection("notes").document(noteId)
            path = docRef.path
            docRef.update(mapOf("pinned" to pinned, "updatedAt" to FieldValue.serverTimestamp())).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    // --- SNIPPETS ---
    suspend fun saveSnippet(snippet: CodeSnippet): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/snippets"
        return try {
            val uid = requireUserId()
            val cleanTitle = snippet.title.trim().take(120)
            val cleanCode = snippet.code.trimEnd().take(15000)
            require(cleanTitle.isNotEmpty()) { "Snippet title is required." }
            require(cleanCode.isNotBlank()) { "Code content is required." }
            val cleanLang = snippet.language.trim().ifBlank { "Kotlin" }.take(40)
            val tags = snippet.tags.map { it.trim().take(32) }.filter { it.isNotEmpty() }.take(10)
            val col = db.collection("users").document(uid).collection("snippets")
            if (snippet.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                docRef.set(
                    mapOf(
                        "userId" to uid,
                        "title" to cleanTitle,
                        "language" to cleanLang,
                        "code" to cleanCode,
                        "description" to snippet.description.trim().take(500),
                        "tags" to tags,
                        "favorite" to snippet.favorite,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                val docRef = col.document(snippet.id)
                path = docRef.path
                docRef.update(
                    mapOf(
                        "title" to cleanTitle,
                        "language" to cleanLang,
                        "code" to cleanCode,
                        "description" to snippet.description.trim().take(500),
                        "tags" to tags,
                        "favorite" to snippet.favorite,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (snippet.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun toggleSnippetFavorite(snippetId: String, favorite: Boolean): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/snippets/$snippetId"
        return try {
            val uid = requireUserId()
            val docRef = db.collection("users").document(uid).collection("snippets").document(snippetId)
            path = docRef.path
            docRef.update(mapOf("favorite" to favorite, "updatedAt" to FieldValue.serverTimestamp())).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    // --- JOURNAL ---
    suspend fun saveJournalEntry(entry: JournalEntry): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/journal"
        return try {
            val uid = requireUserId()
            val dateKey = entry.dateKey.trim().take(20)
            require(dateKey.isNotEmpty()) { "Date key is required." }
            val col = db.collection("users").document(uid).collection("journal")
            if (entry.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                docRef.set(
                    mapOf(
                        "userId" to uid,
                        "dateKey" to dateKey,
                        "mood" to JournalMood.safeParse(entry.mood).name,
                        "wins" to entry.wins.trim().take(4000),
                        "blockers" to entry.blockers.trim().take(4000),
                        "tomorrowFocus" to entry.tomorrowFocus.trim().take(2000),
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                val docRef = col.document(entry.id)
                path = docRef.path
                docRef.update(
                    mapOf(
                        "dateKey" to dateKey,
                        "mood" to JournalMood.safeParse(entry.mood).name,
                        "wins" to entry.wins.trim().take(4000),
                        "blockers" to entry.blockers.trim().take(4000),
                        "tomorrowFocus" to entry.tomorrowFocus.trim().take(2000),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (entry.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    // --- GOALS ---
    suspend fun saveGoal(goal: DevGoal): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/goals"
        return try {
            val uid = requireUserId()
            val cleanTitle = goal.title.trim().take(160)
            require(cleanTitle.isNotEmpty()) { "Goal title is required." }
            val cleanTimeframe = goal.timeframe.trim().ifBlank { "Q1 2027" }.take(40)
            val progress = goal.progress.coerceIn(0L, 100L)
            val status = if (progress == 100L) GoalStatus.COMPLETED.name else GoalStatus.safeParse(goal.status).name
            val krs = goal.keyResults.map { it.trim().take(140) }.filter { it.isNotEmpty() }.take(15)
            val col = db.collection("users").document(uid).collection("goals")
            if (goal.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                docRef.set(
                    mapOf(
                        "userId" to uid,
                        "title" to cleanTitle,
                        "timeframe" to cleanTimeframe,
                        "progress" to progress,
                        "status" to status,
                        "keyResults" to krs,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                val docRef = col.document(goal.id)
                path = docRef.path
                docRef.update(
                    mapOf(
                        "title" to cleanTitle,
                        "timeframe" to cleanTimeframe,
                        "progress" to progress,
                        "status" to status,
                        "keyResults" to krs,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (goal.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    // --- FOCUS SESSIONS ---
    suspend fun logFocusSession(
        taskTitle: String,
        durationMinutes: Int,
        mode: TimerMode,
    ): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/focus_sessions"
        return try {
            val uid = requireUserId()
            val docRef = db.collection("users").document(uid).collection("focus_sessions").document()
            path = docRef.path
            docRef.set(
                mapOf(
                    "userId" to uid,
                    "taskTitle" to taskTitle.trim().take(160),
                    "durationMinutes" to durationMinutes.coerceIn(1, 180).toLong(),
                    "mode" to mode.name,
                    "completedAt" to FieldValue.serverTimestamp(),
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    // --- DIAGRAM NODES ---
    suspend fun saveDiagramNode(node: DiagramNode): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/diagram_nodes"
        return try {
            val uid = requireUserId()
            val cleanLabel = node.label.trim().take(60)
            require(cleanLabel.isNotEmpty()) { "Node label is required." }
            val col = db.collection("users").document(uid).collection("diagram_nodes")
            val posX = node.posX.coerceIn(0.05, 0.95)
            val posY = node.posY.coerceIn(0.05, 0.95)
            val conns = node.connections.distinct().take(20)
            if (node.id.isBlank()) {
                val docRef = col.document()
                path = docRef.path
                docRef.set(
                    mapOf(
                        "userId" to uid,
                        "label" to cleanLabel,
                        "nodeType" to DiagramNodeType.safeParse(node.nodeType).name,
                        "posX" to posX,
                        "posY" to posY,
                        "connections" to conns,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            } else {
                val docRef = col.document(node.id)
                path = docRef.path
                docRef.update(
                    mapOf(
                        "label" to cleanLabel,
                        "nodeType" to DiagramNodeType.safeParse(node.nodeType).name,
                        "posX" to posX,
                        "posY" to posY,
                        "connections" to conns,
                        "updatedAt" to FieldValue.serverTimestamp(),
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, if (node.id.isBlank()) OperationType.CREATE else OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun updateNodePosition(nodeId: String, posX: Double, posY: Double): Result<Unit> {
        var path = "users/${auth.currentUser?.uid ?: "unauthenticated"}/diagram_nodes/$nodeId"
        return try {
            val uid = requireUserId()
            val docRef = db.collection("users").document(uid).collection("diagram_nodes").document(nodeId)
            path = docRef.path
            docRef.update(
                mapOf(
                    "posX" to posX.coerceIn(0.05, 0.95),
                    "posY" to posY.coerceIn(0.05, 0.95),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun toggleDiagramConnection(fromNode: DiagramNode, toNodeId: String): Result<Unit> {
        if (fromNode.id.isBlank() || fromNode.id == toNodeId) return Result.success(Unit)
        val updated = if (fromNode.connections.contains(toNodeId)) {
            fromNode.connections - toNodeId
        } else {
            (fromNode.connections + toNodeId).take(20)
        }
        return saveDiagramNode(fromNode.copy(connections = updated))
    }

    // Optional user-triggered starter workspace loader (never auto-injected silently)
    suspend fun loadStarterWorkspace(): Result<Unit> {
        return try {
            saveTask(
                DevTask(
                    title = "Ship offline-first sync spec",
                    description = "Finalize conflict resolution rules and Firestore schema validation.",
                    status = TaskStatus.IN_PROGRESS.name,
                    priority = TaskPriority.HIGH.name,
                    quadrant = EisenhowerQuadrant.DO.name,
                    tag = "architecture",
                    dueDateLabel = "Today",
                    subtasks = listOf("Audit security rules", "Benchmark query latency", "Write ADR summary"),
                    completedSubtasks = listOf("Audit security rules"),
                )
            ).getOrThrow()
            saveTask(
                DevTask(
                    title = "Refactor Compose state holders",
                    description = "Move filter chips into derivedStateOf for smoother scrolling.",
                    status = TaskStatus.TODO.name,
                    priority = TaskPriority.MEDIUM.name,
                    quadrant = EisenhowerQuadrant.SCHEDULE.name,
                    tag = "android",
                    dueDateLabel = "This Week",
                    subtasks = listOf("Profile recompositions", "Add unit tests"),
                )
            ).getOrThrow()
            saveNote(
                DevNote(
                    title = "ADR-001: Single-User Subcollection Schema",
                    content = "## Context\nDevAtlas stores notes, tasks, snippets, and diagrams per authenticated developer.\n\n## Decision\nUse `/users/{userId}/<module>` subcollections with strict ownership rules.\n\n## Consequences\n- Zero cross-user reads\n- Instant empty-list queries without secondary filters\n- Offline cache stays compact and predictable",
                    category = NoteCategory.ADR.name,
                    tags = listOf("firestore", "security"),
                    pinned = true,
                )
            ).getOrThrow()
            saveSnippet(
                CodeSnippet(
                    title = "Exponential Backoff Retry",
                    language = "Kotlin",
                    description = "Reusable coroutine retry helper with jitter and cancellation safety.",
                    code = "suspend fun <T> retryWithBackoff(\n    attempts: Int = 3,\n    initialDelayMs: Long = 300L,\n    block: suspend () -> T\n): T {\n    var delayMs = initialDelayMs\n    repeat(attempts - 1) {\n        try {\n            return block()\n        } catch (e: kotlinx.coroutines.CancellationException) {\n            throw e\n        } catch (_: Exception) {\n            kotlinx.coroutines.delay(delayMs)\n            delayMs *= 2\n        }\n    }\n    return block()\n}",
                    tags = listOf("coroutines", "resilience"),
                    favorite = true,
                )
            ).getOrThrow()
            saveGoal(
                DevGoal(
                    title = "Build Mobile-First Developer Flow",
                    timeframe = "Q1 2027",
                    progress = 60L,
                    status = GoalStatus.ACTIVE.name,
                    keyResults = listOf(
                        "Capture ideas in under 3 taps",
                        "Run 20 Pomodoro sessions",
                        "Document 5 architecture decisions",
                    ),
                )
            ).getOrThrow()
            val uid = requireUserId()
            val col = db.collection("users").document(uid).collection("diagram_nodes")
            val clientRef = col.document()
            val apiRef = col.document()
            val dbRef = col.document()
            val batch = db.batch()
            batch.set(
                clientRef,
                mapOf(
                    "userId" to uid,
                    "label" to "Android App",
                    "nodeType" to DiagramNodeType.CLIENT.name,
                    "posX" to 0.22,
                    "posY" to 0.32,
                    "connections" to listOf(apiRef.id),
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            )
            batch.set(
                apiRef,
                mapOf(
                    "userId" to uid,
                    "label" to "Sync API",
                    "nodeType" to DiagramNodeType.API.name,
                    "posX" to 0.56,
                    "posY" to 0.50,
                    "connections" to listOf(dbRef.id),
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            )
            batch.set(
                dbRef,
                mapOf(
                    "userId" to uid,
                    "label" to "Firestore DB",
                    "nodeType" to DiagramNodeType.DATABASE.name,
                    "posX" to 0.78,
                    "posY" to 0.28,
                    "connections" to emptyList<String>(),
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            )
            batch.commit().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "users/${auth.currentUser?.uid}/starter")
            Result.failure(e)
        }
    }
}
