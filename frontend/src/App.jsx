import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Inicio from './pages/Inicio';
import Clientes from './pages/Clientes';
import Agendamentos from './pages/Agendamentos';

function App() {
    const [token, setToken] = useState(() => {
        return localStorage.getItem('token');
    });

    return (
        <Routes>
            <Route
                path="/"
                element={
                    token
                        ? <Navigate to="/inicio" />
                        : <Login onLogin={setToken} />
                }
            />

            <Route
                path="/inicio"
                element={
                    token
                        ? <Inicio />
                        : <Navigate to="/" />
                }
            />

            <Route 
                path="/clientes"
                element={
                    token
                        ? <Clientes />
                        : <Navigate to="/" />
                }
            />

            <Route 
                path="/agendamentos"
                element={
                    token
                        ? <Agendamentos />
                        : <Navigate to="/" />
                }
            />
        </Routes>
    );
}

export default App;
