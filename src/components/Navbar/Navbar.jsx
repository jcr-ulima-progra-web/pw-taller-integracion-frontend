import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Navbar = () => {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">⚽ Mundial Predicciones</Link>
            <div className="nav-links">
                {usuario && (
                    <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                        Partidos
                    </NavLink>
                )}
                {usuario?.rol === 'admin' && (
                    <NavLink
                        to="/admin/usuarios"
                        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    >
                        Usuarios
                    </NavLink>
                )}
                {usuario ? (
                    <>
                        <span className="nav-user">
                            {usuario.nombre}
                            {usuario.rol === 'admin' && <span className="rol-tag">admin</span>}
                        </span>
                        <button onClick={handleLogout} className="btn btn-ghost">Salir</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-ghost">Ingresar</Link>
                        <Link to="/registro" className="btn">Registrarse</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
