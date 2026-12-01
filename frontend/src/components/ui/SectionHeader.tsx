import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';

interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, eyebrow, action }) => {
  return (
    <View style={styles.container}>
      <View style={styles.text}>
        {eyebrow ? (
          <AppText variant="micro" color={Colors.textMuted}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="heading" style={eyebrow ? styles.titleWithEyebrow : undefined}>
          {title}
        </AppText>
      </View>
      {action}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  text: {
    flex: 1,
  },
  titleWithEyebrow: {
    marginTop: 2,
  },
});

export default SectionHeader;
