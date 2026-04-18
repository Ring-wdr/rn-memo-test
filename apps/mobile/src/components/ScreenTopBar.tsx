import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { spacing, type ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';
import { GlassPanel } from './GlassPanel';

type ScreenTopBarProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  backLabel?: string;
  onBackPress?: () => void;
  rightSlot?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function ScreenTopBar({
  eyebrow,
  title,
  subtitle,
  showBackButton = false,
  backLabel = '뒤로',
  onBackPress,
  rightSlot,
  style,
}: ScreenTopBarProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <GlassPanel style={[styles.panel, style]}>
      {showBackButton || rightSlot ? (
        <View style={styles.topRow}>
          {showBackButton ? (
            <Pressable
              accessibilityRole="button"
              disabled={!onBackPress}
              onPress={onBackPress}
              style={[styles.backButton, !onBackPress && styles.backButtonDisabled]}>
              <Feather color={colors.textPrimary} name="arrow-left" size={16} />
              <Text style={styles.backLabel}>{backLabel}</Text>
            </Pressable>
          ) : (
            <View />
          )}

          {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
        </View>
      ) : null}

      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </GlassPanel>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    panel: {
      gap: spacing.md,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    backButton: {
      minHeight: 40,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.panelSoft,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    backButtonDisabled: {
      opacity: 0.55,
    },
    backLabel: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: '700',
    },
    rightSlot: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: spacing.sm,
      flexWrap: 'wrap',
      flex: 1,
      minWidth: 120,
    },
    copy: {
      gap: spacing.xs,
    },
    eyebrow: {
      color: colors.accentAmber,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1.2,
      textTransform: 'uppercase',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 30,
      fontWeight: '800',
      letterSpacing: -0.6,
    },
    subtitle: {
      color: colors.textSecondary,
      lineHeight: 22,
      maxWidth: 420,
    },
  });
}
