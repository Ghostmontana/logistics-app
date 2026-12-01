import React, { useState, useEffect, useMemo } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { Order, OrderStatus } from '../types';
import { getOrders } from '../api/client';
import { useOrders } from '../context/OrderContext';
import {
  AppText,
  Divider,
  EmptyState,
  ProgressSteps,
  SegmentedControl,
  Skeleton,
  StatusPill,
  Surface,
} from '../components/ui';

const SAMPLE_ORDERS: Order[] = [
  {
    id: 101,
    user: 1,
    product: 1,
    product_name: 'Logistics Smart Scanner Pro',
    quantity: 2,
    total_price: '499.98',
    status: 'shipped',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 102,
    user: 1,
    product: 2,
    product_name: 'Industrial Thermal Label Printer',
    quantity: 1,
    total_price: '189.50',
    status: 'paid',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    paid_at: new Date(Date.now() - 3600000 * 47).toISOString(),
  },
  {
    id: 103,
    user: 1,
    product: 4,
    product_name: 'GPS Fleet Tracker Beacon',
    quantity: 4,
    total_price: '319.96',
    status: 'delivered',
    created_at: new Date(Date.now() - 3600000 * 96).toISOString(),
  },
];

const STEPS = ['Processed', 'In transit', 'Delivered'];

const getStatusTone = (status: OrderStatus): 'warning' | 'steel' | 'champagne' | 'success' | 'danger' => {
  switch (status) {
    case 'paid':
      return 'steel';
    case 'shipped':
      return 'champagne';
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'danger';
    default:
      return 'warning';
  }
};

const getProgressIndex = (status: OrderStatus) => {
  if (status === 'delivered') return 2;
  if (status === 'shipped') return 1;
  return 0;
};

export const OrdersScreen: React.FC = () => {
  const { localOrders } = useOrders();
  const [serverOrders, setServerOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'shipped' | 'delivered'>('all');

  const orders = useMemo<Order[]>(() => {
    const merged = [...localOrders, ...serverOrders];
    const seen = new Set<string>();
    return merged
      .filter((order) => {
        const key = `${order.product}-${order.quantity}-${(order.created_at ?? '').slice(0, 16)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [localOrders, serverOrders]);

  const fetchOrders = async () => {
    try {
      const response = await getOrders();
      setServerOrders(
        response.data && response.data.length > 0 ? response.data : SAMPLE_ORDERS
      );
    } catch {
      setServerOrders(SAMPLE_ORDERS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await getOrders();
        if (!active) return;
        setServerOrders(
          response.data && response.data.length > 0 ? response.data : SAMPLE_ORDERS
        );
      } catch {
        if (active) setServerOrders(SAMPLE_ORDERS);
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  const renderOrder = ({ item }: { item: Order }) => {
    const dateFormatted = new Date(item.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <Surface padding={16} style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <AppText variant="bodySm" style={styles.orderNumber}>
              Order #{item.id}
            </AppText>
            <AppText variant="micro" color={Colors.textMuted} style={styles.orderDate}>
              {dateFormatted}
            </AppText>
          </View>
          <StatusPill label={item.status} tone={getStatusTone(item.status)} />
        </View>

        <Divider style={styles.divider} />

        <View style={styles.itemRow}>
          <View style={styles.thumb}>
            <Feather name="package" size={18} color={Colors.textMuted} />
          </View>
          <View style={styles.itemInfo}>
            <AppText variant="bodySm" style={styles.itemName} numberOfLines={2}>
              {item.product_name || `Logistics SKU #${item.product}`}
            </AppText>
            <AppText variant="micro" color={Colors.textMuted}>
              Qty {item.quantity} units
            </AppText>
          </View>
          <AppText variant="price" color={Colors.champagne} style={styles.price}>
            ${parseFloat(String(item.total_price)).toFixed(2)}
          </AppText>
        </View>

        {item.status === 'cancelled' ? (
          <View style={styles.cancelledNote}>
            <Feather name="x-circle" size={14} color={Colors.danger} />
            <AppText variant="bodySm" color={Colors.danger}>
              This dispatch was cancelled.
            </AppText>
          </View>
        ) : (
          <View style={styles.progress}>
            <ProgressSteps steps={STEPS} activeIndex={getProgressIndex(item.status)} />
            <View style={styles.trackingRow}>
              <Feather name="truck" size={13} color={Colors.textMuted} />
              <AppText variant="bodySm" color={Colors.textSecondary} style={styles.trackingText}>
                {item.status === 'delivered'
                  ? 'Delivered to the designated bay.'
                  : item.status === 'shipped'
                  ? 'In transit via regional courier.'
                  : 'Processing at the logistics center.'}
              </AppText>
            </View>
          </View>
        )}
      </Surface>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterWrap}>
        <SegmentedControl
          options={[
            { key: 'all', label: 'All' },
            { key: 'pending', label: 'Pending' },
            { key: 'shipped', label: 'Shipped' },
            { key: 'delivered', label: 'Delivered' },
          ]}
          value={filter}
          onChange={(key) => setFilter(key as typeof filter)}
        />
      </View>

      {loading ? (
        <View style={styles.skeletonList}>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} height={172} radius={Radius.lg} style={styles.skeletonCard} />
          ))}
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.champagne}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="truck"
              title="No shipments found"
              description="No order dispatches match this filter."
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filterWrap: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.huge,
  },
  skeletonList: {
    padding: Spacing.lg,
  },
  skeletonCard: {
    marginBottom: Spacing.md,
  },
  card: {
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  orderNumber: {
    fontWeight: '600',
  },
  orderDate: {
    marginTop: 2,
  },
  divider: {
    marginVertical: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: Radius.sm,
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
  price: {
    fontSize: 15,
  },
  progress: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  trackingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  trackingText: {
    flex: 1,
  },
  cancelledNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
});

export default OrdersScreen;
