import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/hooks/useAuth';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, userProfile } = useAuth();

  // If user is not logged in
  if (!user) {
    return <Navigate to='/login' replace />;
  }

  // If route is admin-only and user isn't admin
  if (adminOnly && !userProfile?.is_admin) {
    return <Navigate to='/' replace />;
  }

  // Allow access
  return children;
}
