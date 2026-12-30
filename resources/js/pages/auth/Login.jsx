import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Scissors, Lock, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (user && (user.role === 'admin' || user.role === 'barber')) {
        return <Navigate to="/admin" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const loggedUser = await login(email, password);
            if (loggedUser.role === 'admin' || loggedUser.role === 'barber') {
                navigate('/admin', { replace: true });
            } else {
                setError('Acesso restrito à equipe da barbearia.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erro ao fazer login.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-dm-black flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-dm-surface border border-dm-border rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-dm-gold/10 border border-dm-gold/40 flex items-center justify-center">
                        <Scissors className="w-6 h-6 text-dm-gold" />
                    </div>
                    <h1 className="font-display text-2xl font-bold text-dm-gold tracking-wider">
                        BARBEARIA-DM
                    </h1>
                    <p className="text-dm-muted text-sm mt-1">
                        Acesso restrito à equipe
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-dm-muted mb-1">E-mail</label>
                        <div className="relative">
                            <Mail className="w-4 h-4 text-dm-muted absolute left-3 top-3.5" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@barbeariadm.com"
                                className="w-full bg-dm-black border border-dm-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-dm-muted mb-1">Senha</label>
                        <div className="relative">
                            <Lock className="w-4 h-4 text-dm-muted absolute left-3 top-3.5" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-dm-black border border-dm-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                    >
                        {submitting ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-sm text-dm-muted hover:text-dm-gold transition"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Voltar para o site
                    </Link>
                </div>
            </div>
        </div>
    );
}