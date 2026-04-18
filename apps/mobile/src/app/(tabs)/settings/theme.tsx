import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppSettings, ThemeMode } from '@local-note-copilot/shared';
import { ActionButton } from '@/components/ActionButton';
import { spacing, type ThemeColors } from '@/constants/ui';
import { getSettings, saveSettings } from '@/db/repository';
import { useAppTheme } from '@/lib/theme';

const themeOptions: Array<{
  value: ThemeMode;
  label: string;
  description: string;
}> = [
  {
    value: 'light',
    label: '라이트',
    description: '밝은 배경과 종이 질감 중심으로 표시합니다.',
  },
  {
    value: 'dark',
    label: '다크',
    description: '어두운 배경과 낮은 눈부심으로 표시합니다.',
  },
  {
    value: 'system',
    label: '시스템',
    description: '기기 테마가 바뀌면 앱도 함께 따라갑니다.',
  },
];

export default function ThemeSettingsScreen() {
  const { colors, setThemeMode } = useAppTheme();
  const styles = createStyles(colors);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleFocus = useCallback(() => {
    void loadSettings();
  }, []);

  useFocusEffect(handleFocus);

  async function loadSettings() {
    const nextSettings = await getSettings();
    setSettings(nextSettings);
    setMessage(null);
  }

  async function handleSave() {
    if (!settings) {
      return;
    }

    await saveSettings(settings);
    setThemeMode(settings.themeMode);
    setMessage('테마 설정을 저장했습니다.');
  }

  if (!settings) {
    return null;
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>앱 테마</Text>
          <Text style={styles.caption}>
            현재 기기의 화면 환경에 맞게 앱의 기본 분위기를 선택합니다.
          </Text>
        </View>

        <View style={styles.list}>
          {themeOptions.map((option, index) => (
            <View
              key={option.value}
              style={[styles.row, index === themeOptions.length - 1 && styles.rowLast]}
            >
              <View style={styles.copy}>
                <Text style={styles.rowTitle}>{option.label}</Text>
                <Text style={styles.rowDescription}>{option.description}</Text>
              </View>
              <ActionButton
                label={settings.themeMode === option.value ? '선택됨' : '선택'}
                variant={settings.themeMode === option.value ? 'primary' : 'ghost'}
                onPress={() => {
                  setSettings((current) => (current ? { ...current, themeMode: option.value } : current));
                  setMessage(null);
                }}
              />
            </View>
          ))}
        </View>

        <ActionButton label="설정 저장" variant="primary" onPress={() => void handleSave()} />
        {message ? <Text style={styles.message}>{message}</Text> : null}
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
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
      gap: spacing.lg,
    },
    header: {
      gap: spacing.xs,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: '700',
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
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    rowLast: {
      borderBottomWidth: 0,
    },
    copy: {
      flex: 1,
      gap: 4,
    },
    rowTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    rowDescription: {
      color: colors.textSecondary,
      lineHeight: 20,
    },
    message: {
      color: colors.accentAmber,
      fontWeight: '600',
      lineHeight: 20,
    },
  });
}
