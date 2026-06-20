import { useEffect, useState } from 'react';
import prediccionService from '../../services/prediccion.service.js';
import partidoService from '../../services/partido.service.js';
import { useAuth } from '../../context/AuthContext.jsx';

const formatoPct = (n) => `${Math.round((n ?? 0) * 100)}%`;

const calcularAcierto = (pred, real) => {
    if (!pred || !real) return null;
    return (
        parseInt(pred.equipo1) === parseInt(real.equipo1) &&
        parseInt(pred.equipo2) === parseInt(real.equipo2)
    );
};

const PartidoCard = ({ partido, onSaved }) => {
    const { usuario } = useAuth();
    const esAdmin = usuario?.rol === 'admin';

    const [prediccion, setPrediccion] = useState(null);
    const [predEquipo1, setPredEquipo1] = useState('');
    const [predEquipo2, setPredEquipo2] = useState('');
    const [realEquipo1, setRealEquipo1] = useState('');
    const [realEquipo2, setRealEquipo2] = useState('');
    const [mensaje, setMensaje] = useState(null);

    useEffect(() => {
        if (esAdmin) return;
        prediccionService.obtenerParaPartido(partido.id).then((p) => {
            if (p) {
                setPrediccion(p);
                setPredEquipo1(p.marcadorPredicho.equipo1);
                setPredEquipo2(p.marcadorPredicho.equipo2);
            }
        });
    }, [partido.id, esAdmin]);

    useEffect(() => {
        if (partido.marcadorReal) {
            setRealEquipo1(partido.marcadorReal.equipo1);
            setRealEquipo2(partido.marcadorReal.equipo2);
        }
    }, [partido.marcadorReal]);

    const guardarPrediccion = async (e) => {
        e.preventDefault();
        setMensaje(null);
        try {
            const data = await prediccionService.guardar(
                partido.id,
                parseInt(predEquipo1),
                parseInt(predEquipo2)
            );
            if (data.success) {
                setPrediccion(data.prediccion);
                setMensaje({ tipo: 'ok', texto: 'Predicción guardada.' });
                onSaved?.();
            }
        } catch (err) {
            setMensaje({ tipo: 'error', texto: err.response?.data?.message || 'Error.' });
        }
    };

    const guardarMarcadorReal = async (e) => {
        e.preventDefault();
        setMensaje(null);
        try {
            const data = await partidoService.setMarcadorReal(
                partido.id,
                parseInt(realEquipo1),
                parseInt(realEquipo2)
            );
            if (data.success) {
                setMensaje({ tipo: 'ok', texto: 'Marcador real registrado.' });
                onSaved?.();
            }
        } catch (err) {
            setMensaje({ tipo: 'error', texto: err.response?.data?.message || 'Error.' });
        }
    };

    const real = partido.marcadorReal;
    const pred = prediccion?.marcadorPredicho;
    const acerto = calcularAcierto(pred, real);

    return (
        <article className="partido-card">
            <header className="partido-header">
                <span className={`badge etapa-${partido.etapa.toLowerCase()}`}>{partido.etapa}</span>
                {partido.fecha && <span className="fecha">{partido.fecha}</span>}
            </header>

            <div className="versus">
                <div className="equipo">
                    <strong>{partido.equipo1}</strong>
                </div>
                <span className="vs">vs</span>
                <div className="equipo">
                    <strong>{partido.equipo2}</strong>
                </div>
            </div>

            <div className="probabilidades">
                <div className="prob">
                    <span className="prob-label">Victoria {partido.equipo1}</span>
                    <span className="prob-value">{formatoPct(partido.probabilidades?.victoria)}</span>
                </div>
                <div className="prob">
                    <span className="prob-label">Empate</span>
                    <span className="prob-value">{formatoPct(partido.probabilidades?.empate)}</span>
                </div>
                <div className="prob">
                    <span className="prob-label">Victoria {partido.equipo2}</span>
                    <span className="prob-value">{formatoPct(partido.probabilidades?.derrota)}</span>
                </div>
            </div>

            {real && (esAdmin || prediccion) && (
                <div className="marcador-real">
                    <span className="marcador-label">Resultado real</span>
                    <span className="marcador">
                        {real.equipo1} - {real.equipo2}
                    </span>
                </div>
            )}

            {!esAdmin && !prediccion && real && (
                <div className="resultado pendiente">
                    Registra tu predicción para ver el resultado real.
                </div>
            )}

            {!esAdmin && (
                <form className="form-inline" onSubmit={guardarPrediccion}>
                    <label>Mi predicción:</label>
                    <input
                        type="number"
                        min="0"
                        value={predEquipo1}
                        onChange={(e) => setPredEquipo1(e.target.value)}
                        placeholder="0"
                        required
                    />
                    <span>-</span>
                    <input
                        type="number"
                        min="0"
                        value={predEquipo2}
                        onChange={(e) => setPredEquipo2(e.target.value)}
                        placeholder="0"
                        required
                    />
                    <button type="submit" className="btn btn-sm">
                        {prediccion ? 'Actualizar' : 'Guardar'}
                    </button>
                </form>
            )}

            {!esAdmin && prediccion && real && (
                <div className={`resultado ${acerto ? 'acierto' : 'fallo'}`}>
                    {acerto ? '✓ ¡Acertaste!' : '✗ No acertaste'}
                </div>
            )}
            {!esAdmin && prediccion && !real && (
                <div className="resultado pendiente">
                    Predicción registrada: {pred.equipo1} - {pred.equipo2} (esperando resultado)
                </div>
            )}

            {esAdmin && (
                <form className="form-inline marcador-form" onSubmit={guardarMarcadorReal}>
                    <label>{real ? 'Editar marcador real:' : 'Marcador real:'}</label>
                    <input
                        type="number"
                        min="0"
                        value={realEquipo1}
                        onChange={(e) => setRealEquipo1(e.target.value)}
                        placeholder="0"
                        required
                    />
                    <span>-</span>
                    <input
                        type="number"
                        min="0"
                        value={realEquipo2}
                        onChange={(e) => setRealEquipo2(e.target.value)}
                        placeholder="0"
                        required
                    />
                    <button type="submit" className="btn btn-sm btn-secondary">
                        {real ? 'Actualizar' : 'Registrar'}
                    </button>
                </form>
            )}

            {mensaje && <div className={`mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>}
        </article>
    );
};

export default PartidoCard;
