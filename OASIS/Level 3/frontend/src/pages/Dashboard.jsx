import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURED = [
  { name: 'Margherita Classic', desc: 'Tomato sauce, mozzarella, fresh basil', emoji: '🍕' },
  { name: 'BBQ Chicken', desc: 'BBQ sauce, cheddar, onions, capsicum', emoji: '🍗' },
  { name: 'Veggie Supreme', desc: 'Tomato sauce, mozzarella, loaded veggies', emoji: '🥦' },
  { name: 'Peri Peri Paneer', desc: 'Peri peri sauce, cheddar, paneer & jalapeno', emoji: '🌶️' },
  { name: 'Pesto Mushroom', desc: 'Pesto sauce, parmesan, mushroom', emoji: '🍄' },
  { name: 'Cheese Burst Special', desc: 'Cheese burst base, mozzarella, olives', emoji: '🧀' },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Hi {user?.name?.split(' ')[0] || 'there'}, what are you craving? 🍕</h1>
          <p>Explore our popular picks, or design your own pizza from scratch.</p>
        </div>

        <div className="card" style={{ marginBottom: 28, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Build Your Own Pizza</h3>
            <p style={{ marginBottom: 0 }}>Pick your base, sauce, cheese & veggies in 4 easy steps.</p>
          </div>
          <Link to="/build" className="btn btn-primary">Start Building →</Link>
        </div>

        <h2 style={{ marginBottom: 16 }}>Popular Varieties</h2>
        <div className="grid">
          {FEATURED.map((p) => (
            <div className="card pizza-card" key={p.name}>
              <div className="emoji">{p.emoji}</div>
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
              <Link to="/build" className="btn btn-outline btn-sm">Customize & Order</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
