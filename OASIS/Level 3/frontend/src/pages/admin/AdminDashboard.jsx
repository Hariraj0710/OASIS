import { useEffect, useState } from 'react';
import { adminApi } from '../../api/axios';
import { useOrderSocket } from '../../context/useOrderSocket';

const STATUS_OPTIONS = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];
const CATEGORY_LABELS = { base: 'Pizza Bases', sauce: 'Sauces', cheese: 'Cheeses', vegetable: 'Vegetables' };

const AdminDashboard = () => {
  const [tab, setTab] = useState('inventory');
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState({}); // { [itemId]: { stock, threshold } }
  const [newItem, setNewItem] = useState({ name: '', category: 'base', price: 0, stock: 0, lowStockThreshold: 20 });
  const [notice, setNotice] = useState('');

  const loadInventory = () => adminApi.get('/inventory').then((res) => setInventory(res.data));
  const loadOrders = () => adminApi.get('/orders').then((res) => setOrders(res.data));

  useEffect(() => {
    Promise.all([loadInventory(), loadOrders()]).finally(() => setLoading(false));
  }, []);

  // Real-time: new orders ping the admin panel; refresh the order list.
  useOrderSocket({
    role: 'admin',
    onNewOrder: () => {
      setNotice('🔔 A new order just came in!');
      loadOrders();
      setTimeout(() => setNotice(''), 4000);
    },
  });

  const handleStockChange = (id, field, value) => {
    setEdits({ ...edits, [id]: { ...edits[id], [field]: value } });
  };

  const saveEdit = async (item) => {
    const change = edits[item._id];
    if (!change) return;
    const payload = {};
    if (change.stock !== undefined) payload.stock = Number(change.stock);
    if (change.threshold !== undefined) payload.lowStockThreshold = Number(change.threshold);

    const res = await adminApi.put(`/inventory/${item._id}`, payload);
    setInventory(inventory.map((i) => (i._id === item._id ? res.data : i)));
    setEdits({ ...edits, [item._id]: undefined });
  };

  const addItem = async (e) => {
    e.preventDefault();
    const res = await adminApi.post('/inventory', newItem);
    setInventory([...inventory, res.data]);
    setNewItem({ name: '', category: 'base', price: 0, stock: 0, lowStockThreshold: 20 });
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await adminApi.delete(`/inventory/${id}`);
    setInventory(inventory.filter((i) => i._id !== id));
  };

  const updateOrderStatus = async (orderId, status) => {
    const res = await adminApi.put(`/orders/${orderId}/status`, { status });
    setOrders(orders.map((o) => (o._id === orderId ? res.data : o)));
  };

  if (loading) return <div className="page-loading">Loading admin dashboard...</div>;

  const lowStockCount = inventory.filter((i) => i.stock < i.lowStockThreshold).length;
  const pendingOrders = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length;

  const grouped = inventory.reduce((acc, item) => {
    acc[item.category] = acc[item.category] || [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Manage inventory and track incoming orders</p>
        </div>

        {notice && <div className="alert alert-success">{notice}</div>}

        <div className="stat-cards">
          <div className="stat-card"><div className="stat-value">{orders.length}</div><div className="stat-label">Total Orders</div></div>
          <div className="stat-card"><div className="stat-value">{pendingOrders}</div><div className="stat-label">Active Orders</div></div>
          <div className="stat-card"><div className="stat-value">{inventory.length}</div><div className="stat-label">Inventory Items</div></div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: lowStockCount ? '#d62828' : 'inherit' }}>{lowStockCount}</div>
            <div className="stat-label">Low Stock Alerts</div>
          </div>
        </div>

        <div className="tabs">
          <div className={`tab ${tab === 'inventory' ? 'active' : ''}`} onClick={() => setTab('inventory')}>Inventory</div>
          <div className={`tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>Orders</div>
        </div>

        {tab === 'inventory' && (
          <>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3>Add New Item</h3>
              <form onSubmit={addItem} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ marginBottom: 0, flex: '1 1 160px' }}>
                  <label>Name</label>
                  <input value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Category</label>
                  <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}>
                    <option value="base">Base</option>
                    <option value="sauce">Sauce</option>
                    <option value="cheese">Cheese</option>
                    <option value="vegetable">Vegetable</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0, width: 90 }}>
                  <label>Price ₹</label>
                  <input type="number" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0, width: 90 }}>
                  <label>Stock</label>
                  <input type="number" value={newItem.stock} onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0, width: 90 }}>
                  <label>Threshold</label>
                  <input type="number" value={newItem.lowStockThreshold} onChange={(e) => setNewItem({ ...newItem, lowStockThreshold: e.target.value })} />
                </div>
                <button className="btn btn-primary">Add Item</button>
              </form>
            </div>

            {Object.entries(grouped).map(([cat, items]) => (
              <div key={cat} style={{ marginBottom: 26 }}>
                <h3>{CATEGORY_LABELS[cat] || cat}</h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Price ₹</th>
                        <th>Stock</th>
                        <th>Threshold</th>
                        <th></th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => {
                        const isLow = item.stock < item.lowStockThreshold;
                        const edit = edits[item._id] || {};
                        return (
                          <tr key={item._id}>
                            <td>{item.name}</td>
                            <td>₹{item.price}</td>
                            <td>
                              <input
                                type="number"
                                style={{ width: 70 }}
                                defaultValue={item.stock}
                                onChange={(e) => handleStockChange(item._id, 'stock', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                style={{ width: 70 }}
                                defaultValue={item.lowStockThreshold}
                                onChange={(e) => handleStockChange(item._id, 'threshold', e.target.value)}
                              />
                            </td>
                            <td>{isLow ? <span className="low-stock-tag">LOW STOCK</span> : <span style={{ color: '#2a9d5c', fontSize: 12.5 }}>OK</span>}</td>
                            <td style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-sm btn-primary" onClick={() => saveEdit(item)} disabled={!edits[item._id]}>Save</button>
                              <button className="btn btn-sm btn-outline" onClick={() => deleteItem(item._id)}>Delete</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'orders' && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-6).toUpperCase()}</td>
                    <td>{order.user?.name}<br /><span style={{ fontSize: 12, color: '#6b6b6f' }}>{order.user?.phone}</span></td>
                    <td>
                      {order.items.map((it, i) => (
                        <div key={i} style={{ fontSize: 12.5 }}>
                          {it.snapshot.baseName} + {it.snapshot.sauceName} × {it.quantity}
                        </div>
                      ))}
                    </td>
                    <td>₹{order.totalAmount}</td>
                    <td>
                      <select value={order.status} onChange={(e) => updateOrderStatus(order._id, e.target.value)}>
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: 12.5 }}>{new Date(order.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
