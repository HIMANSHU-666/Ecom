import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminOrders, adminUpdateOrderStatus } from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { Package, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-gray-100 text-gray-800',
};

export default function AdminOrders() {
  const dispatch = useDispatch();
  const { orders, loading, totalOrders, totalPages } = useSelector((state) => state.admin);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const params = { page };
    if (statusFilter) params.status = statusFilter;
    dispatch(getAdminOrders(params));
  }, [dispatch, page, statusFilter]);

  const handleUpdateStatus = (id, status) => {
    dispatch(adminUpdateOrderStatus({ id, status }));
    toast.success(`Order ${status}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">{totalOrders} orders</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" />
      ) : (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700">No orders found</h2>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Order #{order._id?.slice(-8)}</p>
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    <p className="text-xs text-gray-500">Customer: {order.user?.name || 'N/A'} ({order.user?.email})</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[order.orderStatus]}`}>
                      {order.orderStatus}
                    </span>
                    <span className="text-lg font-bold text-gray-900">₹{order.totalPrice?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto mb-3">
                  {order.items?.slice(0, 5).map((item) => (
                    <div key={item._id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 shrink-0">
                      <div className="w-8 h-8 bg-white rounded overflow-hidden">
                        {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-100" />}
                      </div>
                      <div>
                        <p className="text-xs font-medium truncate max-w-[120px]">{item.name}</p>
                        <p className="text-xs text-gray-500">x{item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' && (
                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                    <select
                      defaultValue=""
                      onChange={(e) => { if (e.target.value) handleUpdateStatus(order._id, e.target.value); e.target.value = ''; }}
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                    >
                      <option value="" disabled>Update Status</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                )}
              </div>
            ))
          )}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
