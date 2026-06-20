import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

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

const router = {}

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AuthProvider>
            <RouterProvider router={router} />
        </AuthProvider>
    </StrictMode>
);
