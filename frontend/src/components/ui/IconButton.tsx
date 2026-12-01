import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import AppText from './AppText';
import { FeatherName } from './Button';

interface IconButtonProps {
  name: FeatherName;
  onPress?: () => void;
  size?: number;
  variant?: 'outline' | 'ghost' | 'solid';
  color?: string;
  badge?: number;
  disabled?: boolean;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

export const IconButton: React.FC<IconButtonProps> = ({
  name,
  onPress,
  size = 20,
  variant = 'outline',
  color,
  badge,
  disabled = false,
  accessibilityLabel,
  style,
}) => {
  const isSolid = variant === 'solid';
  const isGhost = variant === 'ghost';
  const iconColor = color || (isSolid ? Colors.onPrimary : Colors.textSecondary);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: isSolid ? Colors.champagne : 'transparent',
          borderColor: isGhost ? 'transparent' : isSolid ? Colors.champagne : Colors.hairline,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      <Feather name={name} size={size} color={iconColor} />
      {typeof badge === 'number' && badge > 0 ? (
        <View style={styles.badge}>
          <AppText variant="micro" color={Colors.onPrimary} style={styles.badgeText}>
            {badge > 99 ? '99+' : badge}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: Radius.pill,
    paddingHorizontal: 4,
    backgroundColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  badgeText: {
    fontSize: 9,
    letterSpacing: 0,
    fontWeight: '700',
  },
});

export default IconButton;
