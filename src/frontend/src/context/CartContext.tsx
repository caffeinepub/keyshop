import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface CartItem {
  productId: bigint;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (productId: bigint, quantity?: number) => void;
  updateQuantity: (productId: bigint, quantity: number) => void;
  removeFromCart: (productId: bigint) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem('cart');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed.map((item: any) => ({
          productId: BigInt(item.productId),
          quantity: item.quantity,
        }));
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    const serialized = items.map((item) => ({
      productId: item.productId.toString(),
      quantity: item.quantity,
    }));
    localStorage.setItem('cart', JSON.stringify(serialized));
  }, [items]);

  const addToCart = (productId: bigint, quantity: number = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const updateQuantity = (productId: bigint, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: bigint) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const getItemCount = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
