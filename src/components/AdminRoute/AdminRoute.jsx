import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const AdminRoute = ({ children }) => {
    const { usuario, cargando } = useAuth();
    if (cargando) return <div className="loader">Cargando...</div>;
    if (!usuario) return <Navigate to="/login" replace />;
    if (usuario.rol !== 'admin') return <Navigate to="/" replace />;
    return children;
};

export default AdminRoute;
