import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const getAdminDashboard = createAsyncThunk('admin/dashboard', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/admin/dashboard');
    return data.dashboard;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard');
  }
});

export const getAllUsers = createAsyncThunk('admin/users', async (params = {}, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/admin/users?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
  }
});

export const updateUserRole = createAsyncThunk('admin/updateRole', async ({ id, role }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/users/${id}/role`, { role });
    return data.user;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update role');
  }
});

export const toggleBlockUser = createAsyncThunk('admin/toggleBlock', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/users/${id}/block`);
    return data.user;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update user');
  }
});

export const deleteUser = createAsyncThunk('admin/deleteUser', async (id, { rejectWithValue }) => {
  try {
    await API.delete(`/admin/users/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
  }
});

export const getAdminProducts = createAsyncThunk('admin/products', async (params = {}, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/admin/products?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch products');
  }
});

export const approveProduct = createAsyncThunk('admin/approveProduct', async ({ id, approved }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/products/${id}/approve`, { approved });
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to approve product');
  }
});

export const toggleFeatured = createAsyncThunk('admin/toggleFeatured', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/products/${id}/featured`);
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update product');
  }
});

export const getAdminOrders = createAsyncThunk('admin/orders', async (params = {}, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/admin/orders?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
  }
});

export const adminUpdateOrderStatus = createAsyncThunk('admin/updateOrderStatus', async ({ id, status, trackingNumber, reason }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/orders/${id}/status`, { status, trackingNumber, reason });
    return data.order;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update order');
  }
});

export const createCategory = createAsyncThunk('admin/createCategory', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/categories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.category;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create category');
  }
});

export const updateCategory = createAsyncThunk('admin/updateCategory', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/categories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.category;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update category');
  }
});

export const deleteCategory = createAsyncThunk('admin/deleteCategory', async (id, { rejectWithValue }) => {
  try {
    await API.delete(`/categories/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete category');
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    dashboard: null,
    users: [],
    products: [],
    orders: [],
    totalUsers: 0,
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
      .addCase(getAdminDashboard.pending, (state) => { state.loading = true; })
      .addCase(getAdminDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(getAdminDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.users = action.payload.users;
        state.totalUsers = action.payload.totalUsers;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const idx = state.users.findIndex((u) => u._id === action.payload._id);
        if (idx !== -1) state.users[idx] = action.payload;
      })
      .addCase(toggleBlockUser.fulfilled, (state, action) => {
        const idx = state.users.findIndex((u) => u._id === action.payload._id);
        if (idx !== -1) state.users[idx] = action.payload;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u._id !== action.payload);
      })
      .addCase(getAdminProducts.fulfilled, (state, action) => {
        state.products = action.payload.products;
        state.totalProducts = action.payload.totalProducts;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(approveProduct.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.products[idx] = action.payload;
      })
      .addCase(toggleFeatured.fulfilled, (state, action) => {
        const idx = state.products.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.products[idx] = action.payload;
      })
      .addCase(getAdminOrders.fulfilled, (state, action) => {
        state.orders = action.payload.orders;
        state.totalOrders = action.payload.totalOrders;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(adminUpdateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex((o) => o._id === action.payload._id);
        if (idx !== -1) state.orders[idx] = action.payload;
      })
      .addCase(createCategory.fulfilled, () => {})
      .addCase(deleteCategory.fulfilled, () => {});
  },
});

export const { clearError } = adminSlice.actions;
export default adminSlice.reducer;
