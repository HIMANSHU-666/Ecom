import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getSellerDashboard } from '../../store/slices/sellerSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Package, ShoppingCart, DollarSign, TrendingUp, Clock, CheckCircle, ArrowRight } from 'lucide-react';

export default function SellerDashboard() {
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((state) => state.seller);

  useEffect(() => {
    dispatch(getSellerDashboard());
  }, [dispatch]);

  if (loading) return <LoadingSpinner className="py-20" />;

  const stats = [
    { label: 'Total Products', value: dashboard?.totalProducts || 0, icon: Package, color: 'bg-blue-500' },
    { label: 'Approved', value: dashboard?.approvedProducts || 0, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Pending', value: dashboard?.pendingProducts || 0, icon: Clock, color: 'bg-amber-500' },
    { label: 'Total Orders', value: dashboard?.totalOrders || 0, icon: ShoppingCart, color: 'bg-purple-500' },
    { label: 'Delivered', value: dashboard?.deliveredOrders || 0, icon: TrendingUp, color: 'bg-emerald-500' },
    { label: 'Revenue', value: `₹${(dashboard?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-indigo-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of your store performance</p>
        </div>
        <Link to="/seller/products/new" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">
          <Package className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/seller/products" className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">My Products</h3>
              <p className="text-sm text-gray-500 mt-1">Manage your product catalog</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
          </div>
        </Link>
        <Link to="/seller/orders" className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Orders</h3>
              <p className="text-sm text-gray-500 mt-1">View and manage customer orders</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
          </div>
        </Link>
      </div>

      {/* Monthly Revenue */}
      {dashboard?.monthlyRevenue && dashboard.monthlyRevenue.length > 0 && (
        <div className="mt-8 bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
          <div className="space-y-3">
            {dashboard.monthlyRevenue.map((item) => (
              <div key={`${item._id?.year}-${item._id?.month}`} className="flex items-center justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-600">
                  {new Date(item._id?.year, item._id?.month - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
                <span className="text-sm font-semibold text-gray-900">₹{item.revenue?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
