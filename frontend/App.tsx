import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  StyleSheet,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from './src/theme/colors';
import { Product, TabScreen } from './src/types';
import { CartProvider, useCart } from './src/context/CartContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { OrderProvider } from './src/context/OrderContext';
import Header from './src/components/Header';
import TabButton from './src/components/TabButton';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import AdminScreen from './src/screens/AdminScreen';
import ChatScreen from './src/screens/ChatScreen';
import AuthScreen from './src/screens/AuthScreen';
import SplashScreen from './src/screens/SplashScreen';
import { AppText, IconButton } from './src/components/ui';
import { Spacing } from './src/theme/spacing';

function MainApp() {
  const { user, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState<TabScreen>(() =>
    user?.role === 'admin' ? 'admin' : user?.role === 'sales' ? 'chat' : 'home'
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [chromeHeight, setChromeHeight] = useState(0);
  const { totalItems } = useCart();
  const insets = useSafeAreaInsets();

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <AuthScreen />
      </SafeAreaView>
    );
  }

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleBackFromDetail = () => {
    setSelectedProduct(null);
  };

  const renderContent = () => {
    if (selectedProduct) {
      return (
        <ProductDetailScreen
          product={selectedProduct}
          onBack={handleBackFromDetail}
          onNavigateCart={() => {
            setSelectedProduct(null);
            setCurrentTab('cart');
          }}
        />
      );
    }

    switch (currentTab) {
      case 'home':
        return (
          <HomeScreen
            onSelectProduct={handleSelectProduct}
            onNavigateCart={() => setCurrentTab('cart')}
          />
        );
      case 'chat':
        return <ChatScreen keyboardOffset={insets.top + chromeHeight} />;
      case 'cart':
        return (
          <CartScreen
            onContinueShopping={() => setCurrentTab('home')}
            onOrderSuccess={() => setCurrentTab('orders')}
          />
        );
      case 'orders':
        return <OrdersScreen />;
      case 'admin':
        if (user.role === 'admin') {
          return <AdminScreen />;
        }
        return (
          <HomeScreen
            onSelectProduct={handleSelectProduct}
            onNavigateCart={() => setCurrentTab('cart')}
          />
        );
      default:
        return (
          <HomeScreen
            onSelectProduct={handleSelectProduct}
            onNavigateCart={() => setCurrentTab('cart')}
          />
        );
    }
  };

  const getHeaderTitle = () => {
    if (selectedProduct) return 'Product details';
    switch (currentTab) {
      case 'home':
        return 'Catalog';
      case 'chat':
        return user.role === 'sales' ? 'Accounts' : 'Support';
      case 'cart':
        return 'Cart';
      case 'orders':
        return 'Shipments';
      case 'admin':
        return 'Operations';
    }
  };

  const getHeaderSubtitle = () => {
    if (selectedProduct) return undefined;
    switch (currentTab) {
      case 'home':
        return 'Warehouse hardware and supplies';
      case 'chat':
        return user.role === 'sales'
          ? 'Quotes, pricing, and dispatch updates'
          : 'Pricing requests and shipment updates';
      case 'cart':
        return totalItems === 1 ? '1 line item' : `${totalItems} line items`;
      case 'orders':
        return 'Fulfillment and tracking';
      case 'admin':
        return 'Inventory, users, and audit';
    }
  };

  const getHeaderEyebrow = () => {
    if (selectedProduct) return 'Catalog';
    switch (currentTab) {
      case 'home':
        return 'ShopVerse Logistics';
      case 'chat':
        return 'Client desk';
      case 'cart':
        return 'Checkout';
      case 'orders':
        return 'Dispatch';
      case 'admin':
        return 'Control room';
    }
  };

  const getRoleBadge = () => {
    if (user.role === 'admin') return { label: 'Administrator', color: Colors.champagne };
    if (user.role === 'sales') return { label: 'Sales representative', color: Colors.steel };
    return { label: 'Customer', color: Colors.textSecondary };
  };

  const roleInfo = getRoleBadge();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View
        style={styles.chrome}
        onLayout={(event) => setChromeHeight(event.nativeEvent.layout.height)}
      >
        <View style={styles.userBar}>
          <View style={styles.userInfo}>
            <View style={styles.brandMark}>
              <AppText variant="micro" color={Colors.champagne} style={styles.brandMarkText}>
                SV
              </AppText>
            </View>
            <View style={styles.userText}>
              <AppText variant="bodySm" style={styles.usernameText} numberOfLines={1}>
                {user.username}
              </AppText>
              <AppText variant="micro" color={roleInfo.color} style={styles.roleText}>
                {roleInfo.label}
              </AppText>
            </View>
          </View>

          <IconButton
            name="log-out"
            onPress={logout}
            variant="ghost"
            accessibilityLabel="Sign out"
            size={18}
          />
        </View>

        {!selectedProduct && currentTab !== 'chat' && (
          <Header
            title={getHeaderTitle() || ''}
            subtitle={getHeaderSubtitle()}
            eyebrow={getHeaderEyebrow()}
            onCartPress={
              user.role === 'customer' && currentTab !== 'cart'
                ? () => setCurrentTab('cart')
                : undefined
            }
          />
        )}
      </View>

      <View style={styles.body}>{renderContent()}</View>

      <View style={styles.tabBar}>
        {user.role === 'customer' && (
          <>
            <TabButton
              icon="grid"
              label="Catalog"
              active={currentTab === 'home' && !selectedProduct}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('home');
              }}
            />
            <TabButton
              icon="message-circle"
              label="Support"
              active={currentTab === 'chat'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('chat');
              }}
            />
            <TabButton
              icon="shopping-bag"
              label="Cart"
              active={currentTab === 'cart'}
              badge={totalItems}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('cart');
              }}
            />
            <TabButton
              icon="truck"
              label="Shipments"
              active={currentTab === 'orders'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('orders');
              }}
            />
          </>
        )}

        {user.role === 'sales' && (
          <>
            <TabButton
              icon="users"
              label="Accounts"
              active={currentTab === 'chat'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('chat');
              }}
            />
            <TabButton
              icon="truck"
              label="Shipments"
              active={currentTab === 'orders'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('orders');
              }}
            />
            <TabButton
              icon="grid"
              label="Catalog"
              active={currentTab === 'home' && !selectedProduct}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('home');
              }}
            />
          </>
        )}

        {user.role === 'admin' && (
          <>
            <TabButton
              icon="sliders"
              label="Ops"
              active={currentTab === 'admin'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('admin');
              }}
            />
            <TabButton
              icon="grid"
              label="Catalog"
              active={currentTab === 'home' && !selectedProduct}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('home');
              }}
            />
            <TabButton
              icon="message-circle"
              label="Support"
              active={currentTab === 'chat'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('chat');
              }}
            />
            <TabButton
              icon="truck"
              label="Shipments"
              active={currentTab === 'orders'}
              onPress={() => {
                setSelectedProduct(null);
                setCurrentTab('orders');
              }}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function AppShell() {
  const { user } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <MainApp key={user?.role ?? 'guest'} />
        {showSplash ? <SplashScreen onFinish={() => setShowSplash(false)} /> : null}
      </View>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <OrderProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </OrderProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.ink,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0,
  },
  chrome: {},
  userBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.champagneDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: {
    fontWeight: '700',
    letterSpacing: 1,
  },
  userText: {
    flex: 1,
  },
  usernameText: {
    fontWeight: '600',
  },
  roleText: {
    marginTop: 1,
  },
  body: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
    paddingTop: 4,
    paddingBottom: Platform.OS === 'ios' ? 16 : 8,
  },
});
