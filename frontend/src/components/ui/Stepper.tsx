import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import AppText from './AppText';

interface StepperProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  max?: number;
}

export const Stepper: React.FC<StepperProps> = ({
  value,
  onDecrement,
  onIncrement,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
}) => {
  const decrementDisabled = value <= min;
  const incrementDisabled = value >= max;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onDecrement}
        disabled={decrementDisabled}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        style={({ pressed }) => [
          styles.button,
          decrementDisabled && styles.disabled,
          pressed && { opacity: 0.7 },
        ]}
      >
        <Feather name="minus" size={14} color={Colors.text} />
      </Pressable>
      <AppText variant="price" style={styles.value}>
        {value}
      </AppText>
      <Pressable
        onPress={onIncrement}
        disabled={incrementDisabled}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={({ pressed }) => [
          styles.button,
          incrementDisabled && styles.disabled,
          pressed && { opacity: 0.7 },
        ]}
      >
        <Feather name="plus" size={14} color={Colors.text} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
    height: 48,
    paddingHorizontal: 4,
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
  value: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 15,
  },
});

export default Stepper;
