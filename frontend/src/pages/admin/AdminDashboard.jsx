import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminDashboard } from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, Clock, CheckCircle, XCircle, ArrowRight, UserPlus } from 'lucide-react';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(getAdminDashboard());
  }, [dispatch]);

  if (loading) return <LoadingSpinner className="py-20" />;

  const stats = [
    { label: 'Total Users', value: dashboard?.totalUsers || 0, icon: Users, color: 'bg-blue-500', link: '/admin/users' },
    { label: 'Sellers', value: dashboard?.totalSellers || 0, icon: UserPlus, color: 'bg-teal-500', link: '/admin/users' },
    { label: 'Products', value: dashboard?.totalProducts || 0, icon: Package, color: 'bg-indigo-500', link: '/admin/products' },
    { label: 'Approved', value: dashboard?.approvedProducts || 0, icon: CheckCircle, color: 'bg-green-500', link: '/admin/products' },
    { label: 'Pending', value: dashboard?.pendingProducts || 0, icon: Clock, color: 'bg-amber-500', link: '/admin/products' },
    { label: 'Orders', value: dashboard?.totalOrders || 0, icon: ShoppingCart, color: 'bg-purple-500', link: '/admin/orders' },
    { label: 'Revenue', value: `₹${(dashboard?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-emerald-500', link: '/admin/orders' },
    { label: 'New Users (30d)', value: dashboard?.newUsers || 0, icon: TrendingUp, color: 'bg-pink-500', link: '/admin/users' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">Platform overview and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, link }) => (
          <Link key={label} to={link} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { to: '/admin/users', title: 'Manage Users', desc: 'View, block, and manage user roles', icon: Users },
          { to: '/admin/products', title: 'Manage Products', desc: 'Approve, feature, and manage products', icon: Package },
          { to: '/admin/orders', title: 'Manage Orders', desc: 'View and update order statuses', icon: ShoppingCart },
          { to: '/admin/categories', title: 'Categories', desc: 'Manage product categories', icon: Package },
        ].map(({ to, title, desc, icon: Icon }) => (
          <Link key={to} to={to} className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-600" />
            </div>
          </Link>
        ))}
      </div>

      {/* Orders by Status */}
      {dashboard?.ordersByStatus && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Orders by Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {dashboard.ordersByStatus.map((item) => (
              <div key={item._id} className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-900">{item.count}</p>
                <p className="text-xs text-gray-500 capitalize">{item._id}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      {dashboard?.recentOrders && dashboard.recentOrders.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {dashboard.recentOrders.map((order) => (
              <div key={order._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">#{order._id?.slice(-8)}</p>
                  <p className="text-xs text-gray-500">{order.user?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">₹{order.totalPrice?.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 capitalize">{order.orderStatus}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
