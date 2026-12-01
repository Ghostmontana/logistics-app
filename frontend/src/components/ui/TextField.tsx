import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';

interface TextFieldProps extends TextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  hint,
  error,
  mono = false,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label ? (
        <AppText variant="label" color={Colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        {...rest}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={Colors.textMuted}
        selectionColor={Colors.champagne}
        style={[
          styles.input,
          mono && styles.mono,
          focused && styles.inputFocused,
          !!error && styles.inputError,
          style,
        ]}
      />
      {error ? (
        <AppText variant="bodySm" color={Colors.danger} style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="bodySm" color={Colors.textMuted} style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: Spacing.sm,
  },
  input: {
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    color: Colors.text,
    fontSize: 14,
  },
  inputFocused: {
    borderColor: Colors.champagne,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  mono: {
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  helper: {
    marginTop: Spacing.xs,
  },
});

export default TextField;
