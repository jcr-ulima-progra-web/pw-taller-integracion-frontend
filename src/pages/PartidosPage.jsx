import Partidos from '../components/Partidos/Partidos.jsx';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute.jsx';

const PartidosPage = () => (
    <ProtectedRoute>
        <Partidos />
    </ProtectedRoute>
);

export default PartidosPage;
