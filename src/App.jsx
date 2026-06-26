import { Outlet } from 'react-router-dom';
import './App.css';
import Navbar from './components/NavBar/NavBar'

const App = () => (
    <>
        <Navbar />
        <main className="container">
            <Outlet />
        </main>
    </>
);

export default App;
