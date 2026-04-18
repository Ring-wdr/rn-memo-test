import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { nowIso } from '@/lib/date';
import { createId } from '@/lib/id';

let databasePromise: Promise<SQLiteDatabase> | null = null;

const DATABASE_NAME = 'local-note-copilot.db';

export async function getDb() {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(DATABASE_NAME);
  }

  return databasePromise;
}

export async function bootstrapDatabase() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_results (
      id TEXT PRIMARY KEY NOT NULL,
      note_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_results_note_id ON ai_results(note_id);
    CREATE INDEX IF NOT EXISTS idx_ai_results_created_at ON ai_results(created_at DESC);
  `);

  const noteCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM notes');
  if ((noteCount?.count ?? 0) === 0) {
    const now = nowIso();
    await db.runAsync(
      `INSERT INTO notes (id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      createId('note'),
      'PoC kickoff memo',
      '로컬 LLM 메모 비서 프로토타입.\n- Expo Router 기반 모바일 화면 구성\n- SQLite 로컬 저장\n- Ollama 서버 연결 확인',
      now,
      now,
    );
  }

  const existingSettings = await db.getAllAsync<{ key: string }>('SELECT key FROM settings');
  const keys = new Set(existingSettings.map((item) => item.key));

  if (!keys.has('llmBaseUrl')) {
    await db.runAsync(`INSERT INTO settings (key, value) VALUES (?, ?)`, 'llmBaseUrl', 'http://127.0.0.1:8787');
  }
  if (!keys.has('llmModel')) {
    await db.runAsync(`INSERT INTO settings (key, value) VALUES (?, ?)`, 'llmModel', '');
  }
  if (!keys.has('requestTimeoutMs')) {
    await db.runAsync(`INSERT INTO settings (key, value) VALUES (?, ?)`, 'requestTimeoutMs', '60000');
  }
  if (!keys.has('themeMode')) {
    await db.runAsync(`INSERT INTO settings (key, value) VALUES (?, ?)`, 'themeMode', 'system');
  }
}
