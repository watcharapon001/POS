import { create } from 'zustand';

export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface CartState {
  cartItems: CartItem[];
  subtotal: number;
  total: number;
  addToCart: (product: { id: string; name: string; price: number }, quantity?: number) => void;
  updateQuantity: (product_id: string, quantity: number) => void;
  removeFromCart: (product_id: string) => void;
  clearCart: () => void;
}

const calculateTotals = (items: CartItem[]) => {
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { subtotal: total, total }; // No tax configured yet based on MVP spec
};

export const useCartStore = create<CartState>((set) => ({
  cartItems: [],
  subtotal: 0,
  total: 0,

  addToCart: (product, quantity = 1) => set((state) => {
    const existingItem = state.cartItems.find(item => item.product_id === product.id);
    
    let newItems;
    if (existingItem) {
      newItems = state.cartItems.map(item => 
        item.product_id === product.id 
          ? { ...item, quantity: item.quantity + quantity, subtotal: (item.quantity + quantity) * item.price }
          : item
      );
    } else {
      newItems = [...state.cartItems, {
        product_id: product.id,
        name: product.name,
        price: product.price,
        quantity,
        subtotal: product.price * quantity
      }];
    }

    return { cartItems: newItems, ...calculateTotals(newItems) };
  }),

  updateQuantity: (product_id, quantity) => set((state) => {
    if (quantity <= 0) return state;
    
    const newItems = state.cartItems.map(item =>
      item.product_id === product_id
        ? { ...item, quantity, subtotal: quantity * item.price }
        : item
    );

    return { cartItems: newItems, ...calculateTotals(newItems) };
  }),

  removeFromCart: (product_id) => set((state) => {
    const newItems = state.cartItems.filter(item => item.product_id !== product_id);
    return { cartItems: newItems, ...calculateTotals(newItems) };
  }),

  clearCart: () => set({ cartItems: [], subtotal: 0, total: 0 }),
}));
