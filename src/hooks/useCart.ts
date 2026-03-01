import { useState, useEffect, useCallback } from 'react';
import type { Cart, CartItem } from '@/types';

const STORAGE_KEY = 'vaska_cart';

const defaultCart: Cart = {
  items: [],
  couponCode: null,
  discount: 0,
  discountType: null,
};

export function useCart() {
  const [cart, setCart] = useState<Cart>(defaultCart);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setCart(JSON.parse(stored));
      } catch {
        setCart(defaultCart);
      }
    }
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (initialized) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }
  }, [cart, initialized]);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
    setCart(prev => {
      const existingIndex = prev.items.findIndex(
        i => i.productId === item.productId && i.sizeId === item.sizeId
      );

      if (existingIndex >= 0) {
        const newItems = [...prev.items];
        newItems[existingIndex].quantity += 1;
        return { ...prev, items: newItems };
      }

      return {
        ...prev,
        items: [...prev.items, { ...item, quantity: 1 }],
      };
    });
  }, []);

  const removeItem = useCallback((productId: string, sizeId: string) => {
    setCart(prev => ({
      ...prev,
      items: prev.items.filter(
        i => !(i.productId === productId && i.sizeId === sizeId)
      ),
    }));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, sizeId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productId, sizeId);
        return;
      }

      setCart(prev => ({
        ...prev,
        items: prev.items.map(i =>
          i.productId === productId && i.sizeId === sizeId
            ? { ...i, quantity }
            : i
        ),
      }));
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setCart(defaultCart);
  }, []);

  const applyCoupon = useCallback((code: string, discount: number, discountType: 'percentage' | 'fixed') => {
    setCart(prev => ({ ...prev, couponCode: code, discount, discountType }));
  }, []);

  const removeCoupon = useCallback(() => {
    setCart(prev => ({ ...prev, couponCode: null, discount: 0, discountType: null }));
  }, []);

  const getItemCount = useCallback(() => {
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart.items]);

  const getSubtotal = useCallback(() => {
    return cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }, [cart.items]);

  const getTotal = useCallback(
    (deliveryFee: number = 0) => {
      const subtotal = getSubtotal();
      let discountAmount = 0;
      
      if (cart.discountType === 'percentage') {
        discountAmount = subtotal * (cart.discount / 100);
      } else if (cart.discountType === 'fixed') {
        discountAmount = Math.min(cart.discount, subtotal); // No discount more than subtotal
      }
      
      return subtotal - discountAmount + deliveryFee;
    },
    [cart.discount, cart.discountType, getSubtotal]
  );

  return {
    cart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
    getItemCount,
    getSubtotal,
    getTotal,
  };
}
