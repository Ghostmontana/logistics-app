import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Colors from '../theme/colors';
import Radius from '../theme/radius';
import { Spacing } from '../theme/spacing';
import { ChatMessage, Order, Product, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import {
  getChatMessages,
  sendChatMessage,
  getProducts,
  getOrders,
} from '../api/client';
import {
  AppText,
  Button,
  Chip,
  EmptyState,
  IconButton,
  Sheet,
  StatusPill,
  Surface,
  TextField,
} from '../components/ui';

interface ChatThread {
  id: string;
  name: string;
  role: UserRole;
  initials: string;
  tagline: string;
  messages: ChatMessage[];
  unread: number;
}

const HISTORY_BATCH = 6;
const HISTORY_MAX = 24;

const INITIAL_ALEX_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    sender_name: 'Alex (Senior Sales Agent)',
    sender_role: 'sales',
    message:
      'Welcome to ShopVerse Commercial Logistics. I am your assigned sales agent. Feel free to ask any delivery questions or propose volume discounts.',
    topic: 'general',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 2,
    sender_name: 'john_customer',
    sender_role: 'customer',
    message:
      'Hi Alex. We are purchasing multiple barcode scanners for our fulfillment warehouse. Can we get a discount?',
    topic: 'bargain',
    product_name: 'Logistics Smart Scanner Pro',
    offer_price: '215.00',
    offer_status: 'accepted',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: 3,
    sender_name: 'Alex (Senior Sales Agent)',
    sender_role: 'sales',
    message:
      'Deal approved. I have authorized your special price of $215.00 for the Logistics Smart Scanner Pro.',
    topic: 'bargain',
    offer_price: '215.00',
    offer_status: 'accepted',
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 4,
    sender_name: 'Dispatcher Dave (Logistics)',
    sender_role: 'sales',
    message:
      'Delivery update: Dispatch #101 is currently aboard Courier Van 8 with driver Marcus. Estimated delivery time is 2:30 PM.',
    topic: 'delivery',
    created_at: new Date(Date.now() - 900000).toISOString(),
  },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

interface HistoryEntry {
  from: 'me' | 'them';
  message: string;
  topic: ChatMessage['topic'];
  offer_price?: string;
  offer_status?: ChatMessage['offer_status'];
  product_name?: string;
}

const HISTORY_SCRIPTS: Record<string, HistoryEntry[]> = {
  alex: [
    { from: 'me', message: 'Do you offer bulk pricing on 20+ scanner units?', topic: 'bargain' },
    {
      from: 'them',
      message: 'For 20+ units we can do 12% off list. Shall I draft a quote?',
      topic: 'bargain',
    },
    { from: 'me', message: 'Yes please. Include the extended warranty option.', topic: 'bargain' },
    {
      from: 'them',
      message: 'Quote drafted: 20x Logistics Smart Scanner Pro with 3-year coverage.',
      topic: 'bargain',
      product_name: 'Logistics Smart Scanner Pro',
      offer_price: '215.00',
      offer_status: 'pending',
    },
  ],
  dave: [
    {
      from: 'them',
      message: 'Dispatch #98 was signed for at your loading dock. POD uploaded.',
      topic: 'delivery',
    },
    {
      from: 'them',
      message: 'Dispatch #99 left the regional hub. ETA tomorrow before noon.',
      topic: 'delivery',
    },
    {
      from: 'them',
      message: 'Dispatch #100 is being loaded onto Courier Van 4 this morning.',
      topic: 'delivery',
    },
  ],
  billing: [
    {
      from: 'them',
      message: 'Invoice INV-2087 for dispatch #98 has been issued. Due in 14 days.',
      topic: 'general',
    },
    {
      from: 'them',
      message: 'Payment for INV-2076 received. Thank you!',
      topic: 'general',
    },
    {
      from: 'them',
      message: 'Your credit limit was reviewed and increased to $25,000.',
      topic: 'general',
    },
  ],
  'john-customer': [
    { from: 'them', message: 'The pallet wrapper arrived damaged. Corner is dented.', topic: 'delivery' },
    { from: 'me', message: 'Sorry about that. I am arranging a replacement shell.', topic: 'delivery' },
    { from: 'them', message: 'Can we also revisit pricing for the next bulk order?', topic: 'bargain' },
    {
      from: 'me',
      message: 'Happy to. Sending you our refreshed volume tiers today.',
      topic: 'bargain',
      offer_price: '225.00',
      offer_status: 'pending',
      product_name: 'Reinforced Gummed Tape Dispenser',
    },
  ],
  'maria-ops': [
    { from: 'them', message: 'Do the industrial label printers support ZPL II?', topic: 'general' },
    { from: 'me', message: 'Yes, full ZPL II and ESC/POS emulation.', topic: 'general' },
    { from: 'them', message: 'We need 6 units. Any bundle discount?', topic: 'bargain' },
    {
      from: 'me',
      message: 'I can offer 8% on a 6-unit bundle of the Thermal Label Pro.',
      topic: 'bargain',
      product_name: 'Thermal Label Pro',
      offer_price: '412.00',
      offer_status: 'pending',
    },
  ],
  'harbor-freight': [
    { from: 'them', message: 'Our dispatch #201 is delayed at the port. Any update?', topic: 'delivery' },
    { from: 'me', message: 'Customs cleared this morning. Van 12 picks it up at 4 PM.', topic: 'delivery' },
    { from: 'them', message: 'Great. We will need a second shipment next week.', topic: 'general' },
  ],
};

