import { Link } from 'react-router-dom'

const Login = () => {
    return (
        <div className="auth-page">
            <form className="auth-form">
                <h2>Ingresar</h2>
                <label>
                    Correo
                    <input
                        type="email"
                        required
                     />
                </label>
                <label>
                    Password
                    <input 
                        type="password"
                        required
                    />
                </label>
                <button type="submit" className="btn">
                    Ingresar
                </button>
                <p className="muted">
                    ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
                </p>
            </form>
        </div>
    )
}

export default Login 