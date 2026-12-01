import { TextStyle } from 'react-native';

type TypeVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'micro'
  | 'price'
  | 'number';

export const Typography: Record<TypeVariant, TextStyle> = {
  display: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
  },
  bodySm: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  micro: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '500',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  price: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  number: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
};

export type { TypeVariant };
export default Typography;
