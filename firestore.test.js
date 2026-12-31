const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const assert = require("node:assert/strict");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_dev_123";
const BOB_UID = "bob_dev_456";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Firebase CLI deploys rules to the default Firestore database", () => {
  const firebaseConfig = JSON.parse(fs.readFileSync("./firebase.json", "utf8"));
  const androidConfig = fs.readFileSync(
    "./app/src/main/res/values/firebase_applet_config.xml",
    "utf8"
  );
  const androidDatabaseId = androidConfig.match(
    /<string name="firestore_database_id"[^>]*>([^<]+)<\/string>/
  )?.[1];

  assert.equal(androidDatabaseId, "(default)");
  assert.equal(firebaseConfig.firestore[0].database, androidDatabaseId);
});

function nowPast(ms = 1000) {
  return new Date(Date.now() - ms);
}

test("Unauthenticated users cannot read or write any DevAtlas collection", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(db.collection(`users/${ALICE_UID}/tasks`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/notes`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/snippets`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/journal`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/goals`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/focus_sessions`).get());
  await assertFails(db.collection(`users/${ALICE_UID}/diagram_nodes`).get());
});

test("Cross-user isolation blocks Bob from reading or modifying Alice data", async () => {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.doc(`users/${ALICE_UID}/tasks/task_1`).set({
      userId: ALICE_UID,
      title: "Private task",
      status: "TODO",
      priority: "HIGH",
      quadrant: "DO",
      createdAt: nowPast(5000),
      updatedAt: nowPast(5000),
    });
    await db.doc(`users/${ALICE_UID}/notes/note_1`).set({
      userId: ALICE_UID,
      title: "Secret ADR",
      content: "Architecture notes",
      category: "ADR",
      pinned: true,
      createdAt: nowPast(5000),
      updatedAt: nowPast(5000),
    });
  });

  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  await assertFails(bobDb.doc(`users/${ALICE_UID}/tasks/task_1`).get());
  await assertFails(bobDb.collection(`users/${ALICE_UID}/tasks`).get());
  await assertFails(
    bobDb.doc(`users/${ALICE_UID}/tasks/task_1`).update({
      title: "Hijacked",
      updatedAt: nowPast(500),
    })
  );
  await assertFails(bobDb.doc(`users/${ALICE_UID}/notes/note_1`).delete());
});

test("Tasks: valid Kotlin create, partial update, list empty, reject bad payloads", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertSucceeds(aliceDb.collection(`users/${ALICE_UID}/tasks`).get());

  const created = nowPast(10000);
  await assertSucceeds(
    aliceDb.doc(`users/${ALICE_UID}/tasks/task_1`).set({
      userId: ALICE_UID,
      title: "Implement auth flow",
      description: "Use Credential Manager",
      status: "TODO",
      priority: "URGENT",
      quadrant: "DO",
      tag: "android",
      dueDateLabel: "Today",
      subtasks: ["Setup", "Test"],
      completedSubtasks: [],
      pomodoroCount: 0,
      createdAt: created,
      updatedAt: created,
    })
  );

  // Partial update preserves createdAt and userId
  await assertSucceeds(
    aliceDb.doc(`users/${ALICE_UID}/tasks/task_1`).update({
      status: "IN_PROGRESS",
      pomodoroCount: 1,
      updatedAt: nowPast(1000),
    })
  );

  // Reject ghost field / @DocumentId id field
  await assertFails(
    aliceDb.doc(`users/${ALICE_UID}/tasks/task_bad_id`).set({
      id: "task_bad_id",
      userId: ALICE_UID,
      title: "Has id field",
      status: "TODO",
      priority: "LOW",
      quadrant: "DROP",
      createdAt: created,
      updatedAt: created,
    })
  );

  // Reject immutable createdAt mutation
  await assertFails(
    aliceDb.doc(`users/${ALICE_UID}/tasks/task_1`).update({
      createdAt: nowPast(200),
      updatedAt: nowPast(200),
    })
  );

  // Reject future timestamp
  await assertFails(
    aliceDb.doc(`users/${ALICE_UID}/tasks/task_future`).set({
      userId: ALICE_UID,
      title: "Future",
      status: "TODO",
      priority: "LOW",
      quadrant: "DO",
      createdAt: new Date(Date.now() + 60000),
      updatedAt: created,
    })
  );

  await assertSucceeds(aliceDb.doc(`users/${ALICE_UID}/tasks/task_1`).delete());
});

test("Notes, Snippets, Journal, Goals, FocusSessions, DiagramNodes CRUD", async () => {
  const db = testEnv.authenticatedContext(ALICE_UID).firestore();
  const ts = nowPast(5000);

  // Notes
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/notes/note_1`).set({
      userId: ALICE_UID,
      title: "ADR-001 Local-first sync",
      content: "We use Firestore with offline persistence.",
      category: "ADR",
      tags: ["architecture", "sync"],
      pinned: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/notes/note_1`).update({
      pinned: false,
      updatedAt: nowPast(500),
    })
  );

  // Snippets
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/snippets/snip_1`).set({
      userId: ALICE_UID,
      title: "Coroutine Retry",
      language: "Kotlin",
      code: "suspend fun retry() {}",
      description: "Exponential backoff helper",
      tags: ["coroutines"],
      favorite: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/snippets/snip_1`).update({
      favorite: false,
      updatedAt: nowPast(500),
    })
  );

  // Journal
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/journal/j_1`).set({
      userId: ALICE_UID,
      dateKey: "2026-12-31",
      mood: "FLOW",
      wins: "Shipped DevAtlas Android MVP",
      blockers: "None",
      tomorrowFocus: "Add diagram shortcuts",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Goals
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/goals/g_1`).set({
      userId: ALICE_UID,
      title: "Launch DevAtlas Mobile",
      timeframe: "Q1 2027",
      progress: 65,
      status: "ACTIVE",
      keyResults: ["Finish Compose UI", "Verify security rules"],
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Focus Sessions (immutable - no updates allowed)
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/focus_sessions/f_1`).set({
      userId: ALICE_UID,
      taskTitle: "Implement auth flow",
      durationMinutes: 25,
      mode: "FOCUS",
      completedAt: ts,
    })
  );
  await assertFails(
    db.doc(`users/${ALICE_UID}/focus_sessions/f_1`).update({
      durationMinutes: 50,
    })
  );

  // Diagram Nodes
  await assertSucceeds(
    db.doc(`users/${ALICE_UID}/diagram_nodes/n_1`).set({
      userId: ALICE_UID,
      label: "API Gateway",
      nodeType: "API",
      posX: 0.45,
      posY: 0.35,
      connections: [],
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    db.doc(`users/${ALICE_UID}/diagram_nodes/n_oob`).set({
      userId: ALICE_UID,
      label: "Out of bounds",
      nodeType: "API",
      posX: 1.5,
      posY: 0.35,
      connections: [],
      createdAt: ts,
      updatedAt: ts,
    })
  );
});
