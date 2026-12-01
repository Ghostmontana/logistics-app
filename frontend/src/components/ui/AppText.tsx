import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import Colors from '../../theme/colors';
import Typography, { TypeVariant } from '../../theme/typography';

interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  color = Colors.text,
  align,
  style,
  ...rest
}) => {
  return (
    <Text
      {...rest}
      style={[Typography[variant], { color, textAlign: align }, style]}
    />
  );
};

export default AppText;
