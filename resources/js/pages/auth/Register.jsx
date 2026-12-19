import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scissors } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await register(form);
            navigate('/');
        } catch (err) {
            const errors = err.response?.data?.errors;
            const firstError = errors ? Object.values(errors)[0][0] : err.response?.data?.message;
            setError(firstError || 'Erro ao criar conta.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-dm-black flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-dm-surface border border-dm-border rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-6">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-dm-gold/10 border border-dm-gold/40 flex items-center justify-center">
                        <Scissors className="w-6 h-6 text-dm-gold" />
                    </div>
                    <h1 className="font-display text-2xl font-bold text-dm-gold tracking-wider">
                        CRIAR CONTA
                    </h1>
                    <p className="text-dm-muted text-sm mt-1">BARBEARIA-DM</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <input
                        type="text"
                        required
                        placeholder="Nome completo"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full bg-dm-black border border-dm-border rounded-lg px-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                    />
                    <input
                        type="email"
                        required
                        placeholder="E-mail"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full bg-dm-black border border-dm-border rounded-lg px-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                    />
                    <input
                        type="text"
                        required
                        placeholder="Telefone / WhatsApp"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full bg-dm-black border border-dm-border rounded-lg px-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                    />
                    <input
                        type="password"
                        required
                        placeholder="Senha (mín. 6 caracteres)"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="w-full bg-dm-black border border-dm-border rounded-lg px-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                    />
                    <input
                        type="password"
                        required
                        placeholder="Confirmar senha"
                        value={form.password_confirmation}
                        onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                        className="w-full bg-dm-black border border-dm-border rounded-lg px-4 py-2.5 text-sm text-white focus:border-dm-gold focus:outline-none"
                    />

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                    >
                        {submitting ? 'Cadastrando...' : 'Criar Conta'}
                    </button>
                </form>

                <p className="text-center text-sm text-dm-muted mt-6">
                    Já possui conta?{' '}
                    <Link to="/login" className="text-dm-gold hover:underline">
                        Entrar
                    </Link>
                </p>
            </div>
        </div>
    );
}