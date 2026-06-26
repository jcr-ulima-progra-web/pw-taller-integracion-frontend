import api from './api.js'

const login = async (correo, password) => {
    const { data } = await api.post('/auth/login', { correo, password});
    return data;
}

const registrar = async (nombre, correo, password) => {
    const { data } = await api.post('/auth/registrar', { nombre, correo, password});
    return data;
}

export default { login, registrar }