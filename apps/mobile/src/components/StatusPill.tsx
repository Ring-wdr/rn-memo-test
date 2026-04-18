import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/ui';

type StatusPillProps = {
  label: string;
  tone: 'info' | 'success' | 'warning';
};

export function StatusPill({ label, tone }: StatusPillProps) {
  return (
    <View
      style={[
        styles.base,
        tone === 'success' ? styles.success : tone === 'warning' ? styles.warning : styles.info,
      ]}>
      <Text style={[styles.label, tone === 'warning' && styles.warningLabel]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  info: {
    backgroundColor: 'rgba(97, 241, 255, 0.12)',
    borderColor: 'rgba(97, 241, 255, 0.18)',
  },
  success: {
    backgroundColor: 'rgba(98, 255, 174, 0.12)',
    borderColor: 'rgba(98, 255, 174, 0.2)',
  },
  warning: {
    backgroundColor: 'rgba(255, 202, 120, 0.18)',
    borderColor: 'rgba(255, 202, 120, 0.24)',
  },
  label: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  warningLabel: {
    color: '#fff6e0',
  },
});
