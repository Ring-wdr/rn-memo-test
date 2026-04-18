import { Pressable, StyleSheet, Text } from 'react-native';
import type { ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
};

export function ActionButton({
  label,
  onPress,
  variant,
  disabled = false,
}: ActionButtonProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.base,
        variant === 'primary'
          ? styles.primary
          : variant === 'danger'
            ? styles.danger
            : styles.ghost,
        disabled && styles.disabled,
      ]}>
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          variant === 'primary' ? styles.primaryLabel : styles.ghostLabel,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    base: {
      minHeight: 44,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 999,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primary: {
      backgroundColor: colors.buttonPrimary,
      borderColor: colors.buttonPrimary,
    },
    ghost: {
      backgroundColor: colors.panelSoft,
      borderColor: colors.border,
    },
    danger: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    disabled: {
      opacity: 0.55,
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
    },
    primaryLabel: {
      color: colors.buttonPrimaryText,
    },
    ghostLabel: {
      color: colors.textPrimary,
    },
  });
}
