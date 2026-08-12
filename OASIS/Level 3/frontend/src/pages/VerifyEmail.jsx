import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import userApi from '../api/axios';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    userApi
      .get(`/auth/verify-email/${token}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      });
  }, [token]);

  return (
    <div className="page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div className="logo">🍕</div>
        {status === 'verifying' && <p>Verifying your email...</p>}
        {status === 'success' && (
          <>
            <div className="alert alert-success">{message}</div>
            <Link className="btn btn-primary btn-block" to="/login">Go to Login</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="alert alert-error">{message}</div>
            <Link className="btn btn-outline btn-block" to="/register">Back to Sign Up</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
