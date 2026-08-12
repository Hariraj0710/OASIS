import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import userApi from '../api/axios';
import { useAuth } from '../context/AuthContext';

const OrderSummary = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const selection = state?.selection;

  const [quantity, setQuantity] = useState(1);
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!selection) {
    return (
      <div className="page container">
        <div className="alert alert-error">No pizza selected yet.</div>
        <Link className="btn btn-primary" to="/build">Build a Pizza</Link>
      </div>
    );
  }

  const unitPrice =
    (selection.base?.price || 0) +
    (selection.sauce?.price || 0) +
    (selection.cheese?.price || 0) +
    selection.vegetable.reduce((s, v) => s + v.price, 0);

  const total = unitPrice * quantity;

  const handlePayment = async () => {
    if (!address || !phone) {
      setError('Please provide a delivery address and phone number');
      return;
    }
    setError('');
    setLoading(true);

    try {
      // 1. Create Razorpay order (test mode)
      const { data: rpOrder } = await userApi.post('/payment/create-order', { amount: total });

      // 2. Open Razorpay checkout widget
      const options = {
        key: rpOrder.keyId,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        name: 'SliceHouse Pizza',
        description: 'Pizza order payment',
        order_id: rpOrder.razorpayOrderId,
        prefill: { name: user?.name, email: user?.email, contact: phone },
        theme: { color: '#e63946' },
        handler: async (response) => {
          try {
            // 3. Verify signature
            await userApi.post('/payment/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            // 4. Create the order in our system (this decrements stock)
            const orderPayload = {
              items: [
                {
                  base: selection.base._id,
                  sauce: selection.sauce._id,
                  cheese: selection.cheese._id,
                  vegetables: selection.vegetable.map((v) => v._id),
                  quantity,
                },
              ],
              deliveryAddress: address,
              contactPhone: phone,
              payment: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            };
            await userApi.post('/orders', orderPayload);
            navigate('/orders');
          } catch (err) {
            setError(err.response?.data?.message || 'Order could not be placed after payment');
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Payment initiation failed');
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 600 }}>
        <div className="page-header">
          <h1>Order Summary</h1>
          <p>Review your custom pizza before checkout</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="card" style={{ marginBottom: 20 }}>
          <h3>Your Pizza</h3>
          <div className="summary-row"><span>Base</span><span>{selection.base?.name}</span></div>
          <div className="summary-row"><span>Sauce</span><span>{selection.sauce?.name}</span></div>
          <div className="summary-row"><span>Cheese</span><span>{selection.cheese?.name}</span></div>
          <div className="summary-row">
            <span>Veggies</span>
            <span>
              {selection.vegetable.length
                ? selection.vegetable.map((v) => <span className="pill" key={v._id}>{v.name}</span>)
                : 'None'}
            </span>
          </div>

          <div className="form-group" style={{ marginTop: 16 }}>
            <label>Quantity</label>
            <input type="number" min={1} max={10} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
          </div>

          <div className="summary-row summary-total"><span>Total</span><span>₹{total}</span></div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3>Delivery Details</h3>
          <div className="form-group">
            <label>Delivery Address</label>
            <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Contact Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
        </div>

        <button className="btn btn-primary btn-block" onClick={handlePayment} disabled={loading}>
          {loading ? 'Processing...' : `Pay ₹${total} with Razorpay (Test Mode)`}
        </button>
        <p style={{ textAlign: 'center', marginTop: 10, fontSize: 12.5 }}>
          Test mode: use any test card or click "Success" on the Razorpay checkout.
        </p>
      </div>
    </div>
  );
};

export default OrderSummary;
