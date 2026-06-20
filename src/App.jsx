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
