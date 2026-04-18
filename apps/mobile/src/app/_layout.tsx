import { Stack, useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { ThemeMode } from '@local-note-copilot/shared';
import { colors, spacing, type ThemeColors } from '@/constants/ui';
import { GlobalRouteBar } from '@/components/GlobalRouteBar';
import { bootstrapDatabase } from '@/db/client';
import { getSettings } from '@/db/repository';
import { getRouteHeaderMeta } from '@/lib/route-header';
import { AppThemeProvider, useAppTheme } from '@/lib/theme';

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [initialThemeMode, setInitialThemeMode] = useState<ThemeMode>('system');

  useEffect(() => {
    let active = true;

    void (async () => {
      await bootstrapDatabase();
      const settings = await getSettings();

      if (active) {
        setInitialThemeMode(settings.themeMode);
        setReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <View style={styles.bootScreen}>
        <ActivityIndicator size="large" color={colors.accentCyan} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppThemeProvider initialThemeMode={initialThemeMode}>
        <RootNavigator />
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { colors, resolvedTheme } = useAppTheme();
  const pathname = usePathname();
  const params = useGlobalSearchParams<{ id?: string }>();
  const router = useRouter();
  const styles = createNavigatorStyles(colors);
  const routeHeader = getRouteHeaderMeta({
    pathname,
    noteId: typeof params.id === 'string' ? params.id : undefined,
    canGoBack: router.canGoBack(),
  });

  function handleBackPress() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    if (routeHeader.fallbackRoute) {
      router.replace(routeHeader.fallbackRoute);
    }
  }

  return (
    <>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView edges={['top']} style={styles.shell}>
        <View style={styles.chrome}>
          <GlobalRouteBar
            onBackPress={handleBackPress}
            showBackButton={routeHeader.showBackButton}
            title={routeHeader.title}
          />
        </View>
        <View style={styles.stackWrap}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="notes/[id]"
              options={{
                animation: 'slide_from_right',
              }}
            />
          </Stack>
        </View>
      </SafeAreaView>
    </>
  );
}

function createNavigatorStyles(colors: ThemeColors) {
  return StyleSheet.create({
    shell: {
      flex: 1,
      backgroundColor: colors.background,
    },
    chrome: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.sm,
    },
    stackWrap: {
      flex: 1,
    },
  });
}

const styles = StyleSheet.create({
  bootScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
