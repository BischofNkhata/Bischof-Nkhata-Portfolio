import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getToken } from '../utils/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getToken()));

  useEffect(() => {
    const syncAuthState = () => {
      setIsAuthenticated(Boolean(getToken()));
    };

    syncAuthState();
    const interval = window.setInterval(syncAuthState, 15_000);
    window.addEventListener('auth:logout', syncAuthState as EventListener);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('auth:logout', syncAuthState as EventListener);
    };
  }, []);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
