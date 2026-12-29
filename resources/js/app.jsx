import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/public/Home';
import Booking from './pages/public/Booking';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cadastro" element={<Register />} />
                    <Route
                        path="/admin/*"
                        element={
                            <ProtectedRoute allowedRoles={['admin', 'barber']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/agendar" element={<Booking />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

const rootElement = document.getElementById('root');
if (rootElement) {
    if (!window.__dmRoot) {
        window.__dmRoot = createRoot(rootElement);
    }
    window.__dmRoot.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
}