import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface WishlistItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  discountPrice?: number | null;
  discountPercent?: number;
  image: string;
}

interface WishlistState {
  items: WishlistItem[];
}

const initialState: WishlistState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleLocalWishlist(state, action: PayloadAction<WishlistItem>) {
      const exists = state.items.some(
        (i) => i.productId === action.payload.productId,
      );
      if (exists) {
        state.items = state.items.filter(
          (i) => i.productId !== action.payload.productId,
        );
      } else {
        state.items.push(action.payload);
      }
    },
    setLocalWishlist(state, action: PayloadAction<WishlistItem[]>) {
      state.items = action.payload;
    },
    clearWishlist(state) {
      state.items = [];
    },
  },
});

export const { toggleLocalWishlist, setLocalWishlist, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
