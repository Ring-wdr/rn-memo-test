import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useDeferredValue, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Note } from '@local-note-copilot/shared';
import { ActionButton } from '@/components/ActionButton';
import { StatusPill } from '@/components/StatusPill';
import { spacing, type ThemeColors } from '@/constants/ui';
import { listNotes, type NoteListItem } from '@/db/repository';
import { formatRelativeDate } from '@/lib/date';
import { useAppTheme } from '@/lib/theme';

function getTodayLabel() {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date());
}

export default function NotesIndexScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState<NoteListItem[]>([]);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const latestRequestId = useRef(0);
  const summaryCount = notes.filter((note) => note.hasSummary).length;
  const todoCount = notes.filter((note) => note.hasTodos).length;

  const handleFocus = useCallback(() => {
    void refreshNotes(deferredSearchQuery);
  }, [deferredSearchQuery]);

  useFocusEffect(handleFocus);

  async function refreshNotes(query: string) {
    const requestId = ++latestRequestId.current;
    const nextNotes = await listNotes(query);
    if (requestId === latestRequestId.current) {
      setNotes(nextNotes);
    }
  }

  function openNote(note: Note | Pick<Note, 'id'>) {
    router.push({
      pathname: '/notes/[id]',
      params: { id: note.id },
    });
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={notes}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.masthead}>
              <View style={styles.mastheadCopy}>
                <Text style={styles.kicker}>{getTodayLabel()}</Text>
                <Text style={styles.title}>오늘의 메모 흐름</Text>
              </View>
              <ActionButton label="새 메모" variant="primary" onPress={() => openNote({ id: 'new' })} />
            </View>

            <Text style={styles.metaLine}>
              <Text style={styles.metaLabel}>총 </Text>
              <Text style={styles.metaValue}>{notes.length}</Text>
              <Text style={styles.metaLabel}>개 · 요약 </Text>
              <Text style={styles.metaValue}>{summaryCount}</Text>
              <Text style={styles.metaLabel}>개 · 할 일 </Text>
              <Text style={styles.metaValue}>{todoCount}</Text>
              <Text style={styles.metaLabel}>개</Text>
            </Text>

            <View style={styles.searchField}>
              <Text style={styles.sectionLabel}>찾기</Text>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="제목이나 본문으로 검색"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            {searchQuery.trim() ? (
              <>
                <Text style={styles.emptyTitle}>검색 결과가 없습니다.</Text>
                <Text style={styles.emptyDescription}>
                  다른 키워드로 다시 찾아보거나 검색어를 지워 전체 메모를 확인해 보세요.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.emptyTitle}>첫 메모를 남겨보세요.</Text>
                <Text style={styles.emptyDescription}>
                  메모를 만든 뒤 요약, 태그, 할 일 추출까지 같은 흐름에서 바로 이어갈 수 있습니다.
                </Text>
              </>
            )}
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        renderItem={({ item }) => (
          <Pressable onPress={() => openNote(item)} style={styles.noteRow}>
            <View style={styles.noteMain}>
              <Text numberOfLines={1} style={styles.noteTitle}>
                {item.title}
              </Text>
              <Text numberOfLines={2} style={styles.noteSnippet}>
                {item.content}
              </Text>
            </View>
            <View style={styles.noteMeta}>
              <Text style={styles.noteDate}>{formatRelativeDate(item.updatedAt)}</Text>
              <View style={styles.noteTags}>
                {item.hasSummary ? <StatusPill label="summary" tone="info" /> : null}
                {item.hasTodos ? <StatusPill label="todos" tone="warning" /> : null}
              </View>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    list: {
      flex: 1,
    },
    content: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
    },
    headerBlock: {
      gap: spacing.lg,
      marginBottom: spacing.lg,
    },
    masthead: {
      gap: spacing.md,
    },
    mastheadCopy: {
      gap: spacing.xs,
    },
    kicker: {
      color: colors.accentAmber,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 34,
      fontWeight: '800',
      letterSpacing: -0.8,
    },
    metaLine: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 20,
    },
    metaLabel: {
      color: colors.textSecondary,
    },
    metaValue: {
      color: colors.textPrimary,
      fontWeight: '700',
    },
    searchField: {
      gap: spacing.sm,
    },
    sectionLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.4,
      textTransform: 'uppercase',
    },
    input: {
      paddingHorizontal: 0,
      paddingVertical: 8,
      color: colors.textPrimary,
      fontSize: 16,
    },
    emptyState: {
      paddingVertical: spacing.md,
      gap: spacing.xs,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    emptyDescription: {
      color: colors.textSecondary,
      lineHeight: 22,
      maxWidth: 280,
    },
    divider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    noteRow: {
      paddingVertical: spacing.md,
      gap: spacing.xs,
    },
    noteMain: {
      gap: 8,
    },
    noteTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    noteSnippet: {
      color: colors.textSecondary,
      lineHeight: 21,
    },
    noteMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    noteDate: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },
    noteTags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
  });
}
