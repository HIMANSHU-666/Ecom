import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const getCart = createAsyncThunk('cart/get', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/cart');
    return data.cart;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addToCart = createAsyncThunk('cart/add', async ({ productId, quantity, variant }, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/cart', { productId, quantity, variant });
    return data.cart;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add to cart');
  }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/cart/${itemId}`, { quantity });
    return data.cart;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update cart');
  }
});

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try {
    const { data } = await API.delete(`/cart/${itemId}`);
    return data.cart;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to remove from cart');
  }
});

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    await API.delete('/cart');
    return null;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to clear cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null,
    loading: false,
    error: null,
  },
  reducers: {
    resetCart: (state) => { state.cart = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCart.pending, (state) => { state.loading = true; })
      .addCase(getCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(getCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToCart.fulfilled, (state, action) => { state.cart = action.payload; })
      .addCase(updateCartItem.fulfilled, (state, action) => { state.cart = action.payload; })
      .addCase(removeFromCart.fulfilled, (state, action) => { state.cart = action.payload; })
      .addCase(clearCart.fulfilled, (state) => {
        state.cart = { items: [], totalPrice: 0, totalItems: 0 };
      });
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
