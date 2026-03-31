import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createProduct, updateProduct } from '../../store/slices/sellerSlice';
import { getCategories } from '../../store/slices/categorySlice';
import { getProduct } from '../../store/slices/productSlice';
import { Upload, X, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SellerProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { categories } = useSelector((state) => state.categories);
  const { product } = useSelector((state) => state.products);

  const [form, setForm] = useState({
    name: '', description: '', price: '', comparePrice: '', category: '', brand: '', stock: '', tags: '', isFeatured: false,
  });
  const [images, setImages] = useState([]);
  const [variants, setVariants] = useState([]);
  const [specifications, setSpecifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dispatch(getCategories());
    if (isEdit) dispatch(getProduct(id));
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && product) {
      setForm({
        name: product.name || '', description: product.description || '', price: product.price || '', comparePrice: product.comparePrice || '',
        category: product.category?._id || product.category || '', brand: product.brand || '', stock: product.stock || '', tags: product.tags?.join(', ') || '', isFeatured: product.isFeatured || false,
      });
      setVariants(product.variants || []);
      setSpecifications(product.specifications || []);
    }
  }, [isEdit, product]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      if (key === 'tags') formData.append(key, JSON.stringify(val.split(',').map((t) => t.trim()).filter(Boolean)));
      else formData.append(key, val);
    });
    if (variants.length > 0) formData.append('variants', JSON.stringify(variants));
    if (specifications.length > 0) formData.append('specifications', JSON.stringify(specifications));
    images.forEach((img) => formData.append('images', img));

    try {
      if (isEdit) {
        await dispatch(updateProduct({ id, formData })).unwrap();
        toast.success('Product updated!');
      } else {
        await dispatch(createProduct(formData)).unwrap();
        toast.success('Product created!');
      }
      navigate('/seller/products');
    } catch (err) {
      toast.error(err || 'Failed to save product');
    }
    setLoading(false);
  };

  const addVariant = () => setVariants([...variants, { name: '', color: '', size: '', price: '', stock: '', sku: '' }]);
  const removeVariant = (i) => setVariants(variants.filter((_, idx) => idx !== i));
  const updateVariant = (i, field, value) => { const v = [...variants]; v[i][field] = value; setVariants(v); };

  const addSpec = () => setSpecifications([...specifications, { key: '', value: '' }]);
  const removeSpec = (i) => setSpecifications(specifications.filter((_, idx) => idx !== i));
  const updateSpec = (i, field, value) => { const s = [...specifications]; s[i][field] = value; setSpecifications(s); };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={4} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Compare Price</label>
                <input type="number" value={form.comparePrice} onChange={(e) => setForm({ ...form, comparePrice: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                <input type="text" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="electronics, smartphone, mobile" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Images</h2>
          <div className="flex flex-wrap gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden">
                <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded-full">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors">
              <Upload className="w-5 h-5 text-gray-400 mb-1" />
              <span className="text-xs text-gray-400">Upload</span>
              <input type="file" multiple accept="image/*" onChange={(e) => setImages([...images, ...Array.from(e.target.files)])} className="hidden" />
            </label>
          </div>
        </div>

        {/* Variants */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Variants</h2>
            <button type="button" onClick={addVariant} className="text-sm text-indigo-600 font-medium flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
          </div>
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-3 p-3 bg-gray-50 rounded-lg relative">
              <input type="text" placeholder="Name" value={v.name} onChange={(e) => updateVariant(i, 'name', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="text" placeholder="Color" value={v.color} onChange={(e) => updateVariant(i, 'color', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="text" placeholder="Size" value={v.size} onChange={(e) => updateVariant(i, 'size', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="number" placeholder="Price" value={v.price} onChange={(e) => updateVariant(i, 'price', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="number" placeholder="Stock" value={v.stock} onChange={(e) => updateVariant(i, 'stock', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <button type="button" onClick={() => removeVariant(i)} className="text-red-500 hover:text-red-700 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        {/* Specifications */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Specifications</h2>
            <button type="button" onClick={addSpec} className="text-sm text-indigo-600 font-medium flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
          </div>
          {specifications.map((s, i) => (
            <div key={i} className="grid grid-cols-5 gap-3 mb-3">
              <input type="text" placeholder="Key" value={s.key} onChange={(e) => updateSpec(i, 'key', e.target.value)} className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input type="text" placeholder="Value" value={s.value} onChange={(e) => updateSpec(i, 'value', e.target.value)} className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <button type="button" onClick={() => removeSpec(i)} className="text-red-500 hover:text-red-700 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50">
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={() => navigate('/seller/products')} className="px-8 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
