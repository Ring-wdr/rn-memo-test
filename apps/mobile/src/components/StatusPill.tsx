import { StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '@/constants/ui';
import { useAppTheme } from '@/lib/theme';

type StatusPillProps = {
  label: string;
  tone: 'info' | 'success' | 'warning';
};

export function StatusPill({ label, tone }: StatusPillProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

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

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    base: {
      alignSelf: 'flex-start',
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderWidth: 1,
    },
    info: {
      backgroundColor: colors.infoSoft,
      borderColor: colors.infoBorder,
    },
    success: {
      backgroundColor: colors.successSoft,
      borderColor: colors.successBorder,
    },
    warning: {
      backgroundColor: colors.warningSoft,
      borderColor: colors.warningBorder,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    warningLabel: {
      color: colors.warningText,
    },
  });
}
