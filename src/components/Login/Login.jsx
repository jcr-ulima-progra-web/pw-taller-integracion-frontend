import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setEnviando(true);
        try {
            const data = await login(correo, password);
            if (data.success) navigate('/');
            else setError(data.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Error de conexión.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h2>Ingresar</h2>
                <label>
                    Correo
                    <input
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                    />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </label>
                {error && <div className="mensaje error">{error}</div>}
                <button type="submit" className="btn" disabled={enviando}>
                    {enviando ? 'Ingresando...' : 'Ingresar'}
                </button>
                <p className="muted">
                    ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
                </p>
            </form>
        </div>
    );
};

export default Login;
