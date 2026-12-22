import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  discountPrice?: number | null;
  image: string;
  size: string;
  quantity: number;
  maxStock: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

const initialState: CartState = {
  items: [],
  isOpen: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find(
        (i) =>
          i.productId === action.payload.productId &&
          i.size === action.payload.size,
      );
      if (existing) {
        existing.quantity = Math.min(
          existing.maxStock,
          existing.quantity + action.payload.quantity,
        );
      } else {
        state.items.push(action.payload);
      }
    },
    updateCartQuantity(
      state,
      action: PayloadAction<{ productId: string; size: string; quantity: number }>,
    ) {
      const item = state.items.find(
        (i) =>
          i.productId === action.payload.productId &&
          i.size === action.payload.size,
      );
      if (item) {
        item.quantity = Math.max(
          1,
          Math.min(item.maxStock, action.payload.quantity),
        );
      }
    },
    removeFromCart(
      state,
      action: PayloadAction<{ productId: string; size: string }>,
    ) {
      state.items = state.items.filter(
        (i) =>
          !(
            i.productId === action.payload.productId &&
            i.size === action.payload.size
          ),
      );
    },
    clearCart(state) {
      state.items = [];
    },
    setCartOpen(state, action: PayloadAction<boolean>) {
      state.isOpen = action.payload;
    },
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setCartOpen,
} = cartSlice.actions;

export default cartSlice.reducer;
