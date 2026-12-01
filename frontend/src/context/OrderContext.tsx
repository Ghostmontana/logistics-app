import React, { createContext, useContext, useMemo, useState } from 'react';
import { Order } from '../types';

interface OrderContextType {
  localOrders: Order[];
  addLocalOrders: (orders: Order[]) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [localOrders, setLocalOrders] = useState<Order[]>([]);

  const value = useMemo<OrderContextType>(
    () => ({
      localOrders,
      addLocalOrders: (orders) => {
        setLocalOrders((prev) => {
          const existing = new Set(prev.map((o) => o.id));
          const fresh = orders.filter((o) => !existing.has(o.id));
          return [...fresh, ...prev];
        });
      },
    }),
    [localOrders]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};

export const useOrders = (): OrderContextType => {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return ctx;
};
