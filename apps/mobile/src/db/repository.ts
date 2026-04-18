import type {
  AiActionType,
  AiGeneratedPayload,
  AiResult,
  AppSettings,
  Note,
} from '@local-note-copilot/shared';
import { nowIso } from '@/lib/date';
import { createId } from '@/lib/id';
import { getDb } from './client';

type NoteRow = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  has_summary?: number;
  has_tags?: number;
  has_todos?: number;
};

type AiResultRow = {
  id: string;
  note_id: string;
  action_type: AiActionType;
  payload_json: string;
  created_at: string;
};

type SettingRow = {
  key: string;
  value: string;
};

export type NoteListItem = Note & {
  hasSummary: boolean;
  hasTags: boolean;
  hasTodos: boolean;
};

export type HistoryItem = AiResult & {
  noteTitle: string;
};

function mapNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parsePayload(payloadJson: string) {
  return JSON.parse(payloadJson) as AiGeneratedPayload;
}

export async function listNotes(query = '') {
  const db = await getDb();
  const trimmed = query.trim();

  const rows = trimmed
    ? await db.getAllAsync<NoteRow>(
        `
          SELECT
            n.*,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('summary', 'all')) AS has_summary,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('tags', 'all')) AS has_tags,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('todos', 'all')) AS has_todos
          FROM notes n
          WHERE n.title LIKE ? OR n.content LIKE ?
          ORDER BY n.updated_at DESC
        `,
        `%${trimmed}%`,
        `%${trimmed}%`,
      )
    : await db.getAllAsync<NoteRow>(
        `
          SELECT
            n.*,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('summary', 'all')) AS has_summary,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('tags', 'all')) AS has_tags,
            EXISTS(SELECT 1 FROM ai_results r WHERE r.note_id = n.id AND r.action_type IN ('todos', 'all')) AS has_todos
          FROM notes n
          ORDER BY n.updated_at DESC
        `,
      );

  return rows.map((row): NoteListItem => ({
    ...mapNote(row),
    hasSummary: Boolean(row.has_summary),
    hasTags: Boolean(row.has_tags),
    hasTodos: Boolean(row.has_todos),
  }));
}

export async function getNoteById(id: string) {
  const db = await getDb();
  const row = await db.getFirstAsync<NoteRow>('SELECT * FROM notes WHERE id = ?', id);
  return row ? mapNote(row) : null;
}

export async function createNote(input: Pick<Note, 'title' | 'content'>) {
  const db = await getDb();
  const timestamp = nowIso();
  const note: Note = {
    id: createId('note'),
    title: input.title,
    content: input.content,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await db.runAsync(
    `INSERT INTO notes (id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    note.id,
    note.title,
    note.content,
    note.createdAt,
    note.updatedAt,
  );

  return note;
}

export async function updateNote(id: string, input: Pick<Note, 'title' | 'content'>) {
  const db = await getDb();
  const current = await getNoteById(id);
  const updatedAt = nowIso();

  await db.runAsync(
    `UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?`,
    input.title,
    input.content,
    updatedAt,
    id,
  );

  return {
    id,
    title: input.title,
    content: input.content,
    createdAt: current?.createdAt ?? updatedAt,
    updatedAt,
  } satisfies Note;
}

export async function deleteNote(id: string) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM notes WHERE id = ?`, id);
}

export async function saveAiResult(input: {
  noteId: string;
  actionType: AiActionType;
  payload: AiGeneratedPayload;
}) {
  const db = await getDb();
  const row: AiResult = {
    id: createId('result'),
    noteId: input.noteId,
    actionType: input.actionType,
    payload: input.payload,
    createdAt: nowIso(),
  };

  await db.runAsync(
    `INSERT INTO ai_results (id, note_id, action_type, payload_json, created_at) VALUES (?, ?, ?, ?, ?)`,
    row.id,
    row.noteId,
    row.actionType,
    JSON.stringify(row.payload),
    row.createdAt,
  );

  return row;
}

export async function getMergedAiPayload(noteId: string) {
  const db = await getDb();
  const rows = await db.getAllAsync<AiResultRow>(
    `SELECT * FROM ai_results WHERE note_id = ? ORDER BY created_at DESC`,
    noteId,
  );

  if (!rows.length) {
    return null;
  }

  const merged: AiGeneratedPayload = {};
  for (const row of rows) {
    const payload = parsePayload(row.payload_json);
    if (!merged.summary && payload.summary) {
      merged.summary = payload.summary;
    }
    if (!merged.tags && payload.tags?.length) {
      merged.tags = payload.tags;
    }
    if (!merged.todos && payload.todos?.length) {
      merged.todos = payload.todos;
    }
  }

  return merged;
}

export async function listHistory() {
  const db = await getDb();
  const rows = await db.getAllAsync<
    AiResultRow & {
      note_title: string;
    }
  >(
    `
      SELECT r.*, n.title AS note_title
      FROM ai_results r
      JOIN notes n ON n.id = r.note_id
      ORDER BY r.created_at DESC
    `,
  );

  return rows.map((row): HistoryItem => ({
    id: row.id,
    noteId: row.note_id,
    noteTitle: row.note_title,
    actionType: row.action_type,
    payload: parsePayload(row.payload_json),
    createdAt: row.created_at,
  }));
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings');
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));

  return {
    llmBaseUrl: map.llmBaseUrl ?? 'http://127.0.0.1:8787',
    llmModel: map.llmModel ?? '',
    requestTimeoutMs: Number.parseInt(map.requestTimeoutMs ?? '60000', 10),
    themeMode: map.themeMode === 'light' || map.themeMode === 'dark' ? map.themeMode : 'system',
  };
}

export async function saveSettings(input: AppSettings) {
  const db = await getDb();
  const values = Object.entries({
    llmBaseUrl: input.llmBaseUrl,
    llmModel: input.llmModel,
    requestTimeoutMs: String(input.requestTimeoutMs),
    themeMode: input.themeMode,
  });

  for (const [key, value] of values) {
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      key,
      value,
    );
  }
}
