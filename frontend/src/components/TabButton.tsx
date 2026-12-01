import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { AppText, FeatherName } from './ui';

interface TabButtonProps {
  icon: FeatherName;
  label: string;
  active: boolean;
  onPress: () => void;
  badge?: number;
}

export const TabButton: React.FC<TabButtonProps> = ({
  icon,
  label,
  active,
  onPress,
  badge,
}) => {
  return (
    <Pressable
      style={styles.tabItem}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <View style={styles.iconWrap}>
        {active ? <View style={styles.indicator} /> : null}
        <Feather
          name={icon}
          size={18}
          color={active ? Colors.champagne : Colors.textMuted}
        />
        {typeof badge === 'number' && badge > 0 ? (
          <View style={styles.badge}>
            <AppText variant="micro" color={Colors.onPrimary} style={styles.badgeText}>
              {badge > 99 ? '99+' : badge}
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText
        variant="micro"
        color={active ? Colors.champagne : Colors.textMuted}
        style={styles.label}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  iconWrap: {
    width: 36,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicator: {
    position: 'absolute',
    top: -4,
    width: 18,
    height: 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.champagne,
  },
  label: {
    marginTop: 2,
    letterSpacing: 0.8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: Radius.pill,
    paddingHorizontal: 3,
    backgroundColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.surface,
  },
  badgeText: {
    fontSize: 8,
    letterSpacing: 0,
    fontWeight: '700',
  },
});

export default TabButton;
