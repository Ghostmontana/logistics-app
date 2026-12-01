import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';
import { FeatherName } from './Button';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: FeatherName;
}

export const Chip: React.FC<ChipProps> = ({ label, active = false, onPress, icon }) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && { opacity: 0.8 },
      ]}
    >
      {icon ? (
        <Feather
          name={icon}
          size={13}
          color={active ? Colors.champagne : Colors.textSecondary}
        />
      ) : null}
      <AppText
        variant="bodySm"
        color={active ? Colors.champagne : Colors.textSecondary}
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    borderColor: Colors.champagne,
    backgroundColor: Colors.champagneTint,
  },
  label: {
    fontWeight: '600',
  },
});

export default Chip;
