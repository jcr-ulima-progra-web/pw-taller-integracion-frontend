# Taller: Frontend de Mundial Predicciones

SPA en **Vite + React (JavaScript)** que consume el backend de `../backend`
(`http://localhost:3005`). Es una app donde los usuarios predicen los marcadores
de los partidos del mundial y luego ven si acertaron; un admin registra los
marcadores reales y revisa los aciertos de cada usuario.

Este repositorio es el **punto de partida del taller**. Ya vienen resueltos los
estilos (`App.css`) y el wrapper de red (`services/api.js`); tú vas a construir
los servicios, el contexto de autenticación, los componentes, las páginas y el
ruteo. Al terminar tendrás la app completa.

> 💡 La solución de referencia está en la rama `feat/complete`. Úsala solo para
> comparar cuando te atasques, no para copiar de entrada.

---

## Antes de empezar

### 1. Levanta el backend
La app no funciona sin el backend. En otra terminal:

```bash
cd ../backend
npm install
npm run dev      # debe quedar escuchando en http://localhost:3005
```

### 2. Levanta el frontend
```bash
npm install
npm run dev      # vite en http://localhost:5173
```

Al inicio solo verás un título de bienvenida (no hay rutas todavía). Eso es
normal: lo vamos a armar paso a paso.

### Scripts
```bash
npm run dev      # servidor de desarrollo (puerto 5173)
npm run build    # build de producción
npm run preview  # sirve el build
npm run lint     # eslint
```

---

## Qué ya está resuelto

| Archivo | Qué hace |
|---|---|
| `src/services/api.js` | Wrapper sobre `fetch` con interfaz `{ data }` estilo axios. Inyecta el token JWT automáticamente. **No lo edites.** |
| `src/App.css` | **Todos** los estilos del taller. Usa las clases que aparecen en los ejemplos. |
| `src/index.css` | Reset mínimo. |
| `src/App.jsx` | Layout base (Navbar + contenido). Lo completaremos con `<Outlet/>`. |
| `src/main.jsx` | Punto de entrada. Trae el router comentado como pista. |

### El contrato de `api.js`
Cada método devuelve `{ data }` (la respuesta ya parseada) y, ante un error HTTP,
lanza un `Error` con forma `err.response.status` / `err.response.data`. Así los
componentes leen mensajes con `err.response?.data?.message`.

```js
import api from './api.js';

const { data } = await api.get('/partido');         // GET
await api.post('/prediccion', { partidoId, ... });  // POST con body
await api.put(`/partido/${id}/marcador`, { ... });  // PUT
await api.delete(`/prediccion/${id}`);              // DELETE
```

El token se toma de `localStorage.token` en cada request, no tienes que pasarlo.

---

## El backend en una tabla

Estos son los endpoints que vas a consumir (base `http://localhost:3005`):

| Método | Ruta | Acceso | Para qué |
|---|---|---|---|
| POST | `/auth/registrar` | público | crear cuenta → `{ success, token, usuario }` |
| POST | `/auth/login` | público | iniciar sesión → `{ success, token, usuario }` |
| GET | `/auth/usuarios` | admin | listar usuarios con sus aciertos |
| GET | `/partido` | público | listar partidos |
| GET | `/partido/:id` | público | un partido |
| PUT | `/partido/:id/marcador` | admin | registrar marcador real |
| GET | `/prediccion` | auth | mis predicciones |
| GET | `/prediccion/partido/:id` | auth | mi predicción de un partido (404 si no existe) |
| POST | `/prediccion` | usuario | guardar/actualizar predicción |
| DELETE | `/prediccion/:id` | usuario | borrar predicción |

Un **partido** se ve aproximadamente así:

```json
{
  "id": 1,
  "etapa": "Grupos",
  "fecha": "2026-06-11",
  "equipo1": "Perú",
  "equipo2": "Brasil",
  "probabilidades": { "victoria": 0.25, "empate": 0.30, "derrota": 0.45 },
  "marcadorReal": { "equipo1": 1, "equipo2": 2 }
}
```

Una **predicción**: `{ id, partidoId, marcadorPredicho: { equipo1, equipo2 } }`.

---

## El plan del taller

Construiremos la app de abajo hacia arriba, en este orden:

1. **Servicios** — funciones que llaman a `api.js`.
2. **AuthContext** — sesión global (login, registro, logout).
3. **Layout y ruteo** — `App.jsx` + `main.jsx`.
4. **Login y Registro** — primeros componentes + páginas.
5. **Guards** — `ProtectedRoute` y `AdminRoute`.
6. **Navbar** — navegación según el rol.
7. **Partidos + Modal + PartidoCard** — el corazón de la app.
8. **AdminUsuarios** — tabla de aciertos para el admin.

