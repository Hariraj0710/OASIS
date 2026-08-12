import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminNavbar from './components/AdminNavbar';
import { ProtectedUserRoute, ProtectedAdminRoute } from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import PizzaBuilder from './pages/PizzaBuilder';
import OrderSummary from './pages/OrderSummary';
import OrderHistory from './pages/OrderHistory';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

function UserLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function AdminLayout({ children }) {
  return (
    <>
      <AdminNavbar />
      {children}
    </>
  );
}

function App() {
  return (
    <Routes>
      {/* Public / user routes */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<UserLayout><Login /></UserLayout>} />
      <Route path="/register" element={<UserLayout><Register /></UserLayout>} />
      <Route path="/verify-email/:token" element={<UserLayout><VerifyEmail /></UserLayout>} />
      <Route path="/forgot-password" element={<UserLayout><ForgotPassword /></UserLayout>} />
      <Route path="/reset-password/:token" element={<UserLayout><ResetPassword /></UserLayout>} />

      <Route
        path="/dashboard"
        element={
          <UserLayout>
            <ProtectedUserRoute><Dashboard /></ProtectedUserRoute>
          </UserLayout>
        }
      />
      <Route
        path="/build"
        element={
          <UserLayout>
            <ProtectedUserRoute><PizzaBuilder /></ProtectedUserRoute>
          </UserLayout>
        }
      />
      <Route
        path="/order-summary"
        element={
          <UserLayout>
            <ProtectedUserRoute><OrderSummary /></ProtectedUserRoute>
          </UserLayout>
        }
      />
      <Route
        path="/orders"
        element={
          <UserLayout>
            <ProtectedUserRoute><OrderHistory /></ProtectedUserRoute>
          </UserLayout>
        }
      />

      {/* Admin routes - fully separate from user flow */}
      <Route path="/admin/login" element={<AdminLayout><AdminLogin /></AdminLayout>} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminLayout>
            <ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>
          </AdminLayout>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
