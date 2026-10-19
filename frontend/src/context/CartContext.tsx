import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { CartItem } from '../types';
export type { CartItem };
import {
  calculateCartTotals,
  clampQuantity,
  generateCartItemId,
} from '../utils/cartCalculations';

interface CartContextType {
  items: CartItem[];
  totalCount: number;
  subtotalBdt: number;
  fictionalDiscountBdt: number;
  deliveryFeeBdt: number;
  finalTotalBdt: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  setQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'khabar_asbe_na_cart_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => ({
          ...item,
          quantity: clampQuantity(item.quantity),
        }));
      }
      return [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Sync cart items to localStorage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore localStorage write error if private browsing or storage full
    }
  }, [items]);

  // Compute live totals
  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const addItem = (newItem: Omit<CartItem, 'id'>) => {
    const id = generateCartItemId(newItem.foodId, newItem.selectedOptions || []);
    const qtyToAdd = clampQuantity(newItem.quantity || 1);

    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) =>
          i.id === id
            ? { ...i, quantity: clampQuantity(i.quantity + qtyToAdd) }
            : i
        );
      }
      return [...prev, { ...newItem, id, quantity: qtyToAdd }];
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.id === id) {
            const nextQty = i.quantity + delta;
            return nextQty > 0 ? { ...i, quantity: clampQuantity(nextQty) } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const setQuantity = (id: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.id === id) {
            return qty > 0 ? { ...i, quantity: clampQuantity(qty) } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount: totals.totalCount,
        subtotalBdt: totals.subtotalBdt,
        fictionalDiscountBdt: totals.fictionalDiscountBdt,
        deliveryFeeBdt: totals.deliveryFeeBdt,
        finalTotalBdt: totals.finalTotalBdt,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        removeItem,
        updateQuantity,
        setQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
