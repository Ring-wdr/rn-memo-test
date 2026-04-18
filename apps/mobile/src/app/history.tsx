import { useFocusEffect, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { GlassPanel } from '@/components/GlassPanel';
import { StatusPill } from '@/components/StatusPill';
import { colors, spacing } from '@/constants/ui';
import { listHistory, type HistoryItem } from '@/db/repository';
import { formatRelativeDate } from '@/lib/date';

export default function HistoryScreen() {
  const router = useRouter();
  const [items, setItems] = useState<HistoryItem[]>([]);

  useFocusEffect(() => {
    void listHistory().then(setItems);
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.content}
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <ActionButton label="목록" variant="ghost" onPress={() => router.back()} />
            <Text style={styles.title}>AI 결과 히스토리</Text>
            <Text style={styles.subtitle}>
              각 메모에서 실행한 요약, 태그, 할 일 결과를 시간순으로 확인합니다.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlassPanel style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeading}>
                <Text style={styles.noteTitle}>{item.noteTitle}</Text>
                <Text style={styles.dateLabel}>{formatRelativeDate(item.createdAt)}</Text>
              </View>
              <StatusPill label={item.actionType} tone="info" />
            </View>
            {item.payload.summary ? <Text style={styles.bodyText}>{item.payload.summary}</Text> : null}
            {item.payload.tags?.length ? (
              <View style={styles.tagRow}>
                {item.payload.tags.map((tag) => (
                  <StatusPill key={tag} label={tag} tone="success" />
                ))}
              </View>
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
          </GlassPanel>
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
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  card: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardHeading: {
    gap: 4,
    flex: 1,
  },
  noteTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  dateLabel: {
    color: colors.textMuted,
    fontSize: 12,
  },
  bodyText: {
    color: colors.textPrimary,
    lineHeight: 21,
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  todoList: {
    gap: spacing.xs,
  },
  todoText: {
    color: colors.textSecondary,
  },
});
