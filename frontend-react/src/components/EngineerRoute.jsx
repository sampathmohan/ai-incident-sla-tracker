import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function EngineerRoute({ children }) {
  const { isEngineer } = useAuth();
  if (!isEngineer) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
