import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/constants/ui';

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

const styles = StyleSheet.create({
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
    backgroundColor: 'rgba(119, 28, 35, 0.4)',
    borderColor: 'rgba(255, 123, 135, 0.32)',
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryLabel: {
    color: '#07131a',
  },
  ghostLabel: {
    color: colors.textPrimary,
  },
});
