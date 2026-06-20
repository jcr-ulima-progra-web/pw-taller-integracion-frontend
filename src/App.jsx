import { Outlet } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar.jsx';
import './App.css';

const App = () => (
    <>
        <Navbar />
        <main className="container">
            <h1>Bienvenido a la aplicación de gestión de partidos</h1>
        </main>
    </>
);

export default App;
