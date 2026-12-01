import React, { useState, useEffect } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { Product } from '../types';
import { getProducts } from '../api/client';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import {
  AppText,
  Chip,
  EmptyState,
  SectionHeader,
  Skeleton,
} from '../components/ui';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Logistics Smart Scanner Pro',
    description: 'High-speed wireless barcode & QR scanner with laser precision and cloud sync.',
    price: '249.99',
    quantity: 18,
    category: 'Scanners',
    image: null,
  },
  {
    id: 2,
    name: 'Ring Scanner Wearable 2D',
    description: 'Ultra-lightweight hands-free finger ring barcode reader with Bluetooth 5.2.',
    price: '179.00',
    quantity: 14,
    category: 'Scanners',
    image: null,
  },
  {
    id: 3,
    name: 'Industrial Thermal Label Printer',
    description: 'Direct thermal shipping label printer with 203 DPI, USB and Bluetooth support.',
    price: '189.50',
    quantity: 12,
    category: 'Printers',
    image: null,
  },
  {
    id: 4,
    name: 'Mobile Bluetooth Receipt Printer',
    description: 'Portable belt-clip wireless docket and barcode printer with rugged casing.',
    price: '145.00',
    quantity: 9,
    category: 'Printers',
    image: null,
  },
  {
    id: 5,
    name: 'GPS Fleet Tracker Beacon 4G',
    description:
      'Real-time 4G LTE GPS vehicle tracker with geofencing, route replay and anti-theft sensors.',
    price: '79.99',
    quantity: 35,
    category: 'Tracking',
    image: null,
  },
  {
    id: 6,
    name: 'RFID Asset Tracking Tags (50pk)',
    description: 'Long-range UHF Gen2 RFID tags designed for metal shelves, containers and pallets.',
    price: '89.00',
    quantity: 40,
    category: 'Tracking',
    image: null,
  },
  {
    id: 7,
    name: 'Heavy Duty Digital Warehouse Scale',
    description: 'Platform parcel scale with backlit LCD display and up to 300kg capacity.',
    price: '129.00',
    quantity: 7,
    category: 'Packaging',
    image: null,
  },
  {
    id: 8,
    name: 'Automatic Air Pillow Cushion Machine',
    description: 'Continuous high-speed void-fill air bubble wrapping machine for dispatch boxes.',
    price: '349.00',
    quantity: 5,
    category: 'Packaging',
    image: null,
  },
  {
    id: 9,
    name: 'Reinforced Gummed Tape Dispenser',
    description: 'Heavy-duty water-activated carton sealing tape machine for tamper-evident packing.',
    price: '115.00',
    quantity: 16,
    category: 'Packaging',
    image: null,
  },
];

const CATEGORIES = ['All', 'Scanners', 'Printers', 'Tracking', 'Packaging'];
const FALLBACK_IMAGE_HEIGHT = 172;

