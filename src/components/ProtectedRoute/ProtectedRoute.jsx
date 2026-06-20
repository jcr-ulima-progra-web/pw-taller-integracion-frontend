import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const ProtectedRoute = ({ children }) => {
    const { usuario, cargando } = useAuth();
    if (cargando) return <div className="loader">Cargando...</div>;
    if (!usuario) return <Navigate to="/login" replace />;
    return children;
};

export default ProtectedRoute;
