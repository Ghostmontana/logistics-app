import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';

export type FeatherName = keyof typeof Feather.glyphMap;

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'md' | 'sm';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: FeatherName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const VARIANT_STYLES: Record<
  ButtonVariant,
  { background: string; border: string; text: string; icon: string }
> = {
  primary: {
    background: Colors.champagne,
    border: Colors.champagne,
    text: Colors.onPrimary,
    icon: Colors.onPrimary,
  },
  secondary: {
    background: 'transparent',
    border: Colors.hairlineStrong,
    text: Colors.text,
    icon: Colors.textSecondary,
  },
  ghost: {
    background: 'transparent',
    border: 'transparent',
    text: Colors.textSecondary,
    icon: Colors.textSecondary,
  },
  destructive: {
    background: 'transparent',
    border: Colors.danger,
    text: Colors.danger,
    icon: Colors.danger,
  },
};

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
}) => {
  const palette = VARIANT_STYLES[variant];
  const isDisabled = disabled || loading;
  const height = size === 'md' ? 48 : 40;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: isDisabled ? 0.45 : pressed ? 0.82 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <Feather name={icon} size={size === 'md' ? 18 : 16} color={palette.icon} /> : null}
          <AppText
            variant="heading"
            color={palette.text}
            style={[styles.label, size === 'sm' && styles.labelSm]}
          >
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 14,
  },
});

export default Button;
