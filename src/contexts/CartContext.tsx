import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { isComingSoonId } from '@/lib/comingSoon';


export interface CartItem {
  id: string;
  name: string;
  price: string;
  duration: string;
  category: 'fitness' | 'elite' | 'football' | 'team' | 'service' | 'nutrition';
  packType?: string;
  quantity: number;
  priceId?: string; // Stripe price ID
  mode?: 'payment' | 'subscription';
  monthsCount?: number; // for subscriptions: total cycles before auto-cancel
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
}

const CART_STORAGE_KEY = 'valorform_cart';

// Keep in sync with the checkout limits in supabase/functions/create-payment.
const MAX_ONE_TIME_QTY = 10;
const MAX_SUBSCRIPTION_QTY = 1;
export const maxQtyFor = (item: Pick<CartItem, 'mode'>) =>
  item.mode === 'subscription' ? MAX_SUBSCRIPTION_QTY : MAX_ONE_TIME_QTY;
const clampQty = (item: CartItem, qty: number) =>
  Math.min(Math.max(1, Math.floor(Number(qty)) || 1), maxQtyFor(item));

const loadCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    const parsed: CartItem[] = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.map(i => ({ ...i, quantity: clampQty(i, i.quantity) })) : [];
  } catch {
    return [];
  }
};

const saveCart = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const addItem = (item: CartItem) => {
    // Centralized guard: refuse to add Coming Soon items from anywhere.
    if (isComingSoonId(item.id)) {
      if (typeof window !== "undefined") {
        // Lightweight dynamic import to avoid pulling sonner into SSR/tests
        import("sonner").then(({ toast }) =>
          toast.error("This service isn't available yet — it's marked Coming Soon."),
        ).catch(() => {});
      }
      return;
    }
    setItems(prev => {
      const existingIndex = prev.findIndex(i => i.id === item.id);
      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: clampQty(updated[existingIndex], updated[existingIndex].quantity + item.quantity)
        };
        return updated;
      }
      return [...prev, { ...item, quantity: clampQty(item, item.quantity) }];
    });
  };


  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Stays within what checkout accepts: 1 to the limit for that kind of item.
  const updateQuantity = (id: string, quantity: number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, quantity: clampQty(item, quantity) } : item));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
