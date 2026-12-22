"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  useGetMyWishlistQuery,
  useToggleWishlistApiMutation,
} from "@/redux/service/ecommerceApi";

export interface WishlistProduct {
  id: string;
  slug?: string;
  title?: string;
  name?: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  primaryImage1?: string;
  image?: string;
}

type WishlistContextType = {
  wishlist: WishlistProduct[];
  addToWishlist: (product: WishlistProduct) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: WishlistProduct) => void;
  isInWishlist: (productId: string) => boolean;
  wishlistCount: number;
};

const WISHLIST_STORAGE_KEY = "tahzee_wishlist_items";

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const token = useSelector((state: RootState) => state.auth?.accessToken);
  const isLoggedIn = Boolean(token);

  const [localWishlist, setLocalWishlist] = useState<WishlistProduct[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const { data: apiWishlistRes } = useGetMyWishlistQuery(undefined, {
    skip: !isLoggedIn,
  });
  const [toggleWishlistApi] = useToggleWishlistApiMutation();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) setLocalWishlist(JSON.parse(saved));
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || isLoggedIn) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(localWishlist));
    } catch {
      // ignore
    }
  }, [localWishlist, hydrated, isLoggedIn]);

  const apiWishlist: WishlistProduct[] =
    isLoggedIn && Array.isArray(apiWishlistRes?.data)
      ? apiWishlistRes.data.map((w: { product: WishlistProduct }) => w.product)
      : [];

  const wishlist = isLoggedIn ? apiWishlist : localWishlist;

  const isInWishlist = (productId: string) =>
    wishlist.some((p) => p.id === productId);

  const toggleWishlist = (product: WishlistProduct) => {
    if (isLoggedIn) {
      toggleWishlistApi({ productId: product.id });
      return;
    }
    setLocalWishlist((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const addToWishlist = (product: WishlistProduct) => {
    if (!isInWishlist(product.id)) toggleWishlist(product);
  };

  const removeFromWishlist = (productId: string) => {
    const found = wishlist.find((p) => p.id === productId);
    if (found) toggleWishlist(found);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
