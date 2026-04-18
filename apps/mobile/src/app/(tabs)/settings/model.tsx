import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppSettings } from '@local-note-copilot/shared';
import { getModelsPromise, resetModelsPromise } from '@/api/client';
import { ActionButton } from '@/components/ActionButton';
import { spacing, type ThemeColors } from '@/constants/ui';
import { getSettings, saveSettings } from '@/db/repository';
import { useAppTheme } from '@/lib/theme';

export default function ModelSettingsScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const handleFocus = useCallback(() => {
    void loadSettings();
  }, []);

  useFocusEffect(handleFocus);

  async function loadSettings() {
    const nextSettings = await getSettings();
    setSettings(nextSettings);
    setMessage(null);
    await loadModels(nextSettings);
  }

  async function loadModels(activeSettings: AppSettings) {
    try {
      const nextModels = await getModelsPromise(
        activeSettings.llmBaseUrl,
        activeSettings.requestTimeoutMs,
      );
      setModels(nextModels);
    } catch {
      setModels([]);
    }
  }

  async function handleRefreshModels() {
    if (!settings) {
      return;
    }

    resetModelsPromise();
    setMessage(null);
    await loadModels(settings);
  }

  async function handleSave() {
    if (!settings) {
      return;
    }

    await saveSettings(settings);
    setMessage('기본 모델을 저장했습니다.');
  }

  if (!settings) {
    return null;
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>기본 모델</Text>
          <Text style={styles.caption}>현재 서버에서 사용할 기본 모델을 선택합니다.</Text>
        </View>

        <View style={styles.actions}>
          <ActionButton label="모델 새로고침" variant="ghost" onPress={() => void handleRefreshModels()} />
          <ActionButton label="설정 저장" variant="primary" onPress={() => void handleSave()} />
        </View>

        <View style={[styles.list, !models.length && styles.listEmpty]}>
          {models.length ? (
            models.map((model, index) => (
              <View key={model} style={[styles.row, index === models.length - 1 && styles.rowLast]}>
                <View style={styles.copy}>
                  <Text style={styles.rowTitle}>{model}</Text>
                  <Text style={styles.rowDescription}>
                    {settings.llmModel === model
                      ? '현재 기본 모델로 선택되어 있습니다.'
                      : '기본 모델로 사용할 수 있습니다.'}
                  </Text>
                </View>
                <ActionButton
                  label={settings.llmModel === model ? '선택됨' : '선택'}
                  variant={settings.llmModel === model ? 'primary' : 'ghost'}
                  onPress={() => {
                    setSettings((current) => (current ? { ...current, llmModel: model } : current));
                    setMessage(null);
                  }}
                />
              </View>
            ))
          ) : (
            <Text style={styles.empty}>아직 모델 목록을 불러오지 못했습니다.</Text>
          )}
        </View>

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
    actions: {
      flexDirection: 'row',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    list: {
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.paperRaised,
      overflow: 'hidden',
    },
    listEmpty: {
      minHeight: 140,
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
    empty: {
      color: colors.textSecondary,
      lineHeight: 20,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
    },
    message: {
      color: colors.accentAmber,
      fontWeight: '600',
      lineHeight: 20,
    },
  });
}
