import { Link } from 'react-router-dom'

const Registro = () => {
    return (
        <div className="auth-page">
            <form class="auth-form">
                <h2>Registro</h2>
                <label>
                    Name
                    <input 
                        type="text"
                        required
                    />
                </label>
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
                    Crear cuenta
                </button>
                <p className="muted">
                    ¿Ya tienes cuenta? <Link to="/login">Ingresa</Link>
                </p>
            </form>
        </div>
    )

}

export default Registro