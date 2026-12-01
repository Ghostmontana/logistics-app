import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Colors from '../../theme/colors';
import Radius from '../../theme/radius';

interface SurfaceProps {
  children?: React.ReactNode;
  variant?: 'default' | 'raised' | 'flat';
  padding?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export const Surface: React.FC<SurfaceProps> = ({
  children,
  variant = 'default',
  padding = 16,
  radius = Radius.lg,
  style,
}) => {
  const backgroundColor =
    variant === 'raised'
      ? Colors.surfaceRaised
      : variant === 'flat'
      ? Colors.background
      : Colors.surface;

  return (
    <View
      style={[
        {
          backgroundColor,
          borderRadius: radius,
          borderWidth: 1,
          borderColor: Colors.hairline,
          padding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export default Surface;
