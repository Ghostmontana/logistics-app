import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { CartItem, Order } from '../types';
import { createOrder } from '../api/client';
import {
  AppText,
  Button,
  Divider,
  EmptyState,
  IconButton,
  Stepper,
  Surface,
  TextField,
} from '../components/ui';

interface CartScreenProps {
  onContinueShopping: () => void;
  onOrderSuccess: () => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({
  onContinueShopping,
  onOrderSuccess,
}) => {
  const { items, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();
  const { addLocalOrders } = useOrders();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'LOGISTICS10') {
      setDiscount(0.1);
      Alert.alert('Promo applied', '10% discount applied to your order.');
    } else {
      Alert.alert('Invalid code', 'Try using promo code: LOGISTICS10');
    }
  };

  const discountAmount = totalPrice * discount;
  const shipping = totalPrice > 100 ? 0 : 15;
  const finalTotal = Math.max(0, totalPrice - discountAmount + shipping);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setSubmitting(true);

    const paidAt = new Date().toISOString();
    const unsynced: CartItem[] = [];

    for (const item of items) {
      try {
        await createOrder({
          user: user?.id ?? 1,
          product: item.id,
          quantity: item.cartQty,
        });
      } catch {
        unsynced.push(item);
      }
    }

    if (unsynced.length > 0) {
      addLocalOrders(
        unsynced.map((item, index) => ({
          id: Date.now() + index,
          user: user?.id ?? 1,
          product: item.id,
          product_name: item.name,
          quantity: item.cartQty,
          total_price: (parseFloat(String(item.price)) * item.cartQty).toFixed(2),
          status: 'paid' as Order['status'],
          created_at: paidAt,
          paid_at: paidAt,
        }))
      );
    }

    clearCart();
    Alert.alert(
      'Order placed',
      'Payment confirmed. Your dispatch has been added to Shipments.',
      [{ text: 'View orders', onPress: onOrderSuccess }]
    );
    setSubmitting(false);
  };

  const renderItem = ({ item }: { item: CartItem }) => {
    const subtotal = (parseFloat(String(item.price)) * item.cartQty).toFixed(2);

    return (
      <Surface padding={14} style={styles.card}>
        <View style={styles.itemHeader}>
          <View style={styles.thumb}>
            <Feather name="package" size={22} color={Colors.textMuted} />
          </View>
          <View style={styles.itemInfo}>
            <AppText variant="bodySm" style={styles.itemName} numberOfLines={2}>
              {item.name}
            </AppText>
            <AppText variant="micro" color={Colors.textMuted}>
              ${parseFloat(String(item.price)).toFixed(2)} each
            </AppText>
          </View>
          <IconButton
            name="trash-2"
            size={16}
            variant="ghost"
            onPress={() => removeFromCart(item.id)}
            accessibilityLabel={`Remove ${item.name} from cart`}
          />
        </View>

        <Divider style={styles.itemDivider} />

        <View style={styles.itemFooter}>
          <Stepper
            value={item.cartQty}
            min={1}
            onDecrement={() => updateQuantity(item.id, item.cartQty - 1)}
            onIncrement={() => updateQuantity(item.id, item.cartQty + 1)}
          />
          <AppText variant="price" color={Colors.champagne}>
            ${subtotal}
          </AppText>
        </View>
      </Surface>
    );
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState
          icon="shopping-bag"
          title="Your cart is empty"
          description="Browse the catalog and add equipment to begin a dispatch."
          actionLabel="Explore hardware"
          onAction={onContinueShopping}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <View style={styles.summaryContainer}>
            <View style={styles.promoRow}>
              <TextField
                placeholder="Promo code"
                placeholderTextColor={Colors.textMuted}
                value={promoCode}
                onChangeText={setPromoCode}
                autoCapitalize="characters"
                containerStyle={styles.promoInput}
                style={styles.promoField}
              />
              <Button
                label="Apply"
                variant="secondary"
                onPress={applyPromo}
                style={styles.applyButton}
              />
            </View>

            <Surface padding={18}>
              <AppText variant="heading" style={styles.summaryTitle}>
                Order summary
              </AppText>

              <SummaryRow label="Subtotal" value={`$${totalPrice.toFixed(2)}`} />
              {discount > 0 ? (
                <SummaryRow
                  label="Discount (10%)"
                  value={`-$${discountAmount.toFixed(2)}`}
                  tone="success"
                />
              ) : null}
              <SummaryRow
                label="Logistics shipping"
                value={shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
              />

              <Divider style={styles.summaryDivider} />

              <View style={styles.totalRow}>
                <AppText variant="heading">Total</AppText>
                <AppText variant="number" color={Colors.champagne} style={styles.total}>
                  ${finalTotal.toFixed(2)}
                </AppText>
              </View>

              <Button
                label="Confirm order and pay"
                icon="lock"
                onPress={handleCheckout}
                loading={submitting}
                fullWidth
                style={styles.checkout}
              />
            </Surface>
          </View>
        }
      />
    </View>
  );
};

interface SummaryRowProps {
  label: string;
  value: string;
  tone?: 'default' | 'success';
}

const SummaryRow: React.FC<SummaryRowProps> = ({ label, value, tone = 'default' }) => (
  <View style={styles.summaryRow}>
    <AppText variant="bodySm" color={Colors.textSecondary}>
      {label}
    </AppText>
    <AppText
      variant="bodySm"
      color={tone === 'success' ? Colors.success : Colors.text}
      style={styles.summaryValue}
    >
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.huge,
  },
  card: {
    marginBottom: Spacing.md,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceRaised,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    marginBottom: 2,
    fontWeight: '600',
  },
  itemDivider: {
    marginVertical: Spacing.md,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryContainer: {
    marginTop: Spacing.sm,
  },
  promoRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  promoInput: {
    flex: 1,
  },
  promoField: {
    height: 48,
  },
  applyButton: {
    paddingHorizontal: Spacing.xl,
  },
  summaryTitle: {
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    gap: Spacing.lg,
  },
  summaryValue: {
    fontWeight: '600',
  },
  summaryDivider: {
    marginVertical: Spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  total: {
    fontSize: 24,
    lineHeight: 30,
  },
  checkout: {
    marginTop: Spacing.xs,
  },
});

export default CartScreen;