interface HomeScreenProps {
  onSelectProduct: (product: Product) => void;
  onNavigateCart: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectProduct }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { addToCart, totalItems } = useCart();
  const { width } = useWindowDimensions();

  const cardWidth = (width - Spacing.xl * 2 - Spacing.md) / 2;

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      if (response.data && response.data.length > 0) {
        setProducts(response.data);
      } else {
        setProducts(FALLBACK_PRODUCTS);
      }
    } catch {
      setProducts(FALLBACK_PRODUCTS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await getProducts();
        if (!active) return;
        if (response.data && response.data.length > 0) {
          setProducts(response.data);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
      } catch {
        if (active) setProducts(FALLBACK_PRODUCTS);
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
    fetchProducts();
  };

  const filteredProducts = products.filter((p) => {
    let matchesCategory = true;
    if (selectedCategory !== 'All') {
      if (p.category) {
        matchesCategory = p.category.toLowerCase() === selectedCategory.toLowerCase();
      } else {
        const text = `${p.name} ${p.description || ''}`.toLowerCase();
        if (selectedCategory === 'Scanners') {
          matchesCategory = text.includes('scanner');
        } else if (selectedCategory === 'Printers') {
          matchesCategory = text.includes('printer');
        } else if (selectedCategory === 'Tracking') {
          matchesCategory =
            text.includes('track') ||
            text.includes('gps') ||
            text.includes('rfid') ||
            text.includes('beacon');
        } else if (selectedCategory === 'Packaging') {
          matchesCategory =
            text.includes('scale') ||
            text.includes('pack') ||
            text.includes('tape') ||
            text.includes('cushion') ||
            text.includes('pallet') ||
            text.includes('pillow');
        } else {
          matchesCategory = text.includes(selectedCategory.toLowerCase());
        }
      }
    }

    const matchesSearch =
      searchQuery.trim() === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const header = (
    <View>
      <View style={styles.searchBar}>
        <Feather name="search" size={18} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search equipment, scanners, supplies"
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 ? (
          <Feather
            name="x"
            size={18}
            color={Colors.textMuted}
            onPress={() => setSearchQuery('')}
          />
        ) : null}
      </View>

      <LinearGradient
        colors={['#101a2a', '#0a0f1f', '#0a0f1f']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.bannerContent}>
          <AppText variant="micro" color={Colors.champagne}>
            Featured
          </AppText>
          <AppText variant="title" style={styles.bannerTitle}>
            Equipment for the modern warehouse
          </AppText>
          <AppText variant="bodySm" color={Colors.textSecondary} style={styles.bannerSubtitle}>
            Scanners, printers, tracking, and packaging — curated for precision operations.
          </AppText>
          <View style={styles.bannerMeta}>
            <Feather name="shield" size={13} color={Colors.textMuted} />
            <AppText variant="micro" color={Colors.textMuted}>
              Same-day dispatch before 4 PM
            </AppText>
          </View>
        </View>
        <View style={styles.bannerMark}>
          <Feather name="package" size={30} color={Colors.champagneDim} />
        </View>
      </LinearGradient>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={styles.categoriesWrap}
      >
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            active={selectedCategory === cat}
            onPress={() => setSelectedCategory(cat)}
          />
        ))}
      </ScrollView>

      <SectionHeader
        eyebrow="Warehouse hardware"
        title="Equipment"
        action={
          <AppText variant="micro" color={Colors.textMuted}>
            {filteredProducts.length} items
          </AppText>
        }
      />
    </View>
  );

  const renderSkeletons = () => (
    <View style={styles.skeletonGrid}>
      {[0, 1, 2, 3].map((key) => (
        <View key={key} style={{ width: cardWidth }}>
          <Skeleton height={FALLBACK_IMAGE_HEIGHT + 40} radius={Radius.lg} />
          <Skeleton height={14} width="70%" style={styles.skeletonLine} />
          <Skeleton height={12} width="45%" style={styles.skeletonLine} />
        </View>
      ))}
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={loading ? [] : filteredProducts}
      keyExtractor={(item) => item.id.toString()}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          style={{ width: cardWidth }}
          onPress={() => onSelectProduct(item)}
          onAddToCart={() => addToCart(item)}
        />
      )}
      ListEmptyComponent={
        loading ? (
          renderSkeletons()
        ) : (
          <EmptyState
            icon="search"
            title="No matching equipment"
            description="Try a different search term or category."
            actionLabel="Reset filters"
            onAction={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
          />
        )
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.champagne}
        />
      }
      ListFooterComponent={
        !loading && filteredProducts.length > 0 ? (
          <AppText variant="micro" color={Colors.textMuted} align="center" style={styles.footer}>
            {totalItems > 0
              ? `${totalItems} ${totalItems === 1 ? 'item' : 'items'} in cart`
              : 'Prices in USD · Fulfilled from regional warehouses'}
          </AppText>
        ) : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.huge,
  },
  column: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    height: 52,
    borderWidth: 1,
    borderColor: Colors.hairline,
    gap: Spacing.md,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
  },
  banner: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.hairlineStrong,
    padding: Spacing.xl,
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  bannerContent: {
    flex: 1,
    paddingRight: Spacing.lg,
  },
  bannerTitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  bannerSubtitle: {
    lineHeight: 19,
  },
  bannerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.lg,
  },
  bannerMark: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesWrap: {
    marginTop: Spacing.lg,
    marginHorizontal: -Spacing.xl,
  },
  categories: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
  },
  skeletonLine: {
    marginTop: Spacing.sm,
  },
  footer: {
    marginTop: Spacing.xl,
  },
});

export default HomeScreen;
