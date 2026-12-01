export type UserRole = 'customer' | 'sales' | 'admin';

export interface AuthUser {
  id: number;
  username: string;
  email?: string;
  role: UserRole;
  is_staff?: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string | number;
  quantity: number;
  category?: string;
  image?: string | null;
  created_at?: string;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: number;
  user: number;
  product: number;
  product_name?: string;
  quantity: number;
  total_price: string | number;
  status: OrderStatus;
  created_at: string;
  paid_at?: string | null;
}

export interface CartItem extends Product {
  cartQty: number;
}

export interface SecurityLog {
  id: number;
  user?: number | null;
  event_type: string;
  description: string;
  ip_address?: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  sender?: number | null;
  sender_name: string;
  sender_role: UserRole;
  receiver?: number | null;
  message: string;
  topic: 'general' | 'bargain' | 'delivery';
  product?: number | null;
  product_name?: string;
  order?: number | null;
  offer_price?: number | string | null;
  offer_status?: 'none' | 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export type TabScreen = 'home' | 'chat' | 'cart' | 'orders' | 'admin';
