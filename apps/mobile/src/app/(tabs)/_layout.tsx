import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import type { ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '노트',
          tabBarIcon: ({ color, size, focused }) => (
            <Feather
              name="book-open"
              size={focused ? size + 1 : size}
              color={focused ? colors.accentAmber : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: '기록',
          tabBarIcon: ({ color, size, focused }) => (
            <Feather
              name="clock"
              size={focused ? size + 1 : size}
              color={focused ? colors.accentAmber : color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '설정',
          tabBarIcon: ({ color, size, focused }) => (
            <Feather
              name="sliders"
              size={focused ? size + 1 : size}
              color={focused ? colors.accentAmber : color}
            />
          ),
        }}
      />
    </Tabs>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    tabBar: {
      height: 78,
      backgroundColor: colors.paperRaised,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      paddingTop: 10,
      paddingBottom: 12,
      elevation: 0,
      shadowOpacity: 0,
    },
    tabItem: {
      gap: 6,
    },
    tabLabel: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
  });
}
