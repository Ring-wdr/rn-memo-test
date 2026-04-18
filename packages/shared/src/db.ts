export interface NoteRow {
  id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface AiResultRow {
  id: string;
  note_id: string;
  action_type: "summary" | "tags" | "todos" | "all";
  payload_json: string;
  created_at: string;
}

export interface SettingRow {
  key: string;
  value: string;
}
