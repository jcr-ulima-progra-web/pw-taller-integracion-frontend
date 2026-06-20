import api from './api.js';

const listarMias = async () => {
    const { data } = await api.get('/prediccion');
    return data;
};

const obtenerParaPartido = async (partidoId) => {
    try {
        const { data } = await api.get(`/prediccion/partido/${partidoId}`);
        return data;
    } catch (error) {
        if (error.response?.status === 404) return null;
        throw error;
    }
};

const guardar = async (partidoId, equipo1, equipo2) => {
    const { data } = await api.post('/prediccion', { partidoId, equipo1, equipo2 });
    return data;
};

const eliminar = async (id) => {
    const { data } = await api.delete(`/prediccion/${id}`);
    return data;
};

export default { listarMias, obtenerParaPartido, guardar, eliminar };
