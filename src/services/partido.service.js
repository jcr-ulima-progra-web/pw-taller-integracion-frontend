import api from './api.js';

const listar = async () => {
    const { data } = await api.get('/partido');
    return data;
};

const obtener = async (id) => {
    const { data } = await api.get(`/partido/${id}`);
    return data;
};

const setMarcadorReal = async (id, equipo1, equipo2) => {
    const { data } = await api.put(`/partido/${id}/marcador`, { equipo1, equipo2 });
    return data;
};

export default { listar, obtener, setMarcadorReal };
