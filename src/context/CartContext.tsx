"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useGetSiteSettingsQuery } from "@/redux/service/ecommerceApi";

export type CartItem = {
  id: string; // productId
  slug?: string;
  name: string;
  size: string;
  price: number;
  image: string;
  quantity: number;
  maxStock?: number;
  freeDelivery?: boolean;
};

type CartContextType = {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItem, openSidebar?: boolean) => void;
  updateQuantity: (id: string, size: string, quantity: number) => void;
  removeFromCart: (id: string, size: string) => void;
  clearCart: () => void;
  subtotal: number;
  shippingCost: number;
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  hasFreeDelivery: boolean;
  shippingMethod: "inside" | "outside";
  setShippingMethod: (method: "inside" | "outside") => void;
  total: number;
  totalCount: number;
};

const CART_STORAGE_KEY = "tahzee_cart_items";

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"inside" | "outside">("inside");

  const { data: settingsRes } = useGetSiteSettingsQuery();
  const insideDhakaCharge = settingsRes?.data?.insideDhakaCharge ?? 70;
  const outsideDhakaCharge = settingsRes?.data?.outsideDhakaCharge ?? 130;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore parse errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (newItem: CartItem, openSidebar = true) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.id === newItem.id && i.size === newItem.size,
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const max = newItem.maxStock ?? updated[existingIndex].maxStock ?? 99;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(max, updated[existingIndex].quantity + newItem.quantity),
        };
        return updated;
      }
      return [...prev, newItem];
    });
    if (openSidebar) setIsCartOpen(true);
  };

  const updateQuantity = (id: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id, size);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id && item.size === size) {
          const max = item.maxStock ?? 99;
          return { ...item, quantity: Math.min(max, quantity) };
        }
        return item;
      }),
    );
  };

  const removeFromCart = (id: string, size: string) => {
    setItems((prev) => prev.filter((i) => !(i.id === id && i.size === size)));
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const hasFreeDelivery = items.some((item) => item.freeDelivery === true);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const shippingCost =
    items.length === 0
      ? 0
      : hasFreeDelivery
      ? 0
      : shippingMethod === "inside"
      ? insideDhakaCharge
      : outsideDhakaCharge;

  const total = subtotal + shippingCost;
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        shippingCost,
        insideDhakaCharge,
        outsideDhakaCharge,
        hasFreeDelivery,
        shippingMethod,
        setShippingMethod,
        total,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
