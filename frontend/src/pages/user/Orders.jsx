import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMyOrders } from '../../store/slices/orderSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Package, Eye, ChevronRight } from 'lucide-react';

const statusColors = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-800',
};

export default function Orders() {
  const dispatch = useDispatch();
  const { orders, loading, totalOrders } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(getMyOrders({}));
  }, [dispatch]);

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Orders</h1>
      <p className="text-sm text-gray-500 mb-8">{totalOrders} orders</p>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Start shopping to place your first order!</p>
          <Link to="/products" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 inline-block">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Order #{order._id?.slice(-8)}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[order.orderStatus]}`}>
                    {order.orderStatus}
                  </span>
                  <span className="text-lg font-bold text-gray-900">₹{order.totalPrice?.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {order.items?.slice(0, 4).map((item) => (
                  <div key={item._id} className="w-16 h-16 bg-gray-50 rounded-lg overflow-hidden shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300"><Package className="w-6 h-6" /></div>
                    )}
                  </div>
                ))}
                {order.items?.length > 4 && (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                    <span className="text-xs font-medium text-gray-500">+{order.items.length - 4}</span>
                  </div>
                )}
                <Link to={`/orders/${order._id}`} className="ml-auto flex items-center gap-1 text-sm text-indigo-600 font-medium hover:text-indigo-700 shrink-0">
                  <Eye className="w-4 h-4" /> View Details <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
