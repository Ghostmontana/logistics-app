import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';

export interface SegmentOption {
  key: string;
  label: string;
}

interface SegmentedControlProps {
  options: SegmentOption[];
  value: string;
  onChange: (key: string) => void;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  value,
  onChange,
}) => {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.item}
          >
            <AppText
              variant="label"
              color={active ? Colors.champagne : Colors.textMuted}
              style={styles.label}
            >
              {option.label}
            </AppText>
            <View style={[styles.indicator, active && styles.indicatorActive]} />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  label: {
    textTransform: 'uppercase',
  },
  indicator: {
    position: 'absolute',
    bottom: -1,
    height: 2,
    width: '56%',
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: Colors.champagne,
  },
});

export default SegmentedControl;
