import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import {
  AppText,
  Button,
  Divider,
  IconButton,
  StatusPill,
  Stepper,
} from '../components/ui';

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
  onNavigateCart: () => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  onBack,
  onNavigateCart,
}) => {
  const [qty, setQty] = useState<number>(1);
  const [added, setAdded] = useState<boolean>(false);
  const { addToCart, totalItems } = useCart();

  const isOutOfStock = product.quantity <= 0;
  const priceFormatted = `$${parseFloat(String(product.price)).toFixed(2)}`;

  const handleAddToCart = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.media}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Feather name="package" size={52} color={Colors.textMuted} />
              <AppText variant="micro" color={Colors.textMuted} style={styles.placeholderText}>
                Image unavailable
              </AppText>
            </View>
          )}
          <LinearGradient
            colors={['rgba(7, 11, 22, 0.55)', 'transparent', 'rgba(10, 15, 31, 0.95)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.floatingTop}>
            <IconButton
              name="arrow-left"
              onPress={onBack}
              variant="outline"
              accessibilityLabel="Go back"
            />
            <IconButton
              name="shopping-bag"
              onPress={onNavigateCart}
              badge={totalItems}
              accessibilityLabel="Open cart"
            />
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.metaRow}>
            <AppText variant="micro" color={Colors.textMuted}>
              {product.category || 'Warehouse hardware'}
            </AppText>
            <StatusPill
              label={isOutOfStock ? 'Out of stock' : `${product.quantity} available`}
              tone={isOutOfStock ? 'danger' : 'success'}
            />
          </View>

          <AppText variant="title" style={styles.title}>
            {product.name}
          </AppText>
          <AppText variant="price" color={Colors.champagne} style={styles.price}>
            {priceFormatted}
          </AppText>

          <Divider style={styles.divider} />

          <AppText variant="label" color={Colors.textSecondary} style={styles.sectionLabel}>
            Item description
          </AppText>
          <AppText variant="body" color={Colors.textSecondary} style={styles.description}>
            {product.description ||
              'Professional grade logistics equipment and storage supplies engineered for industrial dependability, fast barcode integration, and reliable multi-channel dispatch.'}
          </AppText>

          <View style={styles.specs}>
            <SpecRow label="SKU code" value={`LOG-PRD-00${product.id}`} />
            <SpecRow label="Category" value={product.category || 'Hardware & supplies'} />
            <SpecRow label="Warranty" value="12 months manufacturer" />
            <SpecRow label="Dispatch time" value="Same day before 4 PM" last />
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Stepper
          value={qty}
          min={1}
          max={Math.max(1, product.quantity)}
          onDecrement={() => setQty(Math.max(1, qty - 1))}
          onIncrement={() => setQty(Math.min(product.quantity, qty + 1))}
        />
        <Button
          label={added ? 'Added to cart' : isOutOfStock ? 'Out of stock' : `Add ${qty} to cart`}
          icon={added ? 'check' : 'shopping-bag'}
          onPress={handleAddToCart}
          disabled={isOutOfStock}
          style={styles.addButton}
        />
      </View>
    </View>
  );
};

interface SpecRowProps {
  label: string;
  value: string;
  last?: boolean;
}

const SpecRow: React.FC<SpecRowProps> = ({ label, value, last }) => (
  <View style={[styles.specRow, !last && styles.specRowBorder]}>
    <AppText variant="bodySm" color={Colors.textMuted}>
      {label}
    </AppText>
    <AppText variant="bodySm" style={styles.specValue}>
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 120,
  },
  media: {
    height: 320,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: Spacing.md,
  },
  floatingTop: {
    position: 'absolute',
    top: Spacing.lg,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sheet: {
    marginTop: -24,
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderColor: Colors.hairline,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  title: {
    marginTop: Spacing.md,
  },
  price: {
    fontSize: 24,
    lineHeight: 32,
    marginTop: Spacing.sm,
  },
  divider: {
    marginVertical: Spacing.xl,
  },
  sectionLabel: {
    marginBottom: Spacing.sm,
  },
  description: {
    lineHeight: 22,
    marginBottom: Spacing.xxl,
  },
  specs: {
    borderWidth: 1,
    borderColor: Colors.hairline,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    gap: Spacing.lg,
  },
  specRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  specValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  addButton: {
    flex: 1,
  },
});

export default ProductDetailScreen;
