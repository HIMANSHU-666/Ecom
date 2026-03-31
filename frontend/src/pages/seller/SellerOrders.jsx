import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSellerOrders, updateOrderStatus } from '../../store/slices/sellerSlice';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Package, Truck } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const nextStatus = {
  pending: 'confirmed',
  confirmed: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

export default function SellerOrders() {
  const dispatch = useDispatch();
  const { orders, loading, totalOrders } = useSelector((state) => state.seller);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  useEffect(() => {
    dispatch(getSellerOrders({}));
  }, [dispatch]);

  const handleUpdateStatus = (orderId, status) => {
    const data = { id: orderId, status };
    if (status === 'shipped' && trackingNumber) {
      data.trackingNumber = trackingNumber;
    }
    dispatch(updateOrderStatus(data));
    setTrackingOrderId(null);
    setTrackingNumber('');
    toast.success(`Order ${status}`);
  };

  if (loading) return <LoadingSpinner className="py-20" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-sm text-gray-500">{totalOrders} orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No orders yet</h2>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">Order #{order._id?.slice(-8)}</p>
                  <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                  <p className="text-xs text-gray-500">Customer: {order.user?.name || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[order.orderStatus]}`}>
                    {order.orderStatus}
                  </span>
                  <span className="text-lg font-bold text-gray-900">₹{order.totalPrice?.toLocaleString()}</span>
                </div>
              </div>

              {/* Items */}
              <div className="flex gap-2 overflow-x-auto mb-4">
                {order.items?.map((item) => (
                  <div key={item._id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 shrink-0">
                    <div className="w-10 h-10 bg-white rounded overflow-hidden">
                      {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-100" />}
                    </div>
                    <div>
                      <p className="text-xs font-medium truncate max-w-[150px]">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              {nextStatus[order.orderStatus] && (
                <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                  {order.orderStatus === 'processing' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Tracking number"
                        value={trackingOrderId === order._id ? trackingNumber : ''}
                        onFocus={() => setTrackingOrderId(order._id)}
                        onChange={(e) => { setTrackingOrderId(order._id); setTrackingNumber(e.target.value); }}
                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-48"
                      />
                    </div>
                  )}
                  <button
                    onClick={() => handleUpdateStatus(order._id, nextStatus[order.orderStatus])}
                    className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-1.5"
                  >
                    <Truck className="w-4 h-4" /> Mark as {nextStatus[order.orderStatus]}
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(order._id, 'cancelled')}
                    className="text-sm text-red-600 font-medium hover:text-red-700"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
