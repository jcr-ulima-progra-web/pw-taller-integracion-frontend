import { useEffect, useState } from 'react';
import adminService from '../../services/admin.service.js';

const AdminUsuarios = () => {

    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        adminService.listarUsuarios()
            .then((data) => {
                setUsuarios(data);
                setCargando(false);
            })
            .catch((err) => {
                setError(err.message);
                setCargando(false);
            });
    },[]);

    return (
        <div className="page">
            <header className="page-header">
                <h1>Usuarios</h1>
                <p className="muted-left">Listado de usuarios registrados y sus aciertos.</p>
            </header>

            {cargando && <div className="loader">Cargando usuarios...</div>}
            {error && <div className="mensaje error">{error}</div>}

            {!cargando && !error && (
                <div className="tabla-wrapper">
                    <table className="tabla">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th>Predicciones</th>
                                <th>Resueltas</th>
                                <th>Aciertos</th>
                                <th>%</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((u) => {
                                const pct =
                                    u.resueltas > 0
                                        ? Math.round((u.aciertos / u.resueltas) * 100)
                                        : null;
                                return (
                                    <tr key={u.id}>
                                        <td>{u.id}</td>
                                        <td>
                                            <strong>{u.nombre}</strong>
                                        </td>
                                        <td className="muted-cell">{u.correo}</td>
                                        <td>
                                            <span
                                                className={`badge ${u.rol === 'admin' ? 'etapa-final' : ''}`}
                                            >
                                                {u.rol}
                                            </span>
                                        </td>
                                        <td>{u.totalPredicciones}</td>
                                        <td>{u.resueltas}</td>
                                        <td>
                                            <strong>{u.aciertos}</strong>
                                        </td>
                                        <td>{pct === null ? '—' : `${pct}%`}</td>
                                    </tr>
                                );
                            })}
                            {usuarios.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="empty">
                                        No hay usuarios registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default AdminUsuarios