import { useFocusEffect, useRouter } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Note } from '@local-note-copilot/shared';
import { ActionButton } from '@/components/ActionButton';
import { GlassPanel } from '@/components/GlassPanel';
import { StatusPill } from '@/components/StatusPill';
import { colors, spacing } from '@/constants/ui';
import { listNotes, type NoteListItem } from '@/db/repository';
import { formatRelativeDate } from '@/lib/date';

export default function NotesIndexScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState<NoteListItem[]>([]);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useFocusEffect(() => {
    void refreshNotes(deferredSearchQuery);
  });

  async function refreshNotes(query: string) {
    const nextNotes = await listNotes(query);
    setNotes(nextNotes);
  }

  function openNote(note: Note | Pick<Note, 'id'>) {
    router.push({
      pathname: '/notes/[id]',
      params: { id: note.id },
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backgroundGlowTop} />
      <View style={styles.backgroundGlowBottom} />
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={notes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={styles.eyebrow}>LOCAL NOTE COPILOT</Text>
            <Text style={styles.title}>개인 메모 정리 비서</Text>
            <Text style={styles.subtitle}>
              로컬 SQLite에 메모를 저장하고, Ollama 기반 로컬 서버로 요약과 태그, 할 일을
              생성합니다.
            </Text>

            <GlassPanel style={styles.searchPanel}>
              <Text style={styles.sectionLabel}>메모 검색</Text>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="제목이나 본문으로 검색"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
              <View style={styles.topActions}>
                <ActionButton
                  label="새 메모"
                  variant="primary"
                  onPress={() => openNote({ id: 'new' })}
                />
                <ActionButton
                  label="히스토리"
                  variant="ghost"
                  onPress={() => router.push('/history')}
                />
                <ActionButton
                  label="설정"
                  variant="ghost"
                  onPress={() => router.push('/settings')}
                />
              </View>
            </GlassPanel>
          </View>
        }
        ListEmptyComponent={
          <GlassPanel style={styles.emptyPanel}>
            <Text style={styles.emptyTitle}>메모가 없습니다.</Text>
            <Text style={styles.emptyDescription}>
              첫 메모를 만들고 요약, 태그 추천, 할 일 추출 흐름을 바로 확인할 수 있습니다.
            </Text>
          </GlassPanel>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => openNote(item)}>
            <GlassPanel style={styles.noteCard}>
              <View style={styles.noteCardHeader}>
                <View style={styles.noteCardHeading}>
                  <Text numberOfLines={1} style={styles.noteTitle}>
                    {item.title}
                  </Text>
                  <Text numberOfLines={2} style={styles.noteSnippet}>
                    {item.content}
                  </Text>
                </View>
                <Text style={styles.noteDate}>{formatRelativeDate(item.updatedAt)}</Text>
              </View>

              <View style={styles.noteMetaRow}>
                {item.hasSummary ? <StatusPill label="summary" tone="info" /> : null}
                {item.hasTags ? <StatusPill label="tags" tone="success" /> : null}
                {item.hasTodos ? <StatusPill label="todos" tone="warning" /> : null}
              </View>
            </GlassPanel>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundGlowTop: {
    position: 'absolute',
    top: -120,
    right: -40,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: colors.glowCyan,
    opacity: 0.16,
  },
  backgroundGlowBottom: {
    position: 'absolute',
    bottom: -100,
    left: -60,
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: colors.glowAmber,
    opacity: 0.14,
  },
  list: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerBlock: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  eyebrow: {
    color: colors.accentCyan,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 31,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  searchPanel: {
    gap: spacing.md,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.textPrimary,
    backgroundColor: colors.input,
  },
  topActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  emptyPanel: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyDescription: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  noteCard: {
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  noteCardHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  noteCardHeading: {
    flex: 1,
    gap: spacing.xs,
  },
  noteTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  noteSnippet: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  noteDate: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  noteMetaRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
});
