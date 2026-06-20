import { createContext, useContext, useEffect, useState } from 'react';
import authService from '../services/auth.service.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const u = localStorage.getItem('usuario');
        if (u) setUsuario(JSON.parse(u));
        setCargando(false);
    }, []);

    const guardarSesion = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        setUsuario(data.usuario);
    };

    const login = async (correo, password) => {
        const data = await authService.login(correo, password);
        if (data.success) guardarSesion(data);
        return data;
    };

    const registrar = async (nombre, correo, password) => {
        const data = await authService.registrar(nombre, correo, password);
        if (data.success) guardarSesion(data);
        return data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        setUsuario(null);
    };

    return (
        <AuthContext.Provider value={{ usuario, cargando, login, registrar, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
