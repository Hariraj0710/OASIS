import { useEffect, useState } from 'react';
import userApi from '../api/axios';
import { useOrderSocket } from '../context/useOrderSocket';
import StatusTracker from '../components/StatusTracker';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    userApi
      .get('/orders/my')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Live status updates pushed from the server the moment admin changes them
  useOrderSocket({
    role: 'user',
    onStatusUpdate: ({ orderId, status }) => {
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
    },
  });

  if (loading) return <div className="page-loading">Loading your orders...</div>;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="page-header">
          <h1>My Orders</h1>
          <p>Track your pizza in real time</p>
        </div>

        {orders.length === 0 && <div className="card">You haven't placed any orders yet.</div>}

        {orders.map((order) => (
          <div className="card" key={order._id} style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong>Order #{order._id.slice(-6).toUpperCase()}</strong>
                <p style={{ margin: '2px 0 0', fontSize: 13 }}>
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <span className={`status-badge status-${order.status.replace(/ /g, '-')}`}>{order.status}</span>
            </div>

            <StatusTracker status={order.status} />

            {order.items.map((it, idx) => (
              <div key={idx} className="summary-row">
                <span>
                  {it.snapshot.baseName} + {it.snapshot.sauceName} + {it.snapshot.cheeseName}
                  {it.snapshot.vegetableNames.length ? ` + ${it.snapshot.vegetableNames.join(', ')}` : ''}
                  {' '}× {it.quantity}
                </span>
                <span>₹{it.itemPrice}</span>
              </div>
            ))}

            <div className="summary-row summary-total">
              <span>Total</span>
              <span>₹{order.totalAmount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