Cada componente vive en su propia carpeta: `components/<Nombre>/<Nombre>.jsx`
(PascalCase). Las páginas (`pages/`) son wrappers finos. **Todas** las rutas se
definen en `main.jsx`, no en `App.jsx`.

---

## Paso 1 — Servicios

Crea `src/services/` con un archivo por dominio. Cada función llama a `api` y
devuelve `data`. Empieza por el más simple:

`src/services/auth.service.js`
```js
import api from './api.js';

const registrar = async (nombre, correo, password) => {
    const { data } = await api.post('/auth/registrar', { nombre, correo, password });
    return data;
};

const login = async (correo, password) => {
    const { data } = await api.post('/auth/login', { correo, password });
    return data;
};

export default { registrar, login };
```

`src/services/partido.service.js` → `listar()`, `obtener(id)` y
`setMarcadorReal(id, equipo1, equipo2)` (este último con `api.put`).

`src/services/prediccion.service.js` → `listarMias()`, `guardar(...)`,
`eliminar(id)` y un caso especial: cuando el usuario aún no predijo, el backend
responde **404**. Trátalo como "no hay predicción", no como error:

```js
const obtenerParaPartido = async (partidoId) => {
    try {
        const { data } = await api.get(`/prediccion/partido/${partidoId}`);
        return data;
    } catch (error) {
        if (error.response?.status === 404) return null;  // aún no predijo
        throw error;
    }
};
```

`src/services/admin.service.js` → `listarUsuarios()` que pega a `/auth/usuarios`.

> ✅ **Checkpoint:** ningún servicio importa React. Son funciones puras de red.

---

## Paso 2 — AuthContext

`src/context/AuthContext.jsx` guarda al `usuario` en estado global y persiste la
sesión en `localStorage`. Expone `useAuth()` con `login`, `registrar`, `logout`
y `cargando`.

```jsx
import { createContext, useContext, useEffect, useState } from 'react';
import authService from '../services/auth.service.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    // Al montar, recupera la sesión guardada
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
        return data;   // el componente decide qué hacer con success/message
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
```

> ⚠️ `cargando` evita parpadeos: mientras leemos `localStorage`, los guards no
> deben redirigir al login todavía. Ya volveremos a esto en el Paso 5.

---

## Paso 3 — Layout y ruteo

Completa `src/App.jsx` para que renderice las rutas hijas con `<Outlet/>`:

```jsx
import { Outlet } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar.jsx';
import './App.css';

const App = () => (
    <>
        <Navbar />
        <main className="container">
            <Outlet />
        </main>
    </>
);

export default App;
```

Y en `src/main.jsx` define el router (la pista ya está comentada en el archivo).
`App` es el layout y las páginas son sus `children`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RegistroPage from './pages/RegistroPage.jsx';
import PartidosPage from './pages/PartidosPage.jsx';
import AdminUsuariosPage from './pages/AdminUsuariosPage.jsx';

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
]);

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AuthProvider>
            <RouterProvider router={router} />
        </AuthProvider>
    </StrictMode>
);
```

> 🧠 Fíjate que `<AuthProvider>` envuelve a **todo** el `RouterProvider`: así
> cualquier ruta puede usar `useAuth()`.
>
> En este punto la app rompe porque las páginas y componentes aún no existen.
> Vamos a crearlos. Tip: comenta las rutas que todavía no tengas y descoméntalas
> a medida que avances.

---

## Paso 4 — Login y Registro

Los componentes de UI viven en `components/`, las rutas en `pages/`. El patrón
de formulario es siempre el mismo: estado por campo, `enviando` para deshabilitar
el botón, y manejo de error leyendo `err.response?.data?.message`.

`src/components/Login/Login.jsx`
```jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setEnviando(true);
        try {
            const data = await login(correo, password);
            if (data.success) navigate('/');
            else setError(data.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Error de conexión.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h2>Ingresar</h2>
                <label>
                    Correo
                    <input type="email" value={correo}
                        onChange={(e) => setCorreo(e.target.value)} required />
                </label>
                <label>
                    Password
                    <input type="password" value={password}
                        onChange={(e) => setPassword(e.target.value)} required />
                </label>
                {error && <div className="mensaje error">{error}</div>}
                <button type="submit" className="btn" disabled={enviando}>
                    {enviando ? 'Ingresando...' : 'Ingresar'}
                </button>
                <p className="muted">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
            </form>
        </div>
    );
};

export default Login;
```

La página que lo envuelve es **delgada**:

`src/pages/LoginPage.jsx`
```jsx
import Login from '../components/Login/Login.jsx';

const LoginPage = () => <Login />;

