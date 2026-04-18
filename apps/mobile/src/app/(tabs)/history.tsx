import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusPill } from '@/components/StatusPill';
import { spacing, type ThemeColors } from '@/constants/ui';
import { listHistory, type HistoryItem } from '@/db/repository';
import { formatRelativeDate } from '@/lib/date';
import { useAppTheme } from '@/lib/theme';

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [items, setItems] = useState<HistoryItem[]>([]);

  const handleFocus = useCallback(() => {
    void listHistory().then(setItems);
  }, []);

  useFocusEffect(handleFocus);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.content}
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>아직 저장된 AI 결과가 없습니다.</Text>
            <Text style={styles.emptyDescription}>
              노트 화면에서 요약, 태그, 할 일 추출을 실행하면 이곳에 기록이 쌓입니다.
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.entry}
            onPress={() =>
              router.push({
                pathname: '/notes/[id]',
                params: { id: item.noteId },
              })
            }
          >
            <View style={styles.entryHeader}>
              <Text style={styles.noteTitle}>{item.noteTitle}</Text>
              <View style={styles.entryMeta}>
                <Text style={styles.dateLabel}>{formatRelativeDate(item.createdAt)}</Text>
                <StatusPill label={item.actionType} tone="info" />
              </View>
            </View>

            {item.payload.summary ? <Text style={styles.bodyText}>{item.payload.summary}</Text> : null}

            {item.payload.tags?.length ? (
              <Text style={styles.metaText}>Tags: {item.payload.tags.join(' · ')}</Text>
            ) : null}

            {item.payload.todos?.length ? (
              <View style={styles.todoList}>
                {item.payload.todos.map((todo) => (
                  <Text key={`${todo.priority}-${todo.text}`} style={styles.todoText}>
                    {todo.priority.toUpperCase()} · {todo.text}
                  </Text>
                ))}
              </View>
            ) : null}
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
    content: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
    },
    emptyState: {
      marginTop: spacing.sm,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.divider,
      backgroundColor: 'transparent',
      paddingVertical: spacing.sm,
      paddingHorizontal: 0,
      gap: spacing.xs,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '600',
    },
    emptyDescription: {
      color: colors.textSecondary,
      lineHeight: 22,
    },
    divider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    entry: {
      borderLeftWidth: 1,
      borderLeftColor: colors.divider,
      paddingVertical: spacing.lg,
      paddingLeft: spacing.md,
      gap: spacing.sm,
    },
    entryHeader: {
      gap: spacing.xs,
    },
    entryMeta: {
      gap: 4,
    },
    noteTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '600',
    },
    dateLabel: {
      color: colors.textMuted,
      fontSize: 12,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    bodyText: {
      color: colors.textPrimary,
      lineHeight: 22,
    },
    metaText: {
      color: colors.textSecondary,
      lineHeight: 20,
    },
    todoList: {
      gap: spacing.xs,
    },
    todoText: {
      color: colors.textSecondary,
      lineHeight: 20,
    },
  });
}
