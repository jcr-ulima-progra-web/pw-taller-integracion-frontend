import api from './api.js'

const listar = async () => {
    const { data } = await api.get('/partidos');
    return data;
}

const obtener = async (id) => {
    const {data} = await api.get(`/partidos/${id}`);
    return data;
}

export default { listar, obtener }