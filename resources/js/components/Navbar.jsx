import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Menu, X, Calendar, User, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar({ businessName = 'BARBEARIA-DM' }) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);

    const isStaff = user && (user.role === 'admin' || user.role === 'barber');

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-dm-black/90 backdrop-blur-md border-b border-dm-border">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-dm-gold/10 border border-dm-gold/40 flex items-center justify-center">
                        <Scissors className="w-5 h-5 text-dm-gold" />
                    </div>
                    <span className="font-display text-lg font-bold tracking-wider text-dm-gold">
                        {businessName}
                    </span>
                </Link>

                <nav className="hidden md:flex items-center gap-8 text-sm text-dm-muted">
                    <a href="/#inicio" className="hover:text-dm-gold transition">Início</a>
                    <a href="/#servicos" className="hover:text-dm-gold transition">Serviços</a>
                    <a href="/#portfolio" className="hover:text-dm-gold transition">Portfólio</a>
                    <a href="/#equipe" className="hover:text-dm-gold transition">Equipe</a>
                    <a href="/#horarios" className="hover:text-dm-gold transition">Horários</a>
                    <a href="/#contato" className="hover:text-dm-gold transition">Contato</a>
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    {isStaff ? (
                        <Link
                            to="/admin"
                            className="px-4 py-2 rounded-lg border border-dm-border hover:border-dm-gold text-sm text-white flex items-center gap-2 transition"
                        >
                            <User className="w-4 h-4 text-dm-gold" />
                            Painel
                        </Link>
                    ) : (
                        <Link
                            to="/login"
                            className="px-4 py-2 rounded-lg border border-dm-border hover:border-dm-gold text-sm text-dm-muted hover:text-white flex items-center gap-2 transition"
                        >
                            <Lock className="w-4 h-4 text-dm-gold" />
                            Área da Equipe
                        </Link>
                    )}

                    <Link
                        to="/agendar"
                        className="px-5 py-2.5 rounded-lg bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-sm flex items-center gap-2 transition"
                    >
                        <Calendar className="w-4 h-4" />
                        Agendar
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="md:hidden text-dm-gold p-2 cursor-pointer"
                    aria-label={open ? 'Fechar menu' : 'Abrir menu'}
                    aria-expanded={open}
                >
                    {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {open && (
                <div className="md:hidden bg-dm-surface border-b border-dm-border px-6 py-4 space-y-3">
                    <a href="/#inicio" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Início</a>
                    <a href="/#servicos" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Serviços</a>
                    <a href="/#portfolio" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Portfólio</a>
                    <a href="/#equipe" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Equipe</a>
                    <a href="/#horarios" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Horários</a>
                    <a href="/#contato" onClick={() => setOpen(false)} className="block text-sm text-dm-muted hover:text-dm-gold">Contato</a>
                    <div className="pt-3 border-t border-dm-border flex flex-col gap-2">
                        <Link
                            to={isStaff ? '/admin' : '/login'}
                            onClick={() => setOpen(false)}
                            className="w-full text-center py-2 rounded-lg border border-dm-border text-sm text-white"
                        >
                            {isStaff ? 'Acessar Painel' : 'Área da Equipe'}
                        </Link>
                        <Link
                            to="/agendar"
                            onClick={() => setOpen(false)}
                            className="w-full text-center py-2.5 rounded-lg bg-dm-gold text-dm-black font-semibold text-sm"
                        >
                            Agendar Horário
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}