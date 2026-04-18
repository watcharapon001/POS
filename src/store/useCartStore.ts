import { create } from 'zustand';

export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Discount {
  id: string;
  name: string;
  type: 'percent' | 'fixed';
  value: number;
}

interface CartState {
  cartItems: CartItem[];
  subtotal: number;
  totalItems: number;
  discount: Discount | null;
  discountAmount: number;
  customer: { id: string, name: string, phone: string, points: number } | null;
  total: number;
  addToCart: (product: { id: string; name: string; price: number }, quantity?: number) => void;
  updateQuantity: (product_id: string, quantity: number) => void;
  removeFromCart: (product_id: string) => void;
  applyDiscount: (discount: Discount | null) => void;
  setCustomer: (customer: { id: string, name: string, phone: string, points: number } | null) => void;
  clearCart: () => void;
}

const calculateTotals = (items: CartItem[], discount: Discount | null) => {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  let discountAmount = 0;
  
  if (discount) {
    if (discount.type === 'percent') {
      discountAmount = (subtotal * discount.value) / 100;
    } else {
      discountAmount = Math.min(subtotal, discount.value);
    }
  }

  return { subtotal, totalItems, discountAmount, total: subtotal - discountAmount };
};

export const useCartStore = create<CartState>((set) => ({
  cartItems: [],
  subtotal: 0,
  totalItems: 0,
  discount: null,
  discountAmount: 0,
  customer: null,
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

    return { cartItems: newItems, ...calculateTotals(newItems, state.discount) };
  }),

  updateQuantity: (product_id, quantity) => set((state) => {
    if (quantity <= 0) return state;
    
    const newItems = state.cartItems.map(item =>
      item.product_id === product_id
        ? { ...item, quantity, subtotal: quantity * item.price }
        : item
    );

    return { cartItems: newItems, ...calculateTotals(newItems, state.discount) };
  }),

  removeFromCart: (product_id) => set((state) => {
    const newItems = state.cartItems.filter(item => item.product_id !== product_id);
    return { cartItems: newItems, ...calculateTotals(newItems, state.discount) };
  }),

  applyDiscount: (discount) => set((state) => {
    return { discount, ...calculateTotals(state.cartItems, discount) };
  }),

  setCustomer: (customer) => set({ customer }),

  clearCart: () => set({ cartItems: [], subtotal: 0, totalItems: 0, discount: null, discountAmount: 0, customer: null, total: 0 }),
}));
