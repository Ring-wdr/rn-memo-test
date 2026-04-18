import { useLocalSearchParams, useRouter } from 'expo-router';
import { startTransition, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
import { spacing, type ThemeColors } from '@/constants/ui';
import {
  createNote,
  deleteNote,
  getMergedAiPayload,
  getNoteById,
  getSettings,
  saveAiResult,
  updateNote,
} from '@/db/repository';
import { useAppTheme } from '@/lib/theme';
import { NOTES_HOME_ROUTE } from '@/lib/route-header';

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

function getAiActionFeedback(actionType: AiActionType | null) {
  switch (actionType) {
    case 'summary':
      return {
        title: '요약 생성 중',
        description: '잠시만 기다려주세요. 메모 내용을 요약하고 있습니다.',
      };
    case 'tags':
      return {
        title: '태그 제안 중',
        description: '잠시만 기다려주세요. 메모 내용을 기준으로 태그를 고르고 있습니다.',
      };
    case 'todos':
      return {
        title: '할 일 추출 중',
        description: '잠시만 기다려주세요. 실행 가능한 할 일을 추출하고 있습니다.',
      };
    case 'all':
      return {
        title: '전체 분석 실행 중',
        description: '잠시만 기다려주세요. 요약, 태그, 할 일을 한 번에 생성하고 있습니다.',
      };
    default:
      return {
        title: 'AI 작업 실행 중',
        description: '잠시만 기다려주세요. 메모 내용과 연결 설정을 기준으로 처리하고 있습니다.',
      };
  }
}

export default function NoteDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const noteId = typeof params.id === 'string' ? params.id : 'new';
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [draft, setDraft] = useState<DraftState>(EMPTY_DRAFT);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [result, setResult] = useState<AiGeneratedPayload | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'running'>('idle');
  const [activeAction, setActiveAction] = useState<AiActionType | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const aiActionFeedback = getAiActionFeedback(activeAction);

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

  async function persistNote(options?: { preserveStatus?: boolean }) {
    const normalizedTitle =
      draft.title.trim() || draft.content.trim().split('\n')[0] || 'Untitled note';

    if (!options?.preserveStatus) {
      setStatus('saving');
      setMessage(null);
    }

    const nextNote: Note =
      draft.id === 'new'
        ? await createNote({ title: normalizedTitle, content: draft.content })
        : await updateNote(draft.id, { title: normalizedTitle, content: draft.content });

    setDraft({
      id: nextNote.id,
      title: nextNote.title,
      content: nextNote.content,
    });
    if (!options?.preserveStatus) {
      setStatus('idle');
      setMessage('메모를 저장했습니다.');
    }

    if (draft.id === 'new') {
      router.replace({
        pathname: '/notes/[id]',
        params: { id: nextNote.id },
      });
    }

    return nextNote;
  }

  function leaveNoteDetail() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(NOTES_HOME_ROUTE);
  }

  async function handleDelete() {
    if (draft.id === 'new') {
      leaveNoteDetail();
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
            router.replace(NOTES_HOME_ROUTE);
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

    setActiveAction(actionType);
    setStatus('running');
    setMessage(null);

    try {
      const currentSettings = settings ?? (await getSettings());
      setSettings(currentSettings);

      const persistedNote = await persistNote({ preserveStatus: true });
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
      setMessage('AI 결과를 저장했습니다.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'AI 액션을 실행하지 못했습니다.');
    } finally {
      setActiveAction(null);
      setStatus('idle');
    }
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.actionRail}>
          <View style={styles.headerActions}>
            <ActionButton
              label={status === 'saving' ? '저장 중' : '저장'}
              variant="primary"
              disabled={status !== 'idle'}
              onPress={() => {
                void persistNote();
              }}
            />
            <ActionButton
              label={draft.id === 'new' ? '닫기' : '삭제'}
              variant="danger"
              disabled={status !== 'idle'}
              onPress={handleDelete}
            />
          </View>

          <View style={styles.aiPanel}>
            <View style={styles.aiHeader}>
              <View style={styles.aiTitleGroup}>
                <Text style={styles.aiKicker}>AI 보조</Text>
                <Text style={styles.aiTitle}>필요한 결과만 가볍게 실행</Text>
              </View>
              <View style={styles.aiStatusRow}>
                <StatusPill
                  label={status === 'running' ? 'running' : 'ready'}
                  tone={status === 'running' ? 'warning' : 'success'}
                />
              </View>
            </View>

            {status === 'running' ? (
              <View style={styles.aiOverlay}>
                <View style={styles.aiOverlayCard}>
                  <View style={styles.aiOverlayBadge}>
                    <Text style={styles.aiOverlayBadgeText}>AI</Text>
                  </View>
                  <ActivityIndicator size="small" color={colors.accentAmber} />
                  <Text style={styles.aiOverlayTitle}>{aiActionFeedback.title}</Text>
                  <Text style={styles.aiOverlayDescription}>{aiActionFeedback.description}</Text>
                </View>
              </View>
            ) : null}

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
          </View>
        </View>

        <GlassPanel style={styles.editorPanel}>
          <Text style={styles.sectionEyebrow}>메모</Text>
          <Text style={styles.title}>편집 내용</Text>
          <Text style={styles.editorIntro}>
            빠르게 실행한 액션 결과는 아래에서 참고하고, 여기서는 메모 흐름을 끊지 않고 바로 쓰는 데
            집중합니다.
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

        <View style={styles.resultPanel}>
          <View style={styles.resultHeader}>
            <Text style={styles.sectionEyebrow}>최근 결과</Text>
            <Text style={styles.sectionTitle}>AI 메모</Text>
            <Text style={styles.sectionCaption}>
              저장된 결과를 읽기 좋은 흐름으로 정리했습니다. 필요한 부분만 참고해 편집에 반영하세요.
            </Text>
          </View>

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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.lg,
    },
    actionRail: {
      gap: spacing.md,
    },
    headerActions: {
      flexDirection: 'row',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    editorPanel: {
      gap: spacing.lg,
    },
    sectionEyebrow: {
      color: colors.accentAmber,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 26,
      fontWeight: '800',
    },
    editorIntro: {
      color: colors.textSecondary,
      lineHeight: 21,
      marginTop: -2,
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
      minHeight: 320,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: 16,
      paddingVertical: 16,
      color: colors.textPrimary,
      backgroundColor: colors.input,
      lineHeight: 22,
      fontSize: 16,
    },
    aiPanel: {
      gap: spacing.sm,
      position: 'relative',
      paddingBottom: spacing.sm,
    },
    aiHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    aiTitleGroup: {
      gap: 4,
      flex: 1,
    },
    aiStatusRow: {
      alignSelf: 'flex-start',
    },
    aiKicker: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    aiTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    aiOverlay: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 20,
      backgroundColor: colors.overlayScrim,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.sm,
      zIndex: 2,
    },
    aiOverlayCard: {
      width: '100%',
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.paperRaised,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.lg,
      alignItems: 'center',
      gap: spacing.sm,
      shadowColor: colors.shadowColor,
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 10 },
      elevation: 2,
    },
    aiOverlayBadge: {
      minWidth: 42,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: colors.infoSoft,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    aiOverlayBadgeText: {
      color: colors.accentCyan,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    aiOverlayTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
    },
    aiOverlayDescription: {
      color: colors.textSecondary,
      lineHeight: 20,
      textAlign: 'center',
      maxWidth: 260,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
    },
    sectionCaption: {
      color: colors.textSecondary,
      lineHeight: 20,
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
      gap: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xl,
    },
    resultHeader: {
      gap: spacing.xs,
    },
    resultBlock: {
      gap: spacing.sm,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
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
      alignItems: 'flex-start',
    },
    todoText: {
      color: colors.textPrimary,
      flex: 1,
      lineHeight: 21,
    },
    emptyResult: {
      color: colors.textMuted,
      lineHeight: 21,
    },
  });
}
