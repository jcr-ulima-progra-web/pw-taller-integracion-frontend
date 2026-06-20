import {useState, useEffect} from 'react'

import partidoService from "../../services/partido.service.js"

const formatoPct = (n) => `${Math.round((n ?? 0) * 100)}%`;

const Partidos = () => {

    const [partidos, setPartidos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargar = async () => {
        const partidosData = await partidoService.listar();
        setPartidos(partidosData);
        setCargando(false);
    }

    useEffect(() => {
        cargar();
    }, [])

    return (
        <div className="page">
            <header className="page-header">
                <h1>Partidos del Mundial</h1>
                <div className="filtros">
                </div>
            </header>
            {
                cargando ? (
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
                                    <th>Predicción</th>
                                    <th>Marcador Real</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    partidos.map((p) => {
                                        return (
                                            <tr key={p.id}>
                                                <td>
                                                    {p.etapa}
                                                </td>
                                                <td>
                                                    {p.fecha}
                                                </td>
                                                <td>
                                                    <strong>{p.equipo1}</strong> vs <strong>{p.equipo2}</strong>
                                                </td>
                                                <td className="prob-cell">
                                                    <span title={`Victoria ${p.equipo1}`}>
                                                        {formatoPct(p.probabilidades?.victoria)}
                                                    </span>
                                                    <span className="sep">.</span>
                                                    <span title={`Victoria ${p.equipo2}`}>
                                                        {formatoPct(p.probabilidades?.derrota)}
                                                    </span>
                                                </td>
                                                <td>
                                                    0-0
                                                </td>
                                                <td>
                                                    Pendiente
                                                </td>
                                                <td>
                                                    Pendiente
                                                </td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>                        
                            </table>

                    </div>
                )
            }

        </div>
    )
}

export default Partidos