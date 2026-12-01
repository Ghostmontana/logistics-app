import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../theme/colors';
import { Spacing } from '../theme/spacing';
import { useCart } from '../context/CartContext';
import { AppText, IconButton } from './ui';

interface HeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  onCartPress?: () => void;
  logoSource?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  eyebrow,
  onCartPress,
}) => {
  const { totalItems } = useCart();

  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        {eyebrow ? (
          <AppText variant="micro" color={Colors.textMuted}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="display" style={styles.title}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySm" color={Colors.textSecondary} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {onCartPress ? (
        <IconButton
          name="shopping-bag"
          onPress={onCartPress}
          badge={totalItems}
          accessibilityLabel={totalItems === 1 ? 'Open cart, 1 item' : `Open cart, ${totalItems} items`}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    marginTop: 2,
  },
  subtitle: {
    marginTop: Spacing.xs,
  },
});

export default Header;
