import { Feather } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppSettings, ThemeMode } from '@local-note-copilot/shared';
import { spacing, type ThemeColors } from '@/constants/ui';
import { getSettings } from '@/db/repository';
import { useAppTheme } from '@/lib/theme';

const themeLabels: Record<ThemeMode, string> = {
  light: '라이트',
  dark: '다크',
  system: '시스템',
};

export default function SettingsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const handleFocus = useCallback(() => {
    void loadSettings();
  }, []);

  useFocusEffect(handleFocus);

  async function loadSettings() {
    const nextSettings = await getSettings();
    setSettings(nextSettings);
  }

  if (!settings) {
    return null;
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Settings</Text>
          <Text style={styles.title}>앱 동작과 연결 기준을 항목별로 관리합니다.</Text>
          <Text style={styles.caption}>
            필요한 항목만 열어 수정할 수 있도록 설정 화면을 세 갈래로 나눴습니다.
          </Text>
        </View>

        <View style={styles.list}>
          <SettingsRow
            label="앱 테마"
            value={themeLabels[settings.themeMode]}
            description="라이트, 다크, 시스템 중에서 앱이 따를 기준을 선택합니다."
            onPress={() => router.push('/settings/theme')}
            colors={colors}
          />
          <SettingsRow
            label="로컬 서버"
            value={settings.llmBaseUrl}
            description={`응답 제한 ${settings.requestTimeoutMs.toLocaleString()}ms`}
            onPress={() => router.push('/settings/server')}
            colors={colors}
          />
          <SettingsRow
            label="기본 모델"
            value={settings.llmModel || '선택되지 않음'}
            description="연결 가능한 로컬 모델 중 기본값을 지정합니다."
            onPress={() => router.push('/settings/model')}
            colors={colors}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsRow({
  label,
  value,
  description,
  onPress,
  colors,
}: {
  label: string;
  value: string;
  description: string;
  onPress: () => void;
  colors: ThemeColors;
}) {
  const styles = createRowStyles(colors);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.textMuted} />
    </Pressable>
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
      gap: spacing.xl,
    },
    header: {
      gap: spacing.sm,
    },
    eyebrow: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.1,
      textTransform: 'uppercase',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 34,
    },
    caption: {
      color: colors.textSecondary,
      lineHeight: 20,
    },
    list: {
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.paperRaised,
      overflow: 'hidden',
    },
  });
}

function createRowStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
      backgroundColor: colors.paperRaised,
    },
    rowPressed: {
      backgroundColor: colors.panelSoft,
    },
    copy: {
      flex: 1,
      gap: 4,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    value: {
      color: colors.accentAmber,
      fontSize: 14,
      fontWeight: '600',
    },
    description: {
      color: colors.textSecondary,
      lineHeight: 20,
    },
  });
}
