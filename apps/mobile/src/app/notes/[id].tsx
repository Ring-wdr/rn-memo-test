import { useLocalSearchParams, useRouter } from 'expo-router';
import { startTransition, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type {
  AiActionType,
  AiGeneratedPayload,
  AppSettings,
  Note,
} from '@local-note-copilot/shared';
import { runAiAction } from '@/api/client';
import { ActionButton } from '@/components/ActionButton';
import { GlassPanel } from '@/components/GlassPanel';
import { StatusPill } from '@/components/StatusPill';
import { colors, spacing } from '@/constants/ui';
import {
  createNote,
  deleteNote,
  getMergedAiPayload,
  getNoteById,
  getSettings,
  saveAiResult,
  updateNote,
} from '@/db/repository';

type DraftState = {
  id: string;
  title: string;
  content: string;
};

const EMPTY_DRAFT: DraftState = {
  id: 'new',
  title: '',
  content: '',
};

export default function NoteDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const noteId = typeof params.id === 'string' ? params.id : 'new';

  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [result, setResult] = useState<AiGeneratedPayload | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'running'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void loadScreen();
  }, [noteId]);

  async function loadScreen() {
    const [currentSettings, note, mergedPayload] = await Promise.all([
      getSettings(),
      noteId === 'new' ? Promise.resolve(null) : getNoteById(noteId),
      noteId === 'new' ? Promise.resolve(null) : getMergedAiPayload(noteId),
    ]);

    setSettings(currentSettings);
    setDraft(
      note
        ? {
            id: note.id,
            title: note.title,
            content: note.content,
          }
        : EMPTY_DRAFT,
    );
    setResult(mergedPayload);
  }

  async function persistNote() {
    const normalizedTitle =
      draft.title.trim() || draft.content.trim().split('\n')[0] || 'Untitled note';

    setStatus('saving');
    setMessage(null);

    const nextNote: Note =
      draft.id === 'new'
        ? await createNote({ title: normalizedTitle, content: draft.content })
        : await updateNote(draft.id, { title: normalizedTitle, content: draft.content });

    setDraft({
      id: nextNote.id,
      title: nextNote.title,
      content: nextNote.content,
    });
    setStatus('idle');
    setMessage('메모를 저장했습니다.');

    if (draft.id === 'new') {
      router.replace({
        pathname: '/notes/[id]',
        params: { id: nextNote.id },
      });
    }

    return nextNote;
  }

  async function handleDelete() {
    if (draft.id === 'new') {
      router.back();
      return;
    }

    Alert.alert('메모 삭제', '이 메모와 AI 결과를 함께 삭제합니다.', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await deleteNote(draft.id);
            router.replace('/');
          })();
        },
      },
    ]);
  }

  async function handleRunAction(actionType: AiActionType) {
    if (!draft.content.trim()) {
      setMessage('본문을 입력한 뒤 AI 액션을 실행하세요.');
      return;
    }

    const currentSettings = settings ?? (await getSettings());
    setSettings(currentSettings);
    setStatus('running');
    setMessage(null);

    const persistedNote = await persistNote();
    const nextPayload = await runAiAction({
      actionType,
      settings: currentSettings,
      text: persistedNote.content,
    });

    await saveAiResult({
      noteId: persistedNote.id,
      actionType,
      payload: nextPayload,
    });

    const merged = await getMergedAiPayload(persistedNote.id);
    startTransition(() => {
      setResult(merged);
    });
    setStatus('idle');
    setMessage('AI 결과를 저장했습니다.');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ActionButton label="목록" variant="ghost" onPress={() => router.back()} />
          <View style={styles.headerActions}>
            <ActionButton
              label={status === 'saving' ? '저장 중' : '저장'}
              variant="primary"
              disabled={status !== 'idle'}
              onPress={() => {
                void persistNote();
              }}
            />
            <ActionButton label="삭제" variant="danger" onPress={handleDelete} />
          </View>
        </View>

        <GlassPanel style={styles.editorPanel}>
          <Text style={styles.title}>메모 편집</Text>
          <Text style={styles.subtitle}>
            저장 후 AI 액션을 실행하면 결과가 로컬에 기록됩니다.
          </Text>
          <TextInput
            value={draft.title}
            onChangeText={(title) => setDraft((current) => ({ ...current, title }))}
            placeholder="제목"
            placeholderTextColor={colors.textMuted}
            style={styles.titleInput}
          />
          <TextInput
            value={draft.content}
            onChangeText={(content) => setDraft((current) => ({ ...current, content }))}
            placeholder="메모 본문"
            placeholderTextColor={colors.textMuted}
            style={styles.contentInput}
            multiline
            textAlignVertical="top"
          />
        </GlassPanel>

        <GlassPanel style={styles.aiPanel}>
          <View style={styles.aiHeader}>
            <View>
              <Text style={styles.sectionTitle}>AI 액션</Text>
              <Text style={styles.sectionCaption}>
                참고 레포처럼 모델 연결을 분리하고, 액션별 호출을 명시적으로 유지합니다.
              </Text>
            </View>
            <StatusPill
              label={status === 'running' ? 'running' : 'ready'}
              tone={status === 'running' ? 'warning' : 'success'}
            />
          </View>

          <View style={styles.actionRow}>
            <ActionButton
              label="요약"
              variant="ghost"
              disabled={status !== 'idle'}
              onPress={() => {
                void handleRunAction('summary');
              }}
            />
            <ActionButton
              label="태그"
              variant="ghost"
              disabled={status !== 'idle'}
              onPress={() => {
                void handleRunAction('tags');
              }}
            />
            <ActionButton
              label="할 일"
              variant="ghost"
              disabled={status !== 'idle'}
              onPress={() => {
                void handleRunAction('todos');
              }}
            />
            <ActionButton
              label="전체"
              variant="primary"
              disabled={status !== 'idle'}
              onPress={() => {
                void handleRunAction('all');
              }}
            />
          </View>

          {message ? <Text style={styles.message}>{message}</Text> : null}
        </GlassPanel>

        <GlassPanel style={styles.resultPanel}>
          <Text style={styles.sectionTitle}>최근 결과</Text>
          {result?.summary ? (
            <View style={styles.resultBlock}>
              <Text style={styles.resultLabel}>요약</Text>
              <Text style={styles.resultText}>{result.summary}</Text>
            </View>
          ) : null}

          {result?.tags?.length ? (
            <View style={styles.resultBlock}>
              <Text style={styles.resultLabel}>태그</Text>
              <View style={styles.tagRow}>
                {result.tags.map((tag) => (
                  <StatusPill key={tag} label={tag} tone="info" />
                ))}
              </View>
            </View>
          ) : null}

          {result?.todos?.length ? (
            <View style={styles.resultBlock}>
              <Text style={styles.resultLabel}>할 일</Text>
              <View style={styles.todoList}>
                {result.todos.map((todo) => (
                  <View key={`${todo.priority}-${todo.text}`} style={styles.todoItem}>
                    <StatusPill label={todo.priority} tone="warning" />
                    <Text style={styles.todoText}>{todo.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {!result?.summary && !result?.tags?.length && !result?.todos?.length ? (
            <Text style={styles.emptyResult}>
              아직 생성된 결과가 없습니다. 메모를 저장하고 AI 액션을 실행하세요.
            </Text>
          ) : null}
        </GlassPanel>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  editorPanel: {
    gap: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  titleInput: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.textPrimary,
    backgroundColor: colors.input,
    fontSize: 18,
    fontWeight: '700',
  },
  contentInput: {
    minHeight: 220,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: colors.textPrimary,
    backgroundColor: colors.input,
    lineHeight: 22,
  },
  aiPanel: {
    gap: spacing.md,
  },
  aiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionCaption: {
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  message: {
    color: colors.accentAmber,
    fontWeight: '600',
  },
  resultPanel: {
    gap: spacing.md,
  },
  resultBlock: {
    gap: spacing.sm,
  },
  resultLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  resultText: {
    color: colors.textPrimary,
    lineHeight: 22,
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  todoList: {
    gap: spacing.sm,
  },
  todoItem: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  todoText: {
    color: colors.textPrimary,
    flex: 1,
  },
  emptyResult: {
    color: colors.textMuted,
    lineHeight: 21,
  },
});
