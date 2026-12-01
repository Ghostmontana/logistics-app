import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Colors from '../../theme/colors';

interface DividerProps {
  style?: StyleProp<ViewStyle>;
  color?: string;
}

export const Divider: React.FC<DividerProps> = ({ style, color = Colors.hairline }) => {
  return <View style={[{ height: 1, backgroundColor: color }, style]} />;
};

export default Divider;
