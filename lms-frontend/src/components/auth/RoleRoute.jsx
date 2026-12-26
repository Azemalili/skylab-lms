import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';

export default function RoleRoute({ roles, children }) {
  const role = useAuthStore((state) => state.activeContext?.role);
  if (!role || !roles.includes(role)) {
    return <Navigate to="/overview" replace />;
  }
  return children;
}
