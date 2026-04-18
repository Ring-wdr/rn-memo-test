import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';

type GlassPanelProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function GlassPanel({ children, style }: GlassPanelProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return <View style={[styles.panel, style]}>{children}</View>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      borderRadius: 18,
      backgroundColor: colors.panel,
      padding: 14,
      shadowColor: colors.shadowColor,
      shadowOpacity: 0.02,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      elevation: 0,
    },
  });
}
