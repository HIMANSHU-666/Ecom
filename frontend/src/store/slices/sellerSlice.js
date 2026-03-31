import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const getSellerDashboard = createAsyncThunk('seller/dashboard', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/seller/dashboard');
    return data.dashboard;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard');
  }
});

export const getSellerProducts = createAsyncThunk('seller/products', async (params = {}, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/seller/products?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch products');
  }
});

export const createProduct = createAsyncThunk('seller/createProduct', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create product');
  }
});

export const updateProduct = createAsyncThunk('seller/updateProduct', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update product');
  }
});

export const deleteProduct = createAsyncThunk('seller/deleteProduct', async (id, { rejectWithValue }) => {
  try {
    await API.delete(`/products/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete product');
  }
});

export const getSellerOrders = createAsyncThunk('seller/orders', async (params = {}, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/seller/orders?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
  }
});

export const updateOrderStatus = createAsyncThunk('seller/updateOrder', async ({ id, status, trackingNumber }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/seller/orders/${id}/status`, { status, trackingNumber });
    return data.order;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update order');
  }
});

const sellerSlice = createSlice({
  name: 'seller',
  initialState: {
    dashboard: null,
    products: [],
    orders: [],
    totalProducts: 0,
    totalOrders: 0,
    totalPages: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSellerDashboard.pending, (state) => { state.loading = true; })
      .addCase(getSellerDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(getSellerDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getSellerProducts.fulfilled, (state, action) => {
        state.products = action.payload.products;
        state.totalProducts = action.payload.totalProducts;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.products[idx] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.payload);
      })
      .addCase(getSellerOrders.fulfilled, (state, action) => {
        state.orders = action.payload.orders;
        state.totalOrders = action.payload.totalOrders;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload._id);
        if (idx !== -1) state.orders[idx] = action.payload;
      });
  },
});

export const { clearError } = sellerSlice.actions;
export default sellerSlice.reducer;
