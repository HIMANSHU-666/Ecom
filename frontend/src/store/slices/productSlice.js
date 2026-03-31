import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const getProducts = createAsyncThunk('products/getAll', async (params, { rejectWithValue }) => {
  try {
    const queryStr = new URLSearchParams(params).toString();
    const { data } = await API.get(`/products?${queryStr}`);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch products');
  }
});

export const getProduct = createAsyncThunk('products/getOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.get(`/products/${id}`);
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch product');
  }
});

export const getFeaturedProducts = createAsyncThunk('products/featured', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/products/featured');
    return data.products;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch featured products');
  }
});

export const getTopRatedProducts = createAsyncThunk('products/topRated', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/products/top-rated');
    return data.products;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch top rated products');
  }
});

export const getRelatedProducts = createAsyncThunk('products/related', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.get(`/products/${id}/related`);
    return data.products;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch related products');
  }
});

export const addReview = createAsyncThunk('products/addReview', async ({ id, review }, { rejectWithValue }) => {
  try {
    const { data } = await API.post(`/products/${id}/reviews`, review);
    return data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add review');
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    products: [],
    product: null,
    featuredProducts: [],
    topRatedProducts: [],
    relatedProducts: [],
    totalProducts: 0,
    totalPages: 0,
    currentPage: 1,
    loading: false,
    productLoading: false,
    error: null,
  },
  reducers: {
    clearProduct: (state) => { state.product = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => { state.loading = true; })
      .addCase(getProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.totalProducts = action.payload.totalProducts;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getProduct.pending, (state) => { state.productLoading = true; })
      .addCase(getProduct.fulfilled, (state, action) => {
        state.productLoading = false;
        state.product = action.payload;
      })
      .addCase(getProduct.rejected, (state, action) => {
        state.productLoading = false;
        state.error = action.payload;
      })
      .addCase(getFeaturedProducts.fulfilled, (state, action) => {
        state.featuredProducts = action.payload;
      })
      .addCase(getTopRatedProducts.fulfilled, (state, action) => {
        state.topRatedProducts = action.payload;
      })
      .addCase(getRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload;
      })
      .addCase(addReview.fulfilled, (state, action) => {
        state.product = action.payload;
      });
  },
});

export const { clearProduct, clearError } = productSlice.actions;
export default productSlice.reducer;
