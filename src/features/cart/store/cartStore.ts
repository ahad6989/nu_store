import { create } from 'zustand';
import type { CartItem } from '../../../types/cart';
import type { PackSize, Product } from '../../../types/product';

interface CartState {
  items: CartItem[];
  lastAddedProductName: string | null;
  addItem: (product: Product, packSize: PackSize) => void;
  clearAddedNotice: () => void;
  removeItem: (productId: string, packSize: PackSize) => void;
  setQuantity: (productId: string, packSize: PackSize, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  lastAddedProductName: null,
  addItem: (product, packSize) => set((state) => {
    const existing = state.items.find((item) => item.product.id === product.id && item.packSize === packSize);
    if (existing) {
      return {
        items: state.items.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item),
        lastAddedProductName: product.name,
      };
    }
    return { items: [...state.items, { product, packSize, quantity: 1 }], lastAddedProductName: product.name };
  }),
  clearAddedNotice: () => set({ lastAddedProductName: null }),
  removeItem: (productId, packSize) => set((state) => ({
    items: state.items.filter((item) => item.product.id !== productId || item.packSize !== packSize),
  })),
  setQuantity: (productId, packSize, quantity) => set((state) => ({
    items: quantity < 1
      ? state.items.filter((item) => item.product.id !== productId || item.packSize !== packSize)
      : state.items.map((item) => item.product.id === productId && item.packSize === packSize ? { ...item, quantity } : item),
  })),
  clearCart: () => set({ items: [] }),
}));