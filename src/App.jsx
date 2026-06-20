import { Outlet } from 'react-router-dom';
import './App.css';

const App = () => (
    <>
        <main className="container">
            <Outlet />
        </main>
    </>
);

export default App;
