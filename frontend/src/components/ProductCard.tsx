import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { Product } from '../types';
import { AppText, IconButton, StatusPill } from './ui';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart: () => void;
  style?: StyleProp<ViewStyle>;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAddToCart,
  style,
}) => {
  const isOutOfStock = product.quantity <= 0;
  const priceFormatted = `$${parseFloat(String(product.price)).toFixed(2)}`;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${priceFormatted}`}
    >
      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        ) : (
          <Feather name="package" size={34} color={Colors.textMuted} />
        )}
        <View style={styles.badge}>
          <StatusPill
            label={isOutOfStock ? 'Out of stock' : `${product.quantity} in stock`}
            tone={isOutOfStock ? 'danger' : 'success'}
          />
        </View>
      </View>

      <View style={styles.info}>
        {product.category ? (
          <AppText variant="micro" color={Colors.textMuted} numberOfLines={1}>
            {product.category}
          </AppText>
        ) : null}
        <AppText variant="heading" style={styles.name} numberOfLines={2}>
          {product.name}
        </AppText>

        <View style={styles.footer}>
          <AppText variant="price" color={Colors.champagne}>
            {priceFormatted}
          </AppText>
          <IconButton
            name="plus"
            onPress={onAddToCart}
            disabled={isOutOfStock}
            variant="outline"
            accessibilityLabel={`Add ${product.name} to cart`}
          />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.hairline,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.9,
    borderColor: Colors.hairlineStrong,
  },
  imageWrap: {
    aspectRatio: 3 / 4,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
  },
  info: {
    padding: Spacing.lg,
  },
  name: {
    marginTop: 4,
    marginBottom: Spacing.md,
    minHeight: 44,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export default ProductCard;
