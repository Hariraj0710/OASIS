import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const AdminNavbar = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="brand">🍕 SliceHouse <span style={{ color: '#e63946' }}>Admin</span></span>
        <nav className="nav-links">
          {admin && (
            <>
              <NavLink to="/admin/dashboard">Dashboard</NavLink>
              <span style={{ fontSize: 13, color: '#6b6b6f' }}>{admin.email}</span>
              <button className="link-btn" onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default AdminNavbar;
