import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">🍕 SliceHouse</Link>
        <nav className="nav-links">
          {user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>Menu</NavLink>
              <NavLink to="/build" className={({ isActive }) => (isActive ? 'active' : '')}>Build a Pizza</NavLink>
              <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>My Orders</NavLink>
              <button className="link-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Sign Up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
