import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppSettings } from '@local-note-copilot/shared';
import { healthCheck } from '@/api/client';
import { ActionButton } from '@/components/ActionButton';
import { StatusPill } from '@/components/StatusPill';
import { spacing, type ThemeColors } from '@/constants/ui';
import { getSettings, saveSettings } from '@/db/repository';
import { useAppTheme } from '@/lib/theme';

export default function ServerSettingsScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [connectionState, setConnectionState] = useState<'idle' | 'checking' | 'ready' | 'error'>(
    'idle',
  );
  const [message, setMessage] = useState<string | null>(null);

  const handleFocus = useCallback(() => {
    void loadSettings();
  }, []);

  useFocusEffect(handleFocus);

  async function loadSettings() {
    const nextSettings = await getSettings();
    setSettings(nextSettings);
    setConnectionState('idle');
    setMessage(null);
  }

  async function handleSave() {
    if (!settings) {
      return;
    }

    await saveSettings(settings);
    setMessage('서버 설정을 저장했습니다.');
  }

  async function handleCheckConnection() {
    if (!settings) {
      return;
    }

    setConnectionState('checking');
    setMessage(null);

    try {
      const health = await healthCheck(settings.llmBaseUrl, settings.requestTimeoutMs);
      setConnectionState('ready');
      setMessage(`연결 성공: ${health.model}`);
    } catch (error) {
      setConnectionState('error');
      setMessage(error instanceof Error ? error.message : '로컬 서버에 연결하지 못했습니다.');
    }
  }

  if (!settings) {
    return null;
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>로컬 서버</Text>
            <Text style={styles.caption}>서버 주소와 응답 제한 시간을 관리하고 연결 상태를 확인합니다.</Text>
          </View>
          <StatusPill
            label={connectionState}
            tone={
              connectionState === 'ready'
                ? 'success'
                : connectionState === 'error'
                  ? 'warning'
                  : 'info'
            }
          />
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>서버 주소</Text>
            <TextInput
              value={settings.llmBaseUrl}
              onChangeText={(llmBaseUrl) => {
                setSettings((current) => (current ? { ...current, llmBaseUrl } : current));
                setMessage(null);
              }}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="http://127.0.0.1:8787"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>타임아웃 (ms)</Text>
            <TextInput
              value={String(settings.requestTimeoutMs)}
              onChangeText={(value) => {
                setSettings((current) =>
                  current
                    ? {
                        ...current,
                        requestTimeoutMs: Number.parseInt(value || '0', 10) || 60000,
                      }
                    : current,
                );
                setMessage(null);
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.actions}>
          <ActionButton label="연결 테스트" variant="primary" onPress={() => void handleCheckConnection()} />
          <ActionButton label="설정 저장" variant="ghost" onPress={() => void handleSave()} />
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
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    headerCopy: {
      flex: 1,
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
    form: {
      gap: spacing.md,
    },
    field: {
      gap: spacing.xs,
    },
    label: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },
    input: {
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 16,
      paddingVertical: 14,
      backgroundColor: colors.paper,
      color: colors.textPrimary,
    },
    actions: {
      flexDirection: 'row',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    message: {
      color: colors.accentAmber,
      fontWeight: '600',
      lineHeight: 20,
    },
  });
}
