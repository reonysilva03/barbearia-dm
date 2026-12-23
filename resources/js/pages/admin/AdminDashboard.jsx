import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scissors, Users, Clock, Plus, Trash2, LogOut, Home, Save } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const [tab, setTab] = useState('services');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Serviços
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [serviceForm, setServiceForm] = useState({
        category_id: '',
        name: '',
        description: '',
        price: '',
        duration_minutes: 30,
    });

    // Barbeiros
    const [barbers, setBarbers] = useState([]);
    const [barberForm, setBarberForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        specialties: '',
        bio: '',
        experience_years: 1,
    });

    // Horários
    const [hours, setHours] = useState([]);

    const notify = (msg, isError = false) => {
        setMessage(isError ? '' : msg);
        setError(isError ? msg : '');
        setTimeout(() => {
            setMessage('');
            setError('');
        }, 4000);
    };

    const loadServices = async () => {
        const { data } = await api.get('/admin/services');
        setServices(data.services);
        setCategories(data.categories);
        if (data.categories.length > 0 && !serviceForm.category_id) {
            setServiceForm((prev) => ({ ...prev, category_id: data.categories[0].id }));
        }
    };

    const loadBarbers = async () => {
        const { data } = await api.get('/admin/barbers');
        setBarbers(data.barbers);
    };

    const loadHours = async () => {
        const { data } = await api.get('/admin/hours');
        setHours(data.hours);
    };

    useEffect(() => {
        loadServices();
        loadBarbers();
        loadHours();
    }, []);

    const handleCreateService = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/services', serviceForm);
            setServiceForm((prev) => ({ ...prev, name: '', description: '', price: '', duration_minutes: 30 }));
            await loadServices();
            notify('Serviço cadastrado com sucesso!');
        } catch (err) {
            notify(err.response?.data?.message || 'Erro ao cadastrar serviço.', true);
        }
    };

    const handleDeleteService = async (id) => {
        if (!confirm('Remover este serviço?')) return;
        await api.delete(`/admin/services/${id}`);
        await loadServices();
        notify('Serviço removido.');
    };

    const handleCreateBarber = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/barbers', barberForm);
            setBarberForm({
                name: '',
                email: '',
                phone: '',
                password: '',
                specialties: '',
                bio: '',
                experience_years: 1,
            });
            await loadBarbers();
            notify('Barbeiro cadastrado com sucesso!');
        } catch (err) {
            const errors = err.response?.data?.errors;
            const firstError = errors ? Object.values(errors)[0][0] : err.response?.data?.message;
            notify(firstError || 'Erro ao cadastrar barbeiro.', true);
        }
    };

    const handleDeleteBarber = async (id) => {
        if (!confirm('Remover este barbeiro?')) return;
        await api.delete(`/admin/barbers/${id}`);
        await loadBarbers();
        notify('Barbeiro removido.');
    };

    const handleHourChange = (index, field, value) => {
        const updated = [...hours];
        updated[index] = { ...updated[index], [field]: value };
        setHours(updated);
    };

    const handleSaveHours = async () => {
        try {
            await api.put('/admin/hours', { hours });
            notify('Horários atualizados com sucesso!');
        } catch {
            notify('Erro ao salvar horários.', true);
        }
    };

    return (
        <div className="min-h-screen bg-dm-black text-white">
           {/* TOPO */}
            <header className="bg-dm-surface border-b border-dm-border px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 shrink-0">
                    <Scissors className="w-5 h-5 text-dm-gold" />
                    <span className="font-display font-bold text-dm-gold tracking-wider text-sm sm:text-base whitespace-nowrap">
                        PAINEL BARBEARIA-DM
                    </span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                    <span className="hidden md:inline text-dm-muted">
                        {user?.name} ({user?.role_label})
                    </span>
                    <Link
                        to="/"
                        className="px-3 py-1.5 rounded-lg border border-dm-border hover:border-dm-gold text-dm-muted hover:text-white flex items-center gap-1.5 whitespace-nowrap transition"
                    >
                        <Home className="w-4 h-4" />
                        Ver Site
                    </Link>
                    <button
                        onClick={logout}
                        className="px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 hover:bg-red-600 hover:text-white flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        Sair
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-6">
                {/* ABAS */}
                <div className="flex flex-wrap gap-2 mb-6">
                    <button
                        onClick={() => setTab('services')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer transition ${
                            tab === 'services'
                                ? 'bg-dm-gold text-dm-black'
                                : 'bg-dm-surface border border-dm-border text-dm-muted hover:text-white'
                        }`}
                    >
                        <Scissors className="w-4 h-4" />
                        Serviços ({services.length})
                    </button>
                    <button
                        onClick={() => setTab('barbers')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer transition ${
                            tab === 'barbers'
                                ? 'bg-dm-gold text-dm-black'
                                : 'bg-dm-surface border border-dm-border text-dm-muted hover:text-white'
                        }`}
                    >
                        <Users className="w-4 h-4" />
                        Barbeiros ({barbers.length})
                    </button>
                    <button
                        onClick={() => setTab('hours')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer transition ${
                            tab === 'hours'
                                ? 'bg-dm-gold text-dm-black'
                                : 'bg-dm-surface border border-dm-border text-dm-muted hover:text-white'
                        }`}
                    >
                        <Clock className="w-4 h-4" />
                        Horários
                    </button>
                </div>

                {message && (
                    <div className="mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                        {message}
                    </div>
                )}
                {error && (
                    <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {/* ABA SERVIÇOS */}
                {tab === 'services' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <form
                            onSubmit={handleCreateService}
                            className="bg-dm-surface border border-dm-border rounded-2xl p-6 space-y-4 h-fit"
                        >
                            <h2 className="font-display text-lg font-bold text-dm-gold">Novo Serviço</h2>
                            <select
                                value={serviceForm.category_id}
                                onChange={(e) => setServiceForm({ ...serviceForm, category_id: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="text"
                                placeholder="Nome do serviço (ex: Corte Degradê)"
                                value={serviceForm.name}
                                onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            />
                            <textarea
                                placeholder="Descrição (opcional)"
                                rows="2"
                                value={serviceForm.description}
                                onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Preço (R$)"
                                    value={serviceForm.price}
                                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                                    className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Duração (min)"
                                    value={serviceForm.duration_minutes}
                                    onChange={(e) => setServiceForm({ ...serviceForm, duration_minutes: e.target.value })}
                                    className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-lg bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                Cadastrar Serviço
                            </button>
                        </form>

                        <div className="lg:col-span-2 bg-dm-surface border border-dm-border rounded-2xl p-6">
                            <h2 className="font-display text-lg font-bold text-dm-gold mb-4">
                                Serviços Cadastrados
                            </h2>
                            {services.length === 0 ? (
                                <p className="text-sm text-dm-muted">Nenhum serviço cadastrado ainda.</p>
                            ) : (
                                <div className="space-y-3">
                                    {services.map((s) => (
                                        <div
                                            key={s.id}
                                            className="flex items-center justify-between p-4 rounded-xl bg-dm-black border border-dm-border"
                                        >
                                            <div>
                                                <span className="text-xs text-dm-gold uppercase">{s.category_name}</span>
                                                <h3 className="font-semibold">{s.name}</h3>
                                                <p className="text-xs text-dm-muted">
                                                    R$ {Number(s.price).toFixed(2).replace('.', ',')} • {s.duration_minutes} min
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteService(s.id)}
                                                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                                                title="Remover"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ABA BARBEIROS */}
                {tab === 'barbers' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <form
                            onSubmit={handleCreateBarber}
                            className="bg-dm-surface border border-dm-border rounded-2xl p-6 space-y-3 h-fit"
                        >
                            <h2 className="font-display text-lg font-bold text-dm-gold">Novo Barbeiro</h2>
                            <input
                                type="text"
                                placeholder="Nome completo"
                                value={barberForm.name}
                                onChange={(e) => setBarberForm({ ...barberForm, name: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            />
                            <input
                                type="email"
                                placeholder="E-mail de acesso"
                                value={barberForm.email}
                                onChange={(e) => setBarberForm({ ...barberForm, email: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Telefone / WhatsApp"
                                value={barberForm.phone}
                                onChange={(e) => setBarberForm({ ...barberForm, phone: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            />
                            <input
                                type="password"
                                placeholder="Senha inicial (mín. 6 caracteres)"
                                value={barberForm.password}
                                onChange={(e) => setBarberForm({ ...barberForm, password: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Especialidades (ex: Degradê, Barba)"
                                value={barberForm.specialties}
                                onChange={(e) => setBarberForm({ ...barberForm, specialties: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                            />
                            <textarea
                                placeholder="Bio curta"
                                rows="2"
                                value={barberForm.bio}
                                onChange={(e) => setBarberForm({ ...barberForm, bio: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                            />
                            <button
                                type="submit"
                                className="w-full py-2.5 rounded-lg bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                                Cadastrar Barbeiro
                            </button>
                        </form>

                        <div className="lg:col-span-2 bg-dm-surface border border-dm-border rounded-2xl p-6">
                            <h2 className="font-display text-lg font-bold text-dm-gold mb-4">
                                Equipe Cadastrada
                            </h2>
                            {barbers.length === 0 ? (
                                <p className="text-sm text-dm-muted">Nenhum barbeiro cadastrado ainda.</p>
                            ) : (
                                <div className="space-y-3">
                                    {barbers.map((b) => (
                                        <div
                                            key={b.id}
                                            className="flex items-center justify-between p-4 rounded-xl bg-dm-black border border-dm-border"
                                        >
                                            <div>
                                                <h3 className="font-semibold">{b.name}</h3>
                                                <p className="text-xs text-dm-gold">{b.specialties || 'Barbeiro'}</p>
                                                <p className="text-xs text-dm-muted mt-0.5">
                                                    {b.email} • {b.phone}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteBarber(b.id)}
                                                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                                                title="Remover"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ABA HORÁRIOS */}
                {tab === 'hours' && (
                    <div className="bg-dm-surface border border-dm-border rounded-2xl p-6 max-w-2xl">
                        <h2 className="font-display text-lg font-bold text-dm-gold mb-4">
                            Horário de Funcionamento
                        </h2>
                        <div className="space-y-3">
                            {hours.map((h, idx) => (
                                <div
                                    key={h.day_of_week}
                                    className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-dm-black border border-dm-border"
                                >
                                    <label className="flex items-center gap-2 text-sm w-32">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(h.is_open)}
                                            onChange={(e) => handleHourChange(idx, 'is_open', e.target.checked)}
                                            className="accent-dm-gold"
                                        />
                                        {DAY_NAMES[h.day_of_week]}
                                    </label>
                                    {h.is_open ? (
                                        <div className="flex items-center gap-2 text-sm">
                                            <input
                                                type="time"
                                                value={(h.open_time || '09:00').slice(0, 5)}
                                                onChange={(e) => handleHourChange(idx, 'open_time', e.target.value)}
                                                className="bg-dm-surface border border-dm-border rounded-lg px-2 py-1 text-white"
                                            />
                                            <span className="text-dm-muted">às</span>
                                            <input
                                                type="time"
                                                value={(h.close_time || '19:00').slice(0, 5)}
                                                onChange={(e) => handleHourChange(idx, 'close_time', e.target.value)}
                                                className="bg-dm-surface border border-dm-border rounded-lg px-2 py-1 text-white"
                                            />
                                        </div>
                                    ) : (
                                        <span className="text-xs text-red-400">Fechado</span>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={handleSaveHours}
                            className="mt-6 px-6 py-2.5 rounded-lg bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-sm flex items-center gap-2 cursor-pointer"
                        >
                            <Save className="w-4 h-4" />
                            Salvar Horários
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}