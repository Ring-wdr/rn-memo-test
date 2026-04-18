import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, type ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';

type GlobalRouteBarProps = {
  title: string;
  showBackButton: boolean;
  onBackPress: () => void;
};

export function GlobalRouteBar({
  title,
  showBackButton,
  onBackPress,
}: GlobalRouteBarProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.panel}>
      <View style={styles.row}>
        {showBackButton ? (
          <Pressable accessibilityRole="button" onPress={onBackPress} style={styles.backButton}>
            <Feather color={colors.textPrimary} name="arrow-left" size={16} />
            <Text style={styles.backLabel}>뒤로</Text>
          </Pressable>
        ) : (
          <View style={styles.backSpacer} />
        )}

        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      paddingTop: 4,
      paddingBottom: 10,
      paddingHorizontal: 2,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.divider,
    },
    row: {
      minHeight: 36,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 4,
      paddingRight: 6,
    },
    backLabel: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '600',
    },
    backSpacer: {
      width: 24,
    },
    title: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
  });
}
