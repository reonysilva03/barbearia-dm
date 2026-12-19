import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/public/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

function AdminPlaceholder() {
    const { user, logout } = useAuth();
    return (
        <div className="min-h-screen bg-dm-black text-white flex items-center justify-center p-6">
            <div className="bg-dm-surface border border-dm-border rounded-2xl p-8 max-w-md w-full text-center">
                <h1 className="font-display text-2xl text-dm-gold font-bold">PAINEL BARBEARIA-DM</h1>
                <p className="text-dm-muted mt-2 text-sm">
                    Logado como <strong className="text-white">{user?.name}</strong> ({user?.role_label})
                </p>
                <button
                    onClick={logout}
                    className="mt-6 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-sm font-medium cursor-pointer"
                >
                    Sair
                </button>
            </div>
        </div>
    );
}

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
                                <AdminPlaceholder />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

const rootElement = document.getElementById('root');
if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
}