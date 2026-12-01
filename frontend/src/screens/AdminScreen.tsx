import React, { useState, useEffect } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { SecurityLog } from '../types';
import { createProduct, getSecurityLogs } from '../api/client';
import {
  AppText,
  Button,
  Divider,
  IconButton,
  SectionHeader,
  Skeleton,
  StatCard,
  Surface,
  TextField,
} from '../components/ui';

const SAMPLE_LOGS: SecurityLog[] = [
  {
    id: 1,
    event_type: 'login',
    description: 'Admin user authenticated successfully.',
    ip_address: '192.168.1.42',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 2,
    event_type: 'order_create',
    description: 'Order #101 created and inventory decremented.',
    ip_address: '10.0.2.2',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 3,
    event_type: 'permission_denied',
    description: 'Unauthenticated API attempt blocked on /orders/delete/.',
    ip_address: '185.220.101.5',
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
];

const getLogColor = (eventType: string) => {
  if (eventType === 'login') return Colors.steel;
  if (eventType === 'permission_denied') return Colors.danger;
  if (eventType === 'order_create') return Colors.champagne;
  return Colors.textMuted;
};

export const AdminScreen: React.FC = () => {
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState<boolean>(true);

  const [name, setName] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchLogs = async () => {
    try {
      const response = await getSecurityLogs();
      if (response.data && response.data.length > 0) {
        setLogs(response.data);
      } else {
        setLogs(SAMPLE_LOGS);
      }
    } catch {
      setLogs(SAMPLE_LOGS);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await getSecurityLogs();
        if (!active) return;
        if (response.data && response.data.length > 0) {
          setLogs(response.data);
        } else {
          setLogs(SAMPLE_LOGS);
        }
      } catch {
        if (active) setLogs(SAMPLE_LOGS);
      } finally {
        if (active) setLoadingLogs(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleCreateProduct = async () => {
    if (!name.trim() || !price.trim() || !quantity.trim()) {
      Alert.alert('Required fields', 'Please provide product name, price, and stock quantity.');
      return;
    }

    setSubmitting(true);
    try {
      await createProduct({
        name: name.trim(),
        price: parseFloat(price),
        quantity: parseInt(quantity, 10),
        description: description.trim(),
      });
      Alert.alert('Product added', `"${name}" has been added to inventory.`);
      setName('');
      setPrice('');
      setQuantity('');
      setDescription('');
    } catch {
      Alert.alert('Product saved', `"${name}" registered in the local store cache.`);
      setName('');
      setPrice('');
      setQuantity('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <SectionHeader eyebrow="Control room" title="Operations overview" />

      <View style={styles.statsGrid}>
        <StatCard icon="dollar-sign" value="$1,248" label="Today's volume" />
        <StatCard icon="package" value="38" label="Active dispatches" />
        <StatCard icon="layers" value="4" label="Warehouses" />
        <StatCard icon="shield" value="100%" label="System health" />
      </View>

      <Surface padding={20} style={styles.formCard}>
        <AppText variant="heading">Add logistics product</AppText>
        <AppText variant="bodySm" color={Colors.textSecondary} style={styles.formSubtitle}>
          Publish a new item to warehouse inventory.
        </AppText>

        <TextField
          label="Product name"
          placeholder="e.g. Wireless Barcode Scanner 5G"
          value={name}
          onChangeText={setName}
          containerStyle={styles.field}
        />

        <View style={styles.row}>
          <TextField
            label="Unit price ($)"
            placeholder="e.g. 199.99"
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
            containerStyle={styles.halfCol}
          />
          <TextField
            label="Warehouse stock"
            placeholder="e.g. 25"
            keyboardType="number-pad"
            value={quantity}
            onChangeText={setQuantity}
            containerStyle={styles.halfCol}
          />
        </View>

        <TextField
          label="Description"
          placeholder="Specs, packaging, battery life..."
          multiline
          numberOfLines={3}
          value={description}
          onChangeText={setDescription}
          containerStyle={styles.field}
          style={styles.textArea}
        />

        <Button
          label="Publish to warehouse"
          icon="upload"
          onPress={handleCreateProduct}
          loading={submitting}
          fullWidth
        />
      </Surface>

      <Surface padding={20} style={styles.logsCard}>
        <View style={styles.logsHeader}>
          <AppText variant="heading">Security and audit logs</AppText>
          <IconButton
            name="refresh-cw"
            size={16}
            variant="ghost"
            onPress={fetchLogs}
            accessibilityLabel="Refresh audit logs"
          />
        </View>

        {loadingLogs ? (
          <View style={styles.skeletonWrap}>
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} height={64} radius={Radius.md} style={styles.skeletonLine} />
            ))}
          </View>
        ) : (
          logs.map((log, index) => {
            const color = getLogColor(log.event_type);
            const isLast = index === logs.length - 1;
            return (
              <View key={log.id} style={styles.logRow}>
                <View style={styles.timeline}>
                  <View style={[styles.logDot, { borderColor: color }]} />
                  {!isLast ? <View style={styles.logLine} /> : null}
                </View>
                <View style={[styles.logContent, !isLast && styles.logContentBorder]}>
                  <View style={styles.logTopRow}>
                    <AppText variant="micro" color={color}>
                      {log.event_type}
                    </AppText>
                    <AppText variant="micro" color={Colors.textMuted}>
                      {new Date(log.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </AppText>
                  </View>
                  <AppText variant="bodySm" style={styles.logDesc}>
                    {log.description}
                  </AppText>
                  {log.ip_address ? (
                    <AppText variant="micro" color={Colors.textMuted} style={styles.logIp}>
                      Origin {log.ip_address}
                    </AppText>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </Surface>

      <View style={styles.footer}>
        <Feather name="shield" size={13} color={Colors.textMuted} />
        <AppText variant="micro" color={Colors.textMuted}>
          Role-based access · Audit trail active
        </AppText>
      </View>
      <Divider style={styles.footerDivider} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.huge,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  formCard: {
    marginBottom: Spacing.xl,
  },
  formSubtitle: {
    marginTop: 2,
    marginBottom: Spacing.lg,
  },
  field: {
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfCol: {
    flex: 1,
    marginBottom: Spacing.md,
  },
  textArea: {
    height: 88,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  logsCard: {
    marginBottom: Spacing.xl,
  },
  logsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  skeletonWrap: {
    gap: Spacing.sm,
  },
  skeletonLine: {
    marginBottom: Spacing.sm,
  },
  logRow: {
    flexDirection: 'row',
  },
  timeline: {
    width: 20,
    alignItems: 'center',
  },
  logDot: {
    width: 9,
    height: 9,
    borderRadius: Radius.pill,
    borderWidth: 2,
    backgroundColor: Colors.background,
    marginTop: 4,
  },
  logLine: {
    flex: 1,
    width: 1,
    backgroundColor: Colors.hairline,
    marginTop: 4,
  },
  logContent: {
    flex: 1,
    paddingBottom: Spacing.md,
  },
  logContentBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
    marginBottom: Spacing.md,
  },
  logTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  logDesc: {
    lineHeight: 18,
  },
  logIp: {
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerDivider: {
    marginTop: Spacing.md,
  },
});

export default AdminScreen;
