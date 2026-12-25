/**
 * AMINZADA CARPETS — Wishlist (Saved Rugs) Context
 *
 * Persists saved rugs in localStorage and powers the slide-over
 * Wishlist drawer for consolidated WhatsApp inquiries.
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

export interface WishlistEntry {
  productId: string;
  selectedSize?: string;
  addedAt: string;
}

const STORAGE_KEY = 'aminzada_wishlist_v1';

interface WishlistContextValue {
  items: WishlistEntry[];
  count: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  isSaved: (productId: string) => boolean;
  toggleSaved: (productId: string, selectedSize?: string) => void;
  removeItem: (productId: string) => void;
  updateSize: (productId: string, selectedSize: string) => void;
  clearAll: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function loadInitialItems(): WishlistEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is WishlistEntry =>
        entry && typeof entry.productId === 'string' && entry.productId.length > 0
    );
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistEntry[]>(loadInitialItems);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const isSaved = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const toggleSaved = useCallback((productId: string, selectedSize?: string) => {
    setItems((prev) => {
      const exists = prev.some((item) => item.productId === productId);
      if (exists) {
        return prev.filter((item) => item.productId !== productId);
      }
      return [
        { productId, selectedSize, addedAt: new Date().toISOString() },
        ...prev,
      ];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateSize = useCallback((productId: string, selectedSize: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, selectedSize } : item
      )
    );
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      isSaved,
      toggleSaved,
      removeItem,
      updateSize,
      clearAll,
    }),
    [items, isDrawerOpen, openDrawer, closeDrawer, isSaved, toggleSaved, removeItem, updateSize, clearAll]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
