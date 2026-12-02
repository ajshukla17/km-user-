import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          backgroundColor: '#F0F4F0',
        }}
      >
        <div
          className="km-spinner"
          aria-label="Loading session"
          role="status"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            border: '3px solid #D5E2DA',
            borderTopColor: '#1B4332',
          }}
        />
        <p style={{ fontSize: '14px', color: '#555', fontWeight: 500 }}>
          Checking your session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
