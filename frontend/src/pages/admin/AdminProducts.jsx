import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminProducts, approveProduct, toggleFeatured } from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { Search, CheckCircle, XCircle, Star, Eye, Package } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const dispatch = useDispatch();
  const { products, loading, totalProducts, totalPages } = useSelector((state) => state.admin);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('');

  useEffect(() => {
    const params = { page };
    if (search) params.search = search;
    if (approvalFilter) params.isApproved = approvalFilter;
    dispatch(getAdminProducts(params));
  }, [dispatch, page, search, approvalFilter]);

  const handleApprove = (id, approved) => {
    dispatch(approveProduct({ id, approved }));
    toast.success(approved ? 'Product approved' : 'Product rejected');
  };

  const handleToggleFeatured = (id) => {
    dispatch(toggleFeatured(id));
    toast.success('Featured status updated');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">{totalProducts} products</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-48 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
          <select value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value="">All Status</option>
            <option value="true">Approved</option>
            <option value="false">Pending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Seller</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Price</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Stock</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-5 h-5 text-gray-300" /></div>}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.category?.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{p.seller?.name || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm font-medium">₹{p.price?.toLocaleString()}</td>
                    <td className="py-3 px-4 text-sm">{p.stock}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${p.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {p.isApproved ? 'Approved' : 'Pending'}
                        </span>
                        {p.isFeatured && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/product/${p._id}`} className="p-1.5 text-gray-400 hover:text-blue-600"><Eye className="w-4 h-4" /></Link>
                        {!p.isApproved ? (
                          <button onClick={() => handleApprove(p._id, true)} className="p-1.5 text-green-500 hover:bg-green-50 rounded" title="Approve"><CheckCircle className="w-4 h-4" /></button>
                        ) : (
                          <button onClick={() => handleApprove(p._id, false)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Reject"><XCircle className="w-4 h-4" /></button>
                        )}
                        <button onClick={() => handleToggleFeatured(p._id)} className={`p-1.5 rounded ${p.isFeatured ? 'text-amber-500 hover:bg-amber-50' : 'text-gray-400 hover:bg-gray-100'}`} title="Toggle Featured">
                          <Star className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
