import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';
import Button, { FeatherName } from './Button';

interface EmptyStateProps {
  icon: FeatherName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Feather name={icon} size={24} color={Colors.champagne} />
      </View>
      <AppText variant="title" align="center" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" color={Colors.textSecondary} align="center" style={styles.description}>
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.action} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.huge,
    paddingHorizontal: Spacing.xxxl,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  description: {
    maxWidth: 280,
  },
  action: {
    marginTop: Spacing.xl,
  },
});

export default EmptyState;
