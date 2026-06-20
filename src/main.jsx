import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import PartidosPage from './pages/PartidosPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegistroPage from './pages/RegistroPage.jsx';

import './index.css';
import App from './App.jsx';

/*
const router = createBrowserRouter([
    {
        element: <App />,
        children: [
            { path: '/', element: <PartidosPage /> },
            { path: '/login', element: <LoginPage /> },
            { path: '/registro', element: <RegistroPage /> },
            { path: '/admin/usuarios', element: <AdminUsuariosPage /> }
        ]
    }
]);*/


const router = createBrowserRouter([
    {
        element: <App />,
        children: [
            { path: '/', element: <PartidosPage /> },
            { path: '/login', element: <LoginPage /> },
            { path: '/registro', element: <RegistroPage /> },
        ]
    }
]);


createRoot(document.getElementById('root')).render(
    <StrictMode>
            <RouterProvider router={router} />
    </StrictMode>
);
