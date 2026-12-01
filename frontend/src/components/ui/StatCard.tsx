import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';
import { FeatherName } from './Button';
import Surface from './Surface';

interface StatCardProps {
  icon: FeatherName;
  value: string;
  label: string;
}

export const StatCard: React.FC<StatCardProps> = ({ icon, value, label }) => {
  return (
    <Surface padding={16} style={styles.card}>
      <View style={styles.iconWrap}>
        <Feather name={icon} size={16} color={Colors.champagne} />
      </View>
      <AppText variant="number" style={styles.value}>
        {value}
      </AppText>
      <AppText variant="micro" color={Colors.textMuted}>
        {label}
      </AppText>
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '48%',
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  value: {
    marginBottom: Spacing.xs,
  },
});

export default StatCard;
