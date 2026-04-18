import { useFocusEffect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppSettings } from '@local-note-copilot/shared';
import { getModelsPromise, healthCheck, resetModelsPromise } from '@/api/client';
import { ActionButton } from '@/components/ActionButton';
import { GlassPanel } from '@/components/GlassPanel';
import { StatusPill } from '@/components/StatusPill';
import { colors, spacing } from '@/constants/ui';
import { getSettings, saveSettings } from '@/db/repository';

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [connectionState, setConnectionState] = useState<'idle' | 'checking' | 'ready' | 'error'>(
    'idle',
  );
  const [connectionMessage, setConnectionMessage] = useState<string | null>(null);

  useFocusEffect(() => {
    void loadSettings();
  });

  async function loadSettings() {
    const nextSettings = await getSettings();
    setSettings(nextSettings);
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

  async function handleSave() {
    if (!settings) {
      return;
    }

    await saveSettings(settings);
    setConnectionMessage('설정을 저장했습니다.');
  }

  async function handleCheckConnection() {
    if (!settings) {
      return;
    }

    setConnectionState('checking');
    setConnectionMessage(null);

    try {
      const health = await healthCheck(settings.llmBaseUrl, settings.requestTimeoutMs);
      setConnectionState('ready');
      setConnectionMessage(`연결 성공: ${health.model}`);
      if (!settings.llmModel && health.model) {
        setSettings((current) =>
          current
            ? {
                ...current,
                llmModel: health.model,
              }
            : current,
        );
      }
    } catch (error) {
      setConnectionState('error');
      setConnectionMessage(
        error instanceof Error ? error.message : '로컬 서버에 연결하지 못했습니다.',
      );
    }
  }

  async function handleRefreshModels() {
    if (!settings) {
      return;
    }

    resetModelsPromise();
    const nextModels = await getModelsPromise(settings.llmBaseUrl, settings.requestTimeoutMs);
    setModels(nextModels);
  }

  if (!settings) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ActionButton label="목록" variant="ghost" onPress={() => router.back()} />
          <Text style={styles.title}>연결 설정</Text>
          <Text style={styles.subtitle}>
            `localchat-gemma4`의 모델 연결 카드 흐름을 가져와, 모델 목록 확인과 연결 테스트를
            한 화면에 모았습니다.
          </Text>
        </View>

        <GlassPanel style={styles.panel}>
          <View style={styles.panelHeader}>
            <View style={styles.panelTitleGroup}>
              <Text style={styles.panelTitle}>모델 연결</Text>
              <Text style={styles.panelCaption}>로컬 서버와 Ollama 모델 선택</Text>
            </View>
            <StatusPill
              label={
                connectionState === 'checking'
                  ? 'checking'
                  : connectionState === 'ready'
                    ? 'ready'
                    : connectionState === 'error'
                      ? 'error'
                      : 'idle'
              }
              tone={
                connectionState === 'ready'
                  ? 'success'
                  : connectionState === 'error'
                    ? 'warning'
                    : 'info'
              }
            />
          </View>

          <Text style={styles.label}>로컬 서버 주소</Text>
          <TextInput
            value={settings.llmBaseUrl}
            onChangeText={(llmBaseUrl) =>
              setSettings((current) => (current ? { ...current, llmBaseUrl } : current))
            }
            autoCapitalize="none"
            placeholder="http://127.0.0.1:8787"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <Text style={styles.label}>요청 타임아웃(ms)</Text>
          <TextInput
            value={String(settings.requestTimeoutMs)}
            onChangeText={(value) =>
              setSettings((current) =>
                current
                  ? {
                      ...current,
                      requestTimeoutMs: Number.parseInt(value || '0', 10) || 60000,
                    }
                  : current,
              )
            }
            keyboardType="numeric"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <Text style={styles.label}>기본 모델</Text>
          <View style={styles.modelList}>
            {models.length ? (
              models.map((model) => (
                <ActionButton
                  key={model}
                  label={model}
                  variant={settings.llmModel === model ? 'primary' : 'ghost'}
                  onPress={() =>
                    setSettings((current) =>
                      current
                        ? {
                            ...current,
                            llmModel: model,
                          }
                        : current,
                    )
                  }
                />
              ))
            ) : (
              <Text style={styles.modelHint}>모델 목록을 아직 불러오지 못했습니다.</Text>
            )}
          </View>

          <View style={styles.actionRow}>
            <ActionButton
              label="연결 테스트"
              variant="primary"
              onPress={() => void handleCheckConnection()}
            />
            <ActionButton
              label="모델 새로고침"
              variant="ghost"
              onPress={() => void handleRefreshModels()}
            />
            <ActionButton label="설정 저장" variant="ghost" onPress={() => void handleSave()} />
          </View>

          {connectionMessage ? <Text style={styles.message}>{connectionMessage}</Text> : null}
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
    gap: spacing.sm,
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
  panel: {
    gap: spacing.md,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  panelTitleGroup: {
    gap: 4,
    flex: 1,
  },
  panelTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  panelCaption: {
    color: colors.textSecondary,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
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
  modelList: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  modelHint: {
    color: colors.textMuted,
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
});