export default LoginPage;
```

`Registro` es casi idéntico pero agrega el campo `nombre` y llama a `registrar`.
Crea también su `RegistroPage.jsx`.

> ✅ **Checkpoint:** ya puedes registrarte e iniciar sesión. Revisa en DevTools →
> Application → Local Storage que aparezcan `token` y `usuario`.

---

## Paso 5 — Guards de ruta

Dos componentes que protegen rutas según la sesión. Respetan `cargando` para no
redirigir antes de saber si hay sesión.

`src/components/ProtectedRoute/ProtectedRoute.jsx`
```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const ProtectedRoute = ({ children }) => {
    const { usuario, cargando } = useAuth();
    if (cargando) return <div className="loader">Cargando...</div>;
    if (!usuario) return <Navigate to="/login" replace />;
    return children;
};

export default ProtectedRoute;
```

`AdminRoute` es igual pero además exige `usuario.rol === 'admin'`, y si no, manda
a `/`. Úsalos dentro de las páginas protegidas:

`src/pages/PartidosPage.jsx`
```jsx
import Partidos from '../components/Partidos/Partidos.jsx';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute.jsx';

const PartidosPage = () => (
    <ProtectedRoute>
        <Partidos />
    </ProtectedRoute>
);

export default PartidosPage;
```

`AdminUsuariosPage.jsx` hace lo mismo con `<AdminRoute>`.

---

## Paso 6 — Navbar

Muestra enlaces distintos según haya sesión y según el rol. El link "Usuarios"
solo aparece para admin.

```jsx
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Navbar = () => {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="brand">⚽ Mundial Predicciones</Link>
            <div className="nav-links">
                {usuario && (
                    <NavLink to="/" end className={({ isActive }) =>
                        `nav-link${isActive ? ' active' : ''}`}>Partidos</NavLink>
                )}
                {usuario?.rol === 'admin' && (
                    <NavLink to="/admin/usuarios" className={({ isActive }) =>
                        `nav-link${isActive ? ' active' : ''}`}>Usuarios</NavLink>
                )}
                {usuario ? (
                    <>
                        <span className="nav-user">{usuario.nombre}</span>
                        <button onClick={handleLogout} className="btn btn-ghost">Salir</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-ghost">Ingresar</Link>
                        <Link to="/registro" className="btn">Registrarse</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
```

---

## Paso 7 — Partidos, Modal y PartidoCard

Es la pantalla principal. La lógica clave: **el rol cambia lo que se ve**.

- **Usuario normal:** ve sus predicciones, registra una por partido y descubre si
  acertó. El marcador real permanece **oculto hasta que predice**.
- **Admin:** no predice; en su lugar registra el marcador real. Por eso se ocultan
  las columnas *Predicción* y *Estado*.

### Modal (reutilizable)
`src/components/Modal/Modal.jsx` — cierra con Escape o clic en el fondo, y bloquea
el scroll del body mientras está abierto.

```jsx
import { useEffect } from 'react';

const Modal = ({ open, onClose, children, title }) => {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && onClose?.();
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <header className="modal-header">
                    <h3>{title}</h3>
                    <button className="modal-close" onClick={onClose} aria-label="Cerrar">×</button>
                </header>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
```

### Partidos (la tabla)
`Partidos.jsx` carga los partidos y —solo si **no** es admin— también sus
predicciones. Indexar las predicciones por `partidoId` con un `Map` te evita
buscar en un array dentro del render:

```jsx
const cargar = async () => {
    const partidosData = await partidoService.listar();
    setPartidos(partidosData);
    if (!esAdmin) {
        const preds = await prediccionService.listarMias();
        setPredicciones(preds);
    }
    setCargando(false);
};

const prediccionPorPartido = useMemo(() => {
    const map = new Map();
    for (const p of predicciones) map.set(p.partidoId, p);
    return map;
}, [predicciones]);
```

Para saber si alguien acertó, compara predicción vs marcador real:

```js
const calcularAcierto = (pred, real) => {
    if (!pred || !real) return null;   // null = aún no hay con qué comparar
    return parseInt(pred.equipo1) === parseInt(real.equipo1)
        && parseInt(pred.equipo2) === parseInt(real.equipo2);
};
```

En la tabla, las columnas *Predicción* y *Estado* van condicionadas a `!esAdmin`,
y el marcador real se muestra solo si `esAdmin || pred` (de lo contrario, "oculto").
Al hacer clic en "Editar" se guarda el partido en `partidoActivo` y se abre el
`<Modal>` con un `<PartidoCard>` adentro. El `PartidoCard` recibe un callback
`onSaved` para refrescar la tabla tras guardar.

Revisa la versión completa en `feat/complete` (`src/components/Partidos/Partidos.jsx`)
para el JSX de la tabla y los filtros por etapa.

### PartidoCard (el formulario dentro del modal)
Aquí ocurren las dos acciones según el rol. Para un usuario: cargar su predicción
existente (recuerda el 404 → `null`) y permitir guardarla/actualizarla.

```jsx
useEffect(() => {
    if (esAdmin) return;  // el admin no tiene predicción propia
    prediccionService.obtenerParaPartido(partido.id).then((p) => {
        if (p) {
            setPrediccion(p);
            setPredEquipo1(p.marcadorPredicho.equipo1);
            setPredEquipo2(p.marcadorPredicho.equipo2);
        }
    });
}, [partido.id, esAdmin]);

const guardarPrediccion = async (e) => {
    e.preventDefault();
    const data = await prediccionService.guardar(
        partido.id, parseInt(predEquipo1), parseInt(predEquipo2)
    );
    if (data.success) {
        setPrediccion(data.prediccion);
        onSaved?.();   // refresca la tabla del padre
    }
};
```

El admin, en cambio, envía el marcador real con
`partidoService.setMarcadorReal(partido.id, ...)`. El JSX muestra un formulario u
otro según `esAdmin`, y el resultado real solo se revela al usuario cuando ya
predijo. Toma el componente completo de `feat/complete`.

> ✅ **Checkpoint:** entra como usuario normal, predice un marcador y cierra el
> modal: la fila debe actualizarse. Luego entra como admin, registra el marcador
> real, vuelve como usuario y verás "✓ Acertó" o "✗ Falló".

---

## Paso 8 — AdminUsuarios

Tabla con el desempeño de cada usuario. Pega a `/auth/usuarios` (solo admin) y
calcula el porcentaje de aciertos en el render:

```jsx
useEffect(() => {
    adminService.listarUsuarios()
        .then(setUsuarios)
        .catch((err) => setError(err.response?.data?.message || 'Error al cargar usuarios.'))
        .finally(() => setCargando(false));
}, []);

// dentro del map de cada usuario:
const pct = u.resueltas > 0 ? Math.round((u.aciertos / u.resueltas) * 100) : null;
```

Renderiza una `<table className="tabla">` con nombre, correo, rol, total de
predicciones, resueltas, aciertos y `%`. Versión completa en `feat/complete`.

---

## Estructura final

```
src/
├── main.jsx                          # router + AuthProvider + RouterProvider
├── App.jsx                           # layout (Navbar + <Outlet/>)
├── App.css                           # TODOS los estilos (ya provisto)
├── index.css                         # reset mínimo (ya provisto)
├── context/
│   └── AuthContext.jsx               # useAuth(), login/registrar/logout
├── services/                         # capa de red
│   ├── api.js                        # wrapper fetch (ya provisto)
│   ├── auth.service.js
│   ├── partido.service.js
│   ├── prediccion.service.js
│   └── admin.service.js
├── pages/                            # wrappers finos de ruta
│   ├── LoginPage.jsx
│   ├── RegistroPage.jsx
│   ├── PartidosPage.jsx              # <ProtectedRoute>
│   └── AdminUsuariosPage.jsx         # <AdminRoute>
└── components/                       # un folder por componente
    ├── Navbar/Navbar.jsx
    ├── Modal/Modal.jsx
    ├── PartidoCard/PartidoCard.jsx
    ├── ProtectedRoute/ProtectedRoute.jsx
    ├── AdminRoute/AdminRoute.jsx
    ├── Login/Login.jsx
    ├── Registro/Registro.jsx
    ├── Partidos/Partidos.jsx
    └── AdminUsuarios/AdminUsuarios.jsx
```

### Convenciones (no las rompas)
- **Las rutas se definen en `main.jsx`**, no en `App.jsx`. `App.jsx` es solo el
  layout compartido.
- **`pages/` son wrappers finos:** importan un componente de `components/` y lo
  renderizan (envuelto en `<ProtectedRoute>`/`<AdminRoute>` si aplica). Sin lógica.
- **Cada componente en su carpeta** `components/<Nombre>/<Nombre>.jsx` (PascalCase).
- **Todos los estilos en `App.css`** — no crees archivos `.css` por componente.
  Reutiliza las clases que aparecen en los ejemplos.
- Imports desde `components/<X>/X.jsx`: a `services`/`context` suben dos niveles
  (`../../`); a otros componentes, uno (`../Modal/Modal.jsx`).
- `baseURL` está fija en `api.js` → `http://localhost:3005`. Si cambias el puerto
  del backend, edítala ahí.

---

## Si te atascas
1. Revisa la consola del navegador y la pestaña Network.
2. Confirma que el backend está corriendo en `:3005` y que hay token en
   Local Storage.
3. Compara tu archivo con su versión en la rama `feat/complete`:
   ```bash
   git show feat/complete:src/components/Partidos/Partidos.jsx
   ```
