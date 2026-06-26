import api from './api.js';

const listarUsuarios = async () => {
    const { data } = await api.get('/auth/usuario');
    return data;
};

export default { listarUsuarios };