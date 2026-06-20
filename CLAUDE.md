# Frontend - Mundial Predicciones

SPA en Vite + React (JavaScript). Consume el backend de `../backend` (`http://localhost:3005`).

## Stack
- Vite 8
- React 19
- react-router-dom (createBrowserRouter)
- `fetch` nativo (no axios — ver `services/api.js`)

## Scripts
```bash
npm install
npm run dev      # vite (default 5173)
npm run build
npm run preview
npm run lint
```

## Estructura

Inspirada en https://github.com/otro34/prograweb-2025-2-deployment-front:

```
src/
├── main.jsx                          # createBrowserRouter + AuthProvider + RouterProvider
├── App.jsx                           # layout (Navbar + <Outlet/>)
├── App.css                           # TODOS los estilos van aquí
├── index.css                         # reset mínimo
├── context/
│   └── AuthContext.jsx               # useAuth(), login/registrar/logout, persiste en localStorage
├── services/                         # capa de red
│   ├── api.js                        # wrapper fetch con interfaz { data } estilo axios
│   ├── auth.service.js
│   ├── partido.service.js
│   ├── prediccion.service.js
│   └── admin.service.js
├── pages/                            # SOLO wrappers de ruta (delgados)
│   ├── LoginPage.jsx
│   ├── RegistroPage.jsx
│   ├── PartidosPage.jsx              # envuelve <ProtectedRoute>
│   └── AdminUsuariosPage.jsx         # envuelve <AdminRoute>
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

### Convenciones de estructura
- **Rutas se definen en `main.jsx`**, no en `App.jsx`. `App.jsx` es solo el layout compartido.
- **`pages/` son wrappers finos**: importan un componente de `components/` y lo renderizan (eventualmente envuelto en `<ProtectedRoute>` / `<AdminRoute>`). No contienen lógica.
- **Cada componente vive en su propia carpeta** `components/<Nombre>/<Nombre>.jsx`. Naming PascalCase para folder y archivo.
- **Todos los estilos en `App.css`** (no se crean archivos `.css` por componente). Usar nombres de clase descriptivos; ya hay variables CSS en `:root`.
- Imports relativos desde `components/<X>/X.jsx` suben dos niveles (`../../services/...`, `../../context/...`); a otros componentes suben uno (`../Modal/Modal.jsx`).

## Capa de servicios

`services/api.js` expone `{ get, post, put, delete }` usando `fetch` y devuelve `{ data }` (igual que axios para que los services no tengan que parsear). Los errores se rethrow con shape `{ response: { status, data } }` para que los componentes puedan leer `err.response?.data?.message`.

Token JWT se inyecta automáticamente desde `localStorage.token` en cada request.

`baseURL` está hardcodeada en `api.js` → `http://localhost:3005`. Si cambia el puerto del backend, editar ahí.

## Autenticación
- `AuthContext` guarda `usuario` y expone `login`, `registrar`, `logout`, `cargando`.
- Persiste `token` y `usuario` (sin password) en `localStorage` con claves `token` y `usuario`.
- `usuario.rol` (`'admin'` | `'usuario'`) controla qué se muestra:
  - Navbar: link "Usuarios" solo si admin.
  - `Partidos`: si admin, oculta columnas Predicción/Estado y no llama a `/prediccion`. El form del modal pasa a ser marcador real.
  - Si no es admin, el resultado real se oculta hasta que el usuario haya hecho su predicción.

`ProtectedRoute` redirige a `/login` si no hay sesión. `AdminRoute` redirige a `/` si no es admin.

## Rutas
| Path                | Página                  | Acceso  |
|---------------------|-------------------------|---------|
| `/`                 | PartidosPage            | auth    |
| `/login`            | LoginPage               | público |
| `/registro`         | RegistroPage            | público |
| `/admin/usuarios`   | AdminUsuariosPage       | admin   |

## Flujo de la app
1. Usuario entra → si no autenticado, redirige a `/login`.
2. Página principal lista partidos como **tabla**. Botón "Editar" abre `<Modal>` con `<PartidoCard>`.
3. Usuario normal: registra predicción → ve resultado real (si existe) → ve si acertó.
4. Admin: registra marcador real desde el mismo modal → puede entrar a `/admin/usuarios` para ver tabla de aciertos por usuario.

## Agregar un componente nuevo
1. Crear `src/components/MiCosa/MiCosa.jsx`.
2. Si es una página: crear `src/pages/MiCosaPage.jsx` que importa y renderiza el componente; agregar la ruta en `main.jsx`.
3. Estilos en `App.css` (no crear `MiCosa.css`).