const buildHistory = (thread: ChatThread, offset: number): ChatMessage[] => {
  const script = HISTORY_SCRIPTS[thread.id] ?? [];
  const start = offset * HISTORY_BATCH;
  if (start >= script.length || start >= HISTORY_MAX) return [];
  const slice = script.slice(start, start + HISTORY_BATCH).reverse();
  return slice.map((entry, idx) => ({
    id: -(offset * HISTORY_BATCH + idx) - 1,
    sender_name: thread.name,
    sender_role: entry.from === 'them' ? thread.role : undefined,
    message: entry.message,
    topic: entry.topic,
    offer_price: entry.offer_price,
    offer_status: entry.offer_status,
    product_name: entry.product_name,
    created_at: daysAgo(3 + offset * 4 + idx),
  })) as ChatMessage[];
};

const seedThreads = (role: UserRole | undefined, username?: string): ChatThread[] => {
  if (role === 'sales') {
    return [
      {
        id: 'john-customer',
        name: 'john_customer',
        role: 'customer',
        initials: 'JC',
        tagline: 'Fulfillment warehouse · Repeat buyer',
        messages: [
          {
            id: 1,
            sender_name: 'john_customer',
            sender_role: 'customer',
            message: 'Hi! Checking if my scanner order can ship today?',
            topic: 'delivery',
            created_at: hoursAgo(5),
          },
          {
            id: 2,
            sender_name: username || 'You',
            sender_role: 'sales',
            message: 'It is packed and queued for the 3 PM courier run.',
            topic: 'delivery',
            created_at: hoursAgo(4),
          },
        ],
        unread: 0,
      },
      {
        id: 'maria-ops',
        name: 'maria_ops',
        role: 'customer',
        initials: 'MO',
        tagline: 'Harbor Ops · New account',
        messages: [
          {
            id: 1,
            sender_name: 'maria_ops',
            sender_role: 'customer',
            message: 'Hello, interested in the Thermal Label Pro printers.',
            topic: 'bargain',
            created_at: hoursAgo(26),
          },
        ],
        unread: 1,
      },
      {
        id: 'harbor-freight',
        name: 'Harbor Freight Co.',
        role: 'customer',
        initials: 'HF',
        tagline: 'Enterprise account · 12 open shipments',
        messages: [
          {
            id: 1,
            sender_name: 'Harbor Freight Co.',
            sender_role: 'customer',
            message: 'Monthly volume order attached. Please confirm stock.',
            topic: 'general',
            created_at: daysAgo(2),
          },
        ],
        unread: 0,
      },
    ];
  }
  return [
    {
      id: 'alex',
      name: 'Alex · Senior Sales Agent',
      role: 'sales',
      initials: 'AL',
      tagline: 'Pricing · Volume deals',
      messages: INITIAL_ALEX_MESSAGES.filter((m) => m.id !== 4),
      unread: 0,
    },
    {
      id: 'dave',
      name: 'Dispatcher Dave · Logistics',
      role: 'sales',
      initials: 'DD',
      tagline: 'Live dispatch · ETA updates',
      messages: [
        {
          id: 4,
          sender_name: 'Dispatcher Dave (Logistics)',
          sender_role: 'sales',
          message:
            'Delivery update: Dispatch #101 is currently aboard Courier Van 8 with driver Marcus. Estimated delivery time is 2:30 PM.',
          topic: 'delivery',
          created_at: hoursAgo(1),
        },
      ],
      unread: 1,
    },
    {
      id: 'billing',
      name: 'ShopVerse Billing',
      role: 'sales',
      initials: 'SB',
      tagline: 'Invoices · Payments',
      messages: [
        {
          id: 5,
          sender_name: 'ShopVerse Billing',
          sender_role: 'sales',
          message: 'Invoice INV-2091 for dispatch #101 was issued and is due in 14 days.',
          topic: 'general',
          created_at: hoursAgo(20),
        },
      ],
      unread: 0,
    },
  ];
};

const formatListTime = (iso: string) => {
  const date = new Date(iso);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays < 6) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

interface ChatScreenProps {
  keyboardOffset?: number;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ keyboardOffset }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { localOrders } = useOrders();
  const [view, setView] = useState<'list' | 'thread'>('list');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  const [activeTopic, setActiveTopic] = useState<'all' | 'bargain' | 'delivery'>('all');
  const [historyLoaded, setHistoryLoaded] = useState<Record<string, number>>({});

  const [showBargainModal, setShowBargainModal] = useState<boolean>(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [proposedPrice, setProposedPrice] = useState<string>('');

  const [showDeliveryModal, setShowDeliveryModal] = useState<boolean>(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const activeThreadIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeThreadIdRef.current = activeThreadId;
  }, [activeThreadId]);

  const [threads, setThreads] = useState<ChatThread[]>(() => {
    const base = seedThreads(user?.role, user?.username);
    const dave = base.find((t) => t.id === 'dave');
    if (dave && localOrders.length > 0) {
      dave.messages = [
        ...localOrders.map((order) => ({
          id: order.id,
          sender_name: 'Dispatcher Dave (Logistics)',
          sender_role: 'sales' as const,
          message: `Dispatch #${order.id} (${order.product_name ?? 'order'}) payment confirmed. Queued for the next courier run — I will share the ETA window shortly.`,
          topic: 'delivery' as const,
          order: order.id,
          created_at: order.created_at,
        })),
        ...dave.messages,
      ];
    }
    return base;
  });

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  const patchThread = useCallback((threadId: string, updater: (thread: ChatThread) => ChatThread) => {
    setThreads((prev) => prev.map((t) => (t.id === threadId ? updater(t) : t)));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [msgRes, prodRes, orderRes] = await Promise.all([
          getChatMessages(),
          getProducts(),
          getOrders(),
        ]);
        if (!active) return;
        if (msgRes.data && msgRes.data.length > 0) {
          patchThread('alex', (t) => ({ ...t, messages: msgRes.data }));
        }
        if (prodRes.data?.length > 0) {
          setProducts(prodRes.data);
          setSelectedProduct(prodRes.data[0]);
        }
        if (orderRes.data?.length > 0) {
          setOrders(orderRes.data);
          setSelectedOrder(orderRes.data[0]);
          const firstOrder = orderRes.data[0];
          patchThread('dave', (t) => ({
            ...t,
            messages: [
              {
                id: 90,
                sender_name: 'Dispatcher Dave (Logistics)',
                sender_role: 'sales',
                message: `Live update: your dispatch #${firstOrder.id} (${firstOrder.product_name ?? 'order'}) is ${firstOrder.status}. Driver will share an ETA window shortly.`,
                topic: 'delivery',
                order: firstOrder.id,
                created_at: hoursAgo(1),
              },
              ...t.messages,
            ],
          }));
        }
      } catch {
        // Fallback data remains available.
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [patchThread]);

  const fetchMessages = async () => {
    try {
      const response = await getChatMessages();
      if (response.data && response.data.length > 0) {
        patchThread('alex', (t) => ({ ...t, messages: response.data }));
      }
    } catch {
      // Keep the demo history when the backend is offline.
    }
  };

  const openThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setActiveTopic('all');
    setView('thread');
    patchThread(threadId, (t) => ({ ...t, unread: 0 }));
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 60);
  };

  const loadEarlier = () => {
    if (!activeThreadId) return;
    const threadId = activeThreadId;
    const thread = threads.find((t) => t.id === threadId);
    if (!thread) return;
    const offset = historyLoaded[threadId] ?? 0;
    const older = buildHistory(thread, offset);
    if (older.length === 0) return;
    setHistoryLoaded((prev) => ({ ...prev, [threadId]: offset + 1 }));
    patchThread(threadId, (t) => ({ ...t, messages: [...older, ...t.messages] }));
  };

  const hasMoreHistory = activeThreadId ? (historyLoaded[activeThreadId] ?? 0) * HISTORY_BATCH < HISTORY_MAX : false;

  const appendMessage = (threadId: string, message: ChatMessage) => {
    patchThread(threadId, (t) => ({
      ...t,
      messages: [...t.messages, message],
      unread: activeThreadIdRef.current === threadId ? t.unread : t.unread + 1,
    }));
  };

  const handleSendMessage = async (topic: 'general' | 'bargain' | 'delivery' = 'general') => {
    if (!inputText.trim() || !activeThread) return;
    const threadId = activeThread.id;

    const newMsg: Partial<ChatMessage> = {
      sender: user?.id,
      sender_name: user?.username || 'Customer',
      sender_role: user?.role || 'customer',
      message: inputText.trim(),
      topic,
    };
    setInputText('');

    appendMessage(threadId, {
      ...(newMsg as ChatMessage),
      id: Date.now(),
      created_at: new Date().toISOString(),
    });

    try {
      await sendChatMessage(newMsg);
      setTimeout(fetchMessages, 1200);
    } catch {
      setTimeout(() => {
        const replyMsg: ChatMessage = {
          id: Date.now() + 1,
          sender_name: activeThread.name,
          sender_role: activeThread.role,
          message:
            topic === 'delivery'
              ? 'Acknowledged. Checking the live dispatch board now and will confirm shortly.'
              : 'Thanks for the message — I am reviewing it and will get back to you in a moment.',
          topic,
          created_at: new Date().toISOString(),
        };
        appendMessage(threadId, replyMsg);
      }, 1500);
    }
  };

  const handleSendBargain = async () => {
    if (!selectedProduct || !proposedPrice.trim()) {
      Alert.alert('Missing details', 'Select equipment and enter your proposed price.');
      return;
    }
    if (!activeThread) return;
    const threadId = activeThread.id;

    const bargainMsg: Partial<ChatMessage> = {
      sender: user?.id,
      sender_name: user?.username || 'Customer',
      sender_role: user?.role || 'customer',
      message: `Bargain request for ${selectedProduct.name}. Proposed price: $${parseFloat(proposedPrice).toFixed(2)}.`,
      topic: 'bargain',
      product: selectedProduct.id,
      product_name: selectedProduct.name,
      offer_price: parseFloat(proposedPrice).toFixed(2),
      offer_status: 'pending',
    };
    setProposedPrice('');
    setShowBargainModal(false);

    appendMessage(threadId, {
      ...(bargainMsg as ChatMessage),
      id: Date.now(),
      created_at: new Date().toISOString(),
    });

    try {
      await sendChatMessage(bargainMsg);
      setTimeout(fetchMessages, 1200);
    } catch {
      setTimeout(() => {
        const replyMsg: ChatMessage = {
          id: Date.now() + 1,
          sender_name: activeThread.name,
          sender_role: activeThread.role,
          message: `Reviewing your offer of $${parseFloat(proposedPrice || '0').toFixed(2)} for ${selectedProduct.name}. I will confirm within a few minutes.`,
          topic: 'bargain',
          offer_price: parseFloat(proposedPrice || '0').toFixed(2),
          offer_status: 'pending',
          product_name: selectedProduct.name,
          created_at: new Date().toISOString(),
        };
        appendMessage(threadId, replyMsg);
      }, 1500);
    }
  };

  const handleSendDeliveryInquiry = async () => {
    if (!selectedOrder || !activeThread) return;
    const threadId = activeThread.id;
    const orderTitle = `#${selectedOrder.id} · ${selectedOrder.product_name ?? 'Order'}`;

    const deliveryMsg: Partial<ChatMessage> = {
      sender: user?.id,
      sender_name: user?.username || 'Customer',
      sender_role: user?.role || 'customer',
      message: `Delivery inquiry: where is dispatch ${orderTitle} right now?`,
      topic: 'delivery',
      order: selectedOrder.id,
    };
    setShowDeliveryModal(false);

    appendMessage(threadId, {
      ...(deliveryMsg as ChatMessage),
      id: Date.now(),
      created_at: new Date().toISOString(),
    });

    try {
      await sendChatMessage(deliveryMsg);
      setTimeout(fetchMessages, 1200);
    } catch {
      setTimeout(() => {
        const replyMsg: ChatMessage = {
          id: Date.now() + 1,
          sender_name: 'Dispatcher Dave (Logistics)',
          sender_role: 'sales',
          message: `Live dispatch status for ${orderTitle}: handed over to the regional freight carrier. The driver is en route with an estimated delivery within 2 hours.`,
          topic: 'delivery',
          created_at: new Date().toISOString(),
        };
        appendMessage(threadId, replyMsg);
      }, 1500);
    }
  };

  const handleClaimDiscount = (item: ChatMessage) => {
    if (!item.offer_price) return;
    const discountProduct: Product = {
      id: item.product || 999,
      name: `${item.product_name || 'Bargained Item'} (Negotiated Rate)`,
      description: 'Custom negotiated volume rate approved by sales representative.',
      price: item.offer_price,
      quantity: 10,
    };
    addToCart(discountProduct, 1);
    Alert.alert(
      'Added at negotiated price',
      `Item added to cart for $${parseFloat(String(item.offer_price)).toFixed(2)}.`
    );
  };

  const filteredMessages = useMemo(() => {
    if (!activeThread) return [];
    if (activeTopic === 'all') return activeThread.messages;
    return activeThread.messages.filter((message) => message.topic === activeTopic);
  }, [activeThread, activeTopic]);

  const filteredThreads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const sorted = [...threads].sort((a, b) => {
      const aTime = a.messages.length > 0 ? new Date(a.messages[a.messages.length - 1].created_at).getTime() : 0;
      const bTime = b.messages.length > 0 ? new Date(b.messages[b.messages.length - 1].created_at).getTime() : 0;
      return bTime - aTime;
    });
    if (!query) return sorted;
    return sorted.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.messages.some((m) => m.message.toLowerCase().includes(query))
    );
  }, [threads, searchQuery]);

  const renderThreadItem = ({ item }: { item: ChatThread }) => {
    const last = item.messages[item.messages.length - 1];
    return (
      <Pressable
        onPress={() => openThread(item.id)}
        style={({ pressed }) => [styles.threadRow, pressed && { opacity: 0.75 }]}
        accessibilityRole="button"
        accessibilityLabel={`Open conversation with ${item.name}`}
      >
        <View style={styles.threadAvatar}>
          <AppText variant="bodySm" color={Colors.champagne} style={styles.threadAvatarText}>
            {item.initials}
          </AppText>
          {item.unread > 0 ? <View style={styles.unreadDot} /> : null}
        </View>
        <View style={styles.threadBody}>
          <View style={styles.threadTopRow}>
            <AppText variant="bodySm" style={styles.threadName} numberOfLines={1}>
              {item.name}
            </AppText>
            {last ? (
              <AppText variant="micro" color={Colors.textMuted}>
                {formatListTime(last.created_at)}
              </AppText>
            ) : null}
          </View>
          <View style={styles.threadBottomRow}>
            <AppText variant="bodySm" color={Colors.textMuted} numberOfLines={1} style={styles.threadPreview}>
              {last ? `${last.sender_role === user?.role ? 'You: ' : ''}${last.message}` : 'No messages yet'}
            </AppText>
            {item.unread > 0 ? (
              <View style={styles.unreadBadge}>
                <AppText variant="micro" color={Colors.onPrimary}>
                  {item.unread}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
    );
  };

  const renderMessageItem = ({ item }: { item: ChatMessage }) => {
    const isMe =
      item.sender_role === user?.role || (user && item.sender_name === user.username) || item.sender_role === undefined;
    const isSales = item.sender_role === 'sales';
    const accepted = item.offer_status === 'accepted';

    return (
      <View style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
        <View
          style={[
            styles.bubble,
            isMe ? styles.bubbleMe : isSales ? styles.bubbleSales : styles.bubbleCustomer,
          ]}
        >
          <View style={styles.bubbleHeader}>
            <AppText variant="micro" color={Colors.textSecondary} style={styles.senderLabel}>
              {isMe ? (user?.username ?? 'You') : item.sender_name}
            </AppText>
            {item.topic !== 'general' ? (
              <AppText
                variant="micro"
                color={item.topic === 'bargain' ? Colors.champagne : Colors.steel}
              >
                {item.topic}
              </AppText>
            ) : null}
          </View>

          <AppText variant="body" style={styles.messageText}>
            {item.message}
          </AppText>

          {item.offer_status && item.offer_status !== 'none' ? (
            <View style={styles.offerCard}>
              <View style={styles.offerRow}>
                <AppText variant="micro" color={Colors.textMuted}>
                  Negotiated price
                </AppText>
                <AppText variant="price" color={Colors.champagne} style={styles.offerAmount}>
                  ${parseFloat(String(item.offer_price || 0)).toFixed(2)}
                </AppText>
              </View>
              <View style={styles.statusRow}>
                <StatusPill
                  label={accepted ? 'Approved' : 'Counter / declined'}
                  tone={accepted ? 'success' : 'danger'}
                />
                {accepted && user?.role === 'customer' ? (
                  <Pressable
                    onPress={() => handleClaimDiscount(item)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.claimBtn, pressed && { opacity: 0.8 }]}
                  >
                    <AppText variant="micro" color={Colors.champagne} style={styles.claimText}>
                      Add at deal price
                    </AppText>
                    <Feather name="arrow-right" size={12} color={Colors.champagne} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          ) : null}

          <AppText variant="micro" color={Colors.textMuted} style={styles.timestamp}>
            {new Date(item.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </AppText>
        </View>
      </View>
    );
  };

  if (view === 'list') {
    return (
      <View style={styles.container}>
        <View style={styles.searchWrap}>
          <Feather name="search" size={16} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations"
            placeholderTextColor={Colors.textMuted}
            selectionColor={Colors.champagne}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8} accessibilityLabel="Clear search">
              <Feather name="x" size={16} color={Colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={filteredThreads}
          keyExtractor={(item) => item.id}
          renderItem={renderThreadItem}
          style={styles.list}
          contentContainerStyle={styles.threadListContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <EmptyState
              icon="inbox"
              title="No conversations found"
              description="Try a different search term. Your conversations with sales, dispatch, and billing appear here."
            />
          }
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? keyboardOffset ?? 0 : 0}
    >
      <View style={styles.partnerBanner}>
        <IconButton
          name="arrow-left"
          size={18}
          variant="ghost"
          onPress={() => setView('list')}
          accessibilityLabel="Back to conversations"
          style={styles.backBtn}
        />
        <View style={styles.partnerAvatar}>
          <AppText variant="bodySm" color={Colors.champagne} style={styles.avatarText}>
            {activeThread?.initials ?? 'SV'}
          </AppText>
        </View>
        <View style={styles.partnerInfo}>
          <AppText variant="bodySm" style={styles.partnerName} numberOfLines={1}>
            {activeThread?.name ?? 'Conversation'}
          </AppText>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <AppText variant="micro" color={Colors.textMuted} numberOfLines={1}>
              {activeThread?.tagline ?? ''}
            </AppText>
          </View>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
        style={styles.filterScroll}
      >
        <Chip
          label="All messages"
          icon="layers"
          active={activeTopic === 'all'}
          onPress={() => setActiveTopic('all')}
        />
        <Chip
          label="Bargains"
          icon="tag"
          active={activeTopic === 'bargain'}
          onPress={() => setActiveTopic('bargain')}
        />
        <Chip
          label="Delivery"
          icon="truck"
          active={activeTopic === 'delivery'}
          onPress={() => setActiveTopic('delivery')}
        />
      </ScrollView>

      <FlatList
        ref={flatListRef}
        data={filteredMessages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMessageItem}
        style={styles.list}
        contentContainerStyle={styles.messageList}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        ListHeaderComponent={
          hasMoreHistory && filteredMessages.length > 0 ? (
            <Pressable
              onPress={loadEarlier}
              style={({ pressed }) => [styles.loadEarlier, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel="Load earlier messages"
            >
              <Feather name="clock" size={13} color={Colors.champagne} />
              <AppText variant="micro" color={Colors.champagne} style={styles.loadEarlierText}>
                Load earlier messages
              </AppText>
            </Pressable>
          ) : filteredMessages.length > 0 ? (
            <View style={styles.historyEnd}>
              <View style={styles.historyRule} />
              <AppText variant="micro" color={Colors.textMuted}>
                Beginning of conversation
              </AppText>
              <View style={styles.historyRule} />
            </View>
          ) : undefined
        }
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <View style={styles.inputBar}>
        {user?.role === 'customer' ? (
          <IconButton
            name="tag"
            size={18}
            variant="ghost"
            onPress={() => setShowBargainModal(true)}
            accessibilityLabel="Propose a bargain"
            style={styles.inlineAction}
          />
        ) : null}
        {user?.role === 'customer' ? (
          <IconButton
            name="truck"
            size={18}
            variant="ghost"
            onPress={() => setShowDeliveryModal(true)}
            accessibilityLabel="Check delivery status"
            style={styles.inlineAction}
          />
        ) : null}
        <TextInput
          style={styles.input}
          placeholder={
            user?.role === 'sales'
              ? 'Reply as sales representative...'
              : 'Type a message or ask your sales rep...'
          }
          placeholderTextColor={Colors.textMuted}
          selectionColor={Colors.champagne}
          value={inputText}
          onChangeText={setInputText}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={() => handleSendMessage('general')}
        />
        <IconButton
          name="send"
          onPress={() => handleSendMessage('general')}
          variant="solid"
          disabled={!inputText.trim()}
          accessibilityLabel="Send message"
        />
      </View>

      <Sheet
        visible={showBargainModal}
        onClose={() => setShowBargainModal(false)}
        title="Propose a bargain"
      >
        <AppText variant="bodySm" color={Colors.textSecondary} style={styles.sheetSubtitle}>
          Select equipment and propose your discounted purchase rate.
        </AppText>

        <AppText variant="label" color={Colors.textSecondary} style={styles.sheetLabel}>
          Select equipment
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.itemPicker}>
          {products.map((product) => {
            const selected = selectedProduct?.id === product.id;
            return (
              <Pressable
                key={product.id}
                onPress={() => setSelectedProduct(product)}
                style={[styles.pickerItem, selected && styles.pickerItemActive]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <AppText
                  variant="bodySm"
                  color={selected ? Colors.champagne : Colors.text}
                  numberOfLines={1}
                  style={styles.pickerName}
                >
                  {product.name}
                </AppText>
                <AppText variant="micro" color={Colors.textMuted}>
                  ${parseFloat(String(product.price)).toFixed(2)}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <TextField
          label="Proposed price ($)"
          placeholder="e.g. 210.00"
          keyboardType="decimal-pad"
          value={proposedPrice}
          onChangeText={setProposedPrice}
          hint={
            selectedProduct
              ? `Listed at $${parseFloat(String(selectedProduct.price)).toFixed(2)}`
              : undefined
          }
          containerStyle={styles.sheetField}
        />

        <View style={styles.modalButtons}>
          <Button
            label="Cancel"
            variant="secondary"
            onPress={() => setShowBargainModal(false)}
            style={styles.modalButton}
          />
          <Button
            label="Submit to sales"
            onPress={handleSendBargain}
            style={styles.modalButton}
          />
        </View>
      </Sheet>

      <Sheet
        visible={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        title="Check delivery progress"
      >
        <AppText variant="bodySm" color={Colors.textSecondary} style={styles.sheetSubtitle}>
          Inquire with dispatch regarding the real-time courier position.
        </AppText>

        <AppText variant="label" color={Colors.textSecondary} style={styles.sheetLabel}>
          Select dispatch order
        </AppText>
        {orders.length > 0 ? (
          <ScrollView style={styles.orderList}>
            {orders.map((order) => {
              const selected = selectedOrder?.id === order.id;
              return (
                <Pressable
                  key={order.id}
                  onPress={() => setSelectedOrder(order)}
                  style={[styles.orderRow, selected && styles.orderRowActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <AppText variant="bodySm" style={styles.orderTitle}>
                    Order #{order.id}
                  </AppText>
                  <AppText variant="micro" color={Colors.textMuted}>
                    {order.status}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          <Surface variant="flat" padding={12} style={styles.noOrders}>
            <AppText variant="bodySm" color={Colors.textSecondary}>
              Recent order #101 dispatched to courier van 8.
            </AppText>
          </Surface>
        )}

        <View style={styles.modalButtons}>
          <Button
            label="Cancel"
            variant="secondary"
            onPress={() => setShowDeliveryModal(false)}
            style={styles.modalButton}
          />
          <Button
            label="Inquire with dispatch"
            onPress={handleSendDeliveryInquiry}
            style={styles.modalButton}
          />
        </View>
      </Sheet>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    height: 40,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    padding: 0,
  },
  list: {
    flex: 1,
  },
  threadListContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.sm,
  },
  threadAvatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.champagneDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadAvatarText: {
    letterSpacing: 1,
    fontWeight: '700',
  },
  unreadDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.champagne,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  threadBody: {
    flex: 1,
  },
  threadTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  threadName: {
    fontWeight: '600',
    flexShrink: 1,
  },
  threadBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  threadPreview: {
    flexShrink: 1,
  },
  unreadBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: Radius.pill,
    paddingHorizontal: 5,
    backgroundColor: Colors.champagne,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.hairline,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderWidth: 0,
  },
  partnerAvatar: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.champagneDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    letterSpacing: 1,
    fontWeight: '700',
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontWeight: '600',
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterBar: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  messageList: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  loadEarlier: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.hairlineStrong,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  loadEarlierText: {
    fontWeight: '600',
  },
  historyEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  historyRule: {
    width: 24,
    height: 1,
    backgroundColor: Colors.hairlineStrong,
  },
  messageRow: {
    marginBottom: Spacing.sm,
    flexDirection: 'row',
  },
  messageRowMe: {
    justifyContent: 'flex-end',
  },
  messageRowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
  },
  bubbleMe: {
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.champagneDim,
    borderBottomRightRadius: 4,
  },
  bubbleSales: {
    backgroundColor: '#0E1A27',
    borderColor: Colors.steel,
    borderBottomLeftRadius: 4,
  },
  bubbleCustomer: {
    backgroundColor: Colors.surface,
    borderColor: Colors.hairline,
    borderBottomLeftRadius: 4,
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: 4,
  },
  senderLabel: {
    flexShrink: 1,
  },
  messageText: {
    lineHeight: 20,
  },
  offerCard: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairlineStrong,
    backgroundColor: 'rgba(7, 11, 22, 0.45)',
  },
  offerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  offerAmount: {
    fontSize: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  claimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  claimText: {
    fontWeight: '700',
  },
  timestamp: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-end',
  },
  inlineAction: {
    width: 38,
    height: 38,
    borderWidth: 0,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.hairline,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.hairline,
    color: Colors.text,
    fontSize: 14,
  },
  sheetSubtitle: {
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  sheetLabel: {
    marginBottom: Spacing.sm,
  },
  sheetField: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  itemPicker: {
    marginBottom: Spacing.xs,
  },
  pickerItem: {
    minWidth: 150,
    maxWidth: 190,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
    marginRight: Spacing.sm,
  },
  pickerItemActive: {
    borderColor: Colors.champagne,
    backgroundColor: Colors.champagneTint,
  },
  pickerName: {
    marginBottom: 2,
    fontWeight: '600',
  },
  orderList: {
    maxHeight: 180,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.background,
    marginBottom: Spacing.sm,
  },
  orderRowActive: {
    borderColor: Colors.champagne,
  },
  orderTitle: {
    fontWeight: '600',
  },
  noOrders: {
    marginBottom: Spacing.md,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  modalButton: {
    flex: 1,
  },
});

export default ChatScreen;
