import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, getPortalType } from '@/stores/authStore';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedPortal?: 'institution' | 'farmer' | 'both';
}

export const ProtectedRoute = ({ children, allowedPortal = 'both' }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userPortal = getPortalType(user?.role);
  
  if (allowedPortal !== 'both' && userPortal !== allowedPortal) {
    // Redirect to appropriate portal
    const redirectPath = userPortal === 'institution' ? '/institution' : '/farmer';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};
