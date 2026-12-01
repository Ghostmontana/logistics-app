import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import AppText from './AppText';

type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'steel' | 'champagne';

interface StatusPillProps {
  label: string;
  tone?: StatusTone;
}

const TONE: Record<StatusTone, { color: string; background: string }> = {
  neutral: { color: Colors.textSecondary, background: 'rgba(154, 166, 184, 0.12)' },
  success: { color: Colors.success, background: 'rgba(47, 143, 131, 0.14)' },
  warning: { color: Colors.warning, background: 'rgba(185, 138, 62, 0.14)' },
  danger: { color: Colors.danger, background: 'rgba(192, 69, 90, 0.14)' },
  steel: { color: Colors.steel, background: 'rgba(42, 110, 166, 0.16)' },
  champagne: { color: Colors.champagne, background: Colors.champagneTint },
};

export const StatusPill: React.FC<StatusPillProps> = ({ label, tone = 'neutral' }) => {
  const palette = TONE[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      <View style={[styles.dot, { backgroundColor: palette.color }]} />
      <AppText variant="micro" color={palette.color} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: Radius.pill,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default StatusPill;
