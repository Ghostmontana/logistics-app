import React from 'react';
import { StyleSheet, View } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';
import { Spacing } from '../../theme/spacing';
import AppText from './AppText';

interface ProgressStepsProps {
  steps: string[];
  activeIndex: number;
}

export const ProgressSteps: React.FC<ProgressStepsProps> = ({ steps, activeIndex }) => {
  return (
    <View>
      <View style={styles.topRow}>
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            <View
              style={[
                styles.dot,
                index <= activeIndex ? styles.dotActive : styles.dotIdle,
              ]}
            />
            {index < steps.length - 1 ? (
              <View
                style={[
                  styles.line,
                  index < activeIndex ? styles.lineActive : styles.lineIdle,
                ]}
              />
            ) : null}
          </React.Fragment>
        ))}
      </View>
      <View style={styles.labelsRow}>
        {steps.map((step, index) => (
          <View key={step} style={styles.labelCell}>
            <AppText
              variant="micro"
              color={index <= activeIndex ? Colors.textSecondary : Colors.textMuted}
              align="center"
              numberOfLines={1}
            >
              {step}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: Radius.pill,
  },
  dotActive: {
    backgroundColor: Colors.champagne,
  },
  dotIdle: {
    backgroundColor: Colors.hairlineStrong,
  },
  line: {
    flex: 1,
    height: 1,
    marginHorizontal: 4,
  },
  lineActive: {
    backgroundColor: Colors.champagneDim,
  },
  lineIdle: {
    backgroundColor: Colors.hairline,
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
  },
  labelCell: {
    flex: 1,
  },
});

export default ProgressSteps;
