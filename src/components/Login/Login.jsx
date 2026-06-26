import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

const Login = () => {
    console.log(useAuth)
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
            if (data.success) {
                navigate('/');
            } else {
                setError(data.message || 'Error al iniciar sesión.');
            }
        } catch (err) {
            setError('Error Al iniciar sesión.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h2>Ingresar</h2>
                <label>
                    Correo
                    <input
                        type="email"
                        required 
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                     />
                </label>
                <label>
                    Password
                    <input 
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
    )
}

export default Login 