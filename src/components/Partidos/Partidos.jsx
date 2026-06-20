import { useEffect, useMemo, useState } from 'react';
import partidoService from '../../services/partido.service.js';
import prediccionService from '../../services/prediccion.service.js';
import PartidoCard from '../PartidoCard/PartidoCard.jsx';
import Modal from '../Modal/Modal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const ETAPAS = ['Grupos', '16vos', '8vos', '4tos', 'Semis', 'Final'];

const formatoPct = (n) => `${Math.round((n ?? 0) * 100)}%`;

const calcularAcierto = (pred, real) => {
    if (!pred || !real) return null;
    return (
        parseInt(pred.equipo1) === parseInt(real.equipo1) &&
        parseInt(pred.equipo2) === parseInt(real.equipo2)
    );
};

const Partidos = () => {
    const { usuario } = useAuth();
    const esAdmin = usuario?.rol === 'admin';

    const [partidos, setPartidos] = useState([]);
    const [predicciones, setPredicciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [filtro, setFiltro] = useState('Todas');
    const [partidoActivo, setPartidoActivo] = useState(null);

    const cargar = async () => {
        const partidosData = await partidoService.listar();
        setPartidos(partidosData);
        if (!esAdmin) {
            const preds = await prediccionService.listarMias();
            setPredicciones(preds);
        }
        setCargando(false);
    };

    useEffect(() => {
        cargar();
    }, [esAdmin]);

    const prediccionPorPartido = useMemo(() => {
        const map = new Map();
        for (const p of predicciones) map.set(p.partidoId, p);
        return map;
    }, [predicciones]);

    const visibles = filtro === 'Todas' ? partidos : partidos.filter((p) => p.etapa === filtro);

    const refresh = async () => {
        await cargar();
        if (partidoActivo) {
            const fresco = (await partidoService.listar()).find((p) => p.id === partidoActivo.id);
            if (fresco) setPartidoActivo(fresco);
        }
    };

    return (
        <div className="page">
            <header className="page-header">
                <h1>Partidos del Mundial</h1>
                <div className="filtros">
                    <button
                        className={`chip ${filtro === 'Todas' ? 'chip-active' : ''}`}
                        onClick={() => setFiltro('Todas')}
                    >
                        Todas
                    </button>
                    {ETAPAS.map((e) => (
                        <button
                            key={e}
                            className={`chip ${filtro === e ? 'chip-active' : ''}`}
                            onClick={() => setFiltro(e)}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            </header>

            {cargando ? (
                <div className="loader">Cargando partidos...</div>
            ) : (
                <div className="tabla-wrapper">
                    <table className="tabla">
                        <thead>
                            <tr>
                                <th>Etapa</th>
                                <th>Fecha</th>
                                <th>Partido</th>
                                <th>Probabilidades</th>
                                {!esAdmin && <th>Predicción</th>}
                                <th>Marcador real</th>
                                {!esAdmin && <th>Estado</th>}
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibles.map((p) => {
                                const pred = prediccionPorPartido.get(p.id);
                                const real = p.marcadorReal;
                                const acerto = calcularAcierto(pred?.marcadorPredicho, real);
                                return (
                                    <tr key={p.id}>
                                        <td>
                                            <span className={`badge etapa-${p.etapa.toLowerCase()}`}>
                                                {p.etapa}
                                            </span>
                                        </td>
                                        <td className="muted-cell">{p.fecha || '-'}</td>
                                        <td>
                                            <strong>{p.equipo1}</strong> vs <strong>{p.equipo2}</strong>
                                        </td>
                                        <td className="prob-cell">
                                            <span title={`Victoria ${p.equipo1}`}>
                                                {formatoPct(p.probabilidades?.victoria)}
                                            </span>
                                            <span className="sep">·</span>
                                            <span title="Empate">
                                                {formatoPct(p.probabilidades?.empate)}
                                            </span>
                                            <span className="sep">·</span>
                                            <span title={`Victoria ${p.equipo2}`}>
                                                {formatoPct(p.probabilidades?.derrota)}
                                            </span>
                                        </td>
                                        {!esAdmin && (
                                            <td>
                                                {pred ? (
                                                    <span className="score">
                                                        {pred.marcadorPredicho.equipo1} -{' '}
                                                        {pred.marcadorPredicho.equipo2}
                                                    </span>
                                                ) : (
                                                    <span className="muted-cell">—</span>
                                                )}
                                            </td>
                                        )}
                                        <td>
                                            {!real ? (
                                                <span className="muted-cell">pendiente</span>
                                            ) : esAdmin || pred ? (
                                                <span className="score score-real">
                                                    {real.equipo1} - {real.equipo2}
                                                </span>
                                            ) : (
                                                <span className="muted-cell">oculto</span>
                                            )}
                                        </td>
                                        {!esAdmin && (
                                            <td>
                                                {acerto === true && (
                                                    <span className="pill pill-ok">✓ Acertó</span>
                                                )}
                                                {acerto === false && (
                                                    <span className="pill pill-bad">✗ Falló</span>
                                                )}
                                                {acerto === null && (
                                                    <span className="muted-cell">—</span>
                                                )}
                                            </td>
                                        )}
                                        <td>
                                            <button
                                                className="btn btn-sm"
                                                onClick={() => setPartidoActivo(p)}
                                            >
                                                {esAdmin
                                                    ? real
                                                        ? 'Editar marcador'
                                                        : 'Registrar marcador'
                                                    : 'Editar'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visibles.length === 0 && (
                                <tr>
                                    <td colSpan={esAdmin ? 6 : 8} className="empty">
                                        No hay partidos para esta etapa.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                open={!!partidoActivo}
                onClose={() => setPartidoActivo(null)}
                title={
                    partidoActivo
                        ? `${partidoActivo.equipo1} vs ${partidoActivo.equipo2}`
                        : ''
                }
            >
                {partidoActivo && (
                    <PartidoCard partido={partidoActivo} onSaved={refresh} />
                )}
            </Modal>
        </div>
    );
};

export default Partidos;
