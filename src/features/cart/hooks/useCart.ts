import { useCartStore } from '../store/cartStore';

export function useCart() {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const lastAddedProductName = useCartStore((state) => state.lastAddedProductName);
  const clearAddedNotice = useCartStore((state) => state.clearAddedNotice);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.product.packPrices[item.packSize] * item.quantity, 0);

  return { items, addItem, removeItem, setQuantity, clearCart, itemCount, total, lastAddedProductName, clearAddedNotice };
}