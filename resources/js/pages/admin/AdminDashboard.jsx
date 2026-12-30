import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Scissors,
    Users,
    Clock,
    Calendar,
    Settings,
    Plus,
    Trash2,
    LogOut,
    Home,
    Save,
    Check,
    CheckCheck,
    X,
    UserX,
    MessageCircle,
    Search,
    RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const STATUS_META = {
    pending: {
        label: 'Pendente',
        badge: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    },
    confirmed: {
        label: 'Confirmado',
        badge: 'bg-sky-500/10 border-sky-500/30 text-sky-400',
    },
    completed: {
        label: 'Concluído',
        badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    },
    cancelled: {
        label: 'Cancelado',
        badge: 'bg-red-500/10 border-red-500/30 text-red-400',
    },
    no_show: {
        label: 'Não compareceu',
        badge: 'bg-zinc-500/10 border-zinc-500/30 text-zinc-300',
    },
};

const DEFAULT_SETTINGS = {
    business_name: '',
    tagline: '',
    about_text: '',
    address: '',
    phone: '',
    whatsapp: '',
    instagram: '',
    slot_interval_minutes: 30,
    cancellation_min_hours: 2,
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = String(dateStr).slice(0, 10).split('-');
    if (!year || !month || !day) return dateStr;
    return `${day}/${month}/${year}`;
};

const formatPrice = (value) => Number(value || 0).toFixed(2).replace('.', ',');

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const [tab, setTab] = useState('appointments');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Agendamentos
    const [appointments, setAppointments] = useState([]);
    const [appointmentsLoading, setAppointmentsLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [appointmentFilters, setAppointmentFilters] = useState({
        date: '',
        status: 'all',
        barber_id: '',
        search: '',
    });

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

    // Configurações
    const [settingsForm, setSettingsForm] = useState(DEFAULT_SETTINGS);
    const [savingSettings, setSavingSettings] = useState(false);

    const notify = (msg, isError = false) => {
        setMessage(isError ? '' : msg);
        setError(isError ? msg : '');
        setTimeout(() => {
            setMessage('');
            setError('');
        }, 4000);
    };

    const loadAppointments = async (filters = appointmentFilters) => {
        setAppointmentsLoading(true);
        try {
            const params = {};
            if (filters.date) params.date = filters.date;
            if (filters.status && filters.status !== 'all') params.status = filters.status;
            if (filters.barber_id) params.barber_id = filters.barber_id;
            if (filters.search.trim()) params.search = filters.search.trim();

            const { data } = await api.get('/admin/appointments', { params });
            setAppointments(data.appointments || []);
        } catch {
            notify('Erro ao carregar agendamentos.', true);
        } finally {
            setAppointmentsLoading(false);
        }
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

    const loadSettings = async () => {
        try {
            const { data } = await api.get('/admin/settings');
            setSettingsForm({
                ...DEFAULT_SETTINGS,
                ...(data.settings || {}),
            });
        } catch {
            notify('Erro ao carregar configurações.', true);
        }
    };

    useEffect(() => {
        loadServices();
        loadBarbers();
        loadHours();
        loadSettings();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadAppointments(appointmentFilters);
        }, 250);
        return () => clearTimeout(timer);
    }, [appointmentFilters]);

    const handleUpdateAppointmentStatus = async (id, nextStatus) => {
        let cancellationReason = null;

        if (nextStatus === 'cancelled') {
            const reason = window.prompt('Motivo do cancelamento (opcional):');
            if (reason === null) return;
            cancellationReason = reason.trim() || null;
        }

        setUpdatingId(id);
        try {
            await api.patch(`/admin/appointments/${id}/status`, {
                status: nextStatus,
                cancellation_reason: cancellationReason,
            });
            await loadAppointments(appointmentFilters);
            const statusLabel = STATUS_META[nextStatus]?.label || nextStatus;
            notify(`Status atualizado para "${statusLabel}".`);
        } catch (err) {
            notify(err.response?.data?.message || 'Erro ao atualizar status.', true);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleDeleteAppointment = async (id) => {
        if (!confirm('Remover este agendamento da lista?')) return;
        setUpdatingId(id);
        try {
            await api.delete(`/admin/appointments/${id}`);
            await loadAppointments(appointmentFilters);
            notify('Agendamento removido.');
        } catch (err) {
            notify(err.response?.data?.message || 'Erro ao remover agendamento.', true);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleClearFilters = () => {
        setAppointmentFilters({
            date: '',
            status: 'all',
            barber_id: '',
            search: '',
        });
    };

    const buildClientWhatsappUrl = (appointment) => {
        if (!appointment.client_whatsapp_url) return null;
        const text = `Olá, ${appointment.client_name}! Sobre o seu agendamento ${appointment.code} na BARBEARIA-DM (${formatDate(appointment.appointment_date)} às ${appointment.start_time}):`;
        return `${appointment.client_whatsapp_url}?text=${encodeURIComponent(text)}`;
    };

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

    const handleSettingChange = (field, value) => {
        setSettingsForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            const { data } = await api.put('/admin/settings', settingsForm);
            setSettingsForm({
                ...DEFAULT_SETTINGS,
                ...(data.settings || {}),
            });
            notify(data.message || 'Configurações atualizadas com sucesso!');
        } catch (err) {
            const errors = err.response?.data?.errors;
            const firstError = errors ? Object.values(errors)[0][0] : err.response?.data?.message;
            notify(firstError || 'Erro ao salvar configurações.', true);
        } finally {
            setSavingSettings(false);
        }
    };

    const appointmentCounts = {
        total: appointments.length,
        pending: appointments.filter((a) => a.status === 'pending').length,
        confirmed: appointments.filter((a) => a.status === 'confirmed').length,
        completed: appointments.filter((a) => a.status === 'completed').length,
    };

    const hasActiveFilters = Boolean(
        appointmentFilters.date ||
        appointmentFilters.status !== 'all' ||
        appointmentFilters.barber_id ||
        appointmentFilters.search.trim()
    );

    return (
        <div className="min-h-screen bg-dm-black text-white">
            {/* TOPO */}
            <header className="bg-dm-surface border-b border-dm-border px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 shrink-0">
                    <Scissors className="w-5 h-5 text-dm-gold" />
                    <span className="font-display font-bold text-dm-gold tracking-wider text-sm sm:text-base whitespace-nowrap">
                        PAINEL {settingsForm.business_name || 'BARBEARIA-DM'}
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
                        onClick={() => setTab('appointments')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer transition ${
                            tab === 'appointments'
                                ? 'bg-dm-gold text-dm-black'
                                : 'bg-dm-surface border border-dm-border text-dm-muted hover:text-white'
                        }`}
                    >
                        <Calendar className="w-4 h-4" />
                        Agendamentos ({appointments.length})
                    </button>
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
                    <button
                        onClick={() => setTab('settings')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 cursor-pointer transition ${
                            tab === 'settings'
                                ? 'bg-dm-gold text-dm-black'
                                : 'bg-dm-surface border border-dm-border text-dm-muted hover:text-white'
                        }`}
                    >
                        <Settings className="w-4 h-4" />
                        Configurações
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

                {/* ABA AGENDAMENTOS */}
                {tab === 'appointments' && (
                    <div className="space-y-6">
                        {/* RESUMO */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="bg-dm-surface border border-dm-border rounded-2xl p-4">
                                <p className="text-xs text-dm-muted">Total listado</p>
                                <p className="text-2xl font-display font-bold text-white mt-1">
                                    {appointmentCounts.total}
                                </p>
                            </div>
                            <div className="bg-dm-surface border border-dm-border rounded-2xl p-4">
                                <p className="text-xs text-amber-400">Pendentes</p>
                                <p className="text-2xl font-display font-bold text-amber-400 mt-1">
                                    {appointmentCounts.pending}
                                </p>
                            </div>
                            <div className="bg-dm-surface border border-dm-border rounded-2xl p-4">
                                <p className="text-xs text-sky-400">Confirmados</p>
                                <p className="text-2xl font-display font-bold text-sky-400 mt-1">
                                    {appointmentCounts.confirmed}
                                </p>
                            </div>
                            <div className="bg-dm-surface border border-dm-border rounded-2xl p-4">
                                <p className="text-xs text-emerald-400">Concluídos</p>
                                <p className="text-2xl font-display font-bold text-emerald-400 mt-1">
                                    {appointmentCounts.completed}
                                </p>
                            </div>
                        </div>

                        {/* FILTROS */}
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                                <div className="relative lg:col-span-4">
                                    <Search className="w-4 h-4 text-dm-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Buscar cliente, telefone ou código"
                                        value={appointmentFilters.search}
                                        onChange={(e) =>
                                            setAppointmentFilters((prev) => ({
                                                ...prev,
                                                search: e.target.value,
                                            }))
                                        }
                                        className="w-full bg-dm-black border border-dm-border rounded-lg pl-9 pr-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <input
                                    type="date"
                                    value={appointmentFilters.date}
                                    onChange={(e) =>
                                        setAppointmentFilters((prev) => ({
                                            ...prev,
                                            date: e.target.value,
                                        }))
                                    }
                                    className="lg:col-span-2 bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white [color-scheme:dark]"
                                />
                                <select
                                    value={appointmentFilters.barber_id}
                                    onChange={(e) =>
                                        setAppointmentFilters((prev) => ({
                                            ...prev,
                                            barber_id: e.target.value,
                                        }))
                                    }
                                    className="lg:col-span-2 bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                >
                                    <option value="">Todos barbeiros</option>
                                    {barbers.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={appointmentFilters.status}
                                    onChange={(e) =>
                                        setAppointmentFilters((prev) => ({
                                            ...prev,
                                            status: e.target.value,
                                        }))
                                    }
                                    className="lg:col-span-2 bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                >
                                    <option value="all">Todos status</option>
                                    <option value="pending">Pendente</option>
                                    <option value="confirmed">Confirmado</option>
                                    <option value="completed">Concluído</option>
                                    <option value="cancelled">Cancelado</option>
                                    <option value="no_show">Não compareceu</option>
                                </select>
                                <div className="lg:col-span-2 flex items-center gap-2">
                                    {hasActiveFilters && (
                                        <button
                                            type="button"
                                            onClick={handleClearFilters}
                                            className="flex-1 px-3 py-2 rounded-lg border border-dm-border hover:border-dm-gold text-xs text-dm-muted hover:text-white cursor-pointer transition"
                                        >
                                            Limpar
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => loadAppointments(appointmentFilters)}
                                        disabled={appointmentsLoading}
                                        className="flex-1 px-3 py-2 rounded-lg bg-dm-black border border-dm-border hover:border-dm-gold text-xs text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                                        title="Atualizar lista"
                                    >
                                        <RefreshCw
                                            className={`w-3.5 h-3.5 ${appointmentsLoading ? 'animate-spin' : ''}`}
                                        />
                                        Atualizar
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* LISTA DE AGENDAMENTOS */}
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-6">
                            <h2 className="font-display text-lg font-bold text-dm-gold mb-4">
                                Agendamentos
                            </h2>

                            {appointmentsLoading ? (
                                <p className="text-sm text-dm-muted">Carregando agendamentos...</p>
                            ) : appointments.length === 0 ? (
                                <p className="text-sm text-dm-muted">
                                    {hasActiveFilters
                                        ? 'Nenhum agendamento encontrado para os filtros selecionados.'
                                        : 'Nenhum agendamento registrado ainda.'}
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {appointments.map((a) => {
                                        const meta = STATUS_META[a.status] || {
                                            label: a.status,
                                            badge: 'bg-zinc-500/10 border-zinc-500/30 text-zinc-300',
                                        };
                                        const serviceNames =
                                            a.services && a.services.length > 0
                                                ? a.services.map((s) => s.name).join(', ')
                                                : 'Serviço não vinculado';
                                        const whatsappUrl = buildClientWhatsappUrl(a);
                                        const isBusy = updatingId === a.id;

                                        return (
                                            <div
                                                key={a.id}
                                                className="p-4 rounded-xl bg-dm-black border border-dm-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                                            >
                                                <div className="space-y-1.5 min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-dm-surface border border-dm-border text-dm-gold">
                                                            {a.code}
                                                        </span>
                                                        <span
                                                            className={`text-xs px-2 py-0.5 rounded border font-medium ${meta.badge}`}
                                                        >
                                                            {meta.label}
                                                        </span>
                                                        <span className="text-xs text-dm-muted">
                                                            {formatDate(a.appointment_date)} • {a.start_time} às{' '}
                                                            {a.end_time}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap items-baseline gap-2">
                                                        <h3 className="font-semibold text-base text-white">
                                                            {a.client_name}
                                                        </h3>
                                                        <span className="text-xs text-dm-muted">
                                                            {a.client_phone}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-dm-muted">
                                                        <span className="text-white/90">{serviceNames}</span> •{' '}
                                                        Barbeiro: {a.barber_name} •{' '}
                                                        <span className="text-dm-gold font-medium">
                                                            R$ {formatPrice(a.total_price)}
                                                        </span>
                                                    </p>

                                                    {a.notes && (
                                                        <p className="text-xs text-dm-muted italic">
                                                            Obs.: {a.notes}
                                                        </p>
                                                    )}

                                                    {a.status === 'cancelled' && a.cancellation_reason && (
                                                        <p className="text-xs text-red-400">
                                                            Motivo do cancelamento: {a.cancellation_reason}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                    {whatsappUrl && (
                                                        <a
                                                            href={whatsappUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs font-medium flex items-center gap-1.5 transition"
                                                            title="Chamar cliente no WhatsApp"
                                                        >
                                                            <MessageCircle className="w-3.5 h-3.5" />
                                                            WhatsApp
                                                        </a>
                                                    )}

                                                    {a.status === 'pending' && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() =>
                                                                handleUpdateAppointmentStatus(a.id, 'confirmed')
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400 hover:bg-sky-600 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                                                        >
                                                            <Check className="w-3.5 h-3.5" />
                                                            Confirmar
                                                        </button>
                                                    )}

                                                    {a.status === 'confirmed' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() =>
                                                                    handleUpdateAppointmentStatus(a.id, 'completed')
                                                                }
                                                                className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                                                            >
                                                                <CheckCheck className="w-3.5 h-3.5" />
                                                                Concluir
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() =>
                                                                    handleUpdateAppointmentStatus(a.id, 'no_show')
                                                                }
                                                                className="px-3 py-1.5 rounded-lg bg-zinc-500/10 border border-zinc-500/30 text-zinc-300 hover:bg-zinc-600 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                                                            >
                                                                <UserX className="w-3.5 h-3.5" />
                                                                Não compareceu
                                                            </button>
                                                        </>
                                                    )}

                                                    {(a.status === 'pending' || a.status === 'confirmed') && (
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() =>
                                                                handleUpdateAppointmentStatus(a.id, 'cancelled')
                                                            }
                                                            className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                            Cancelar
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleDeleteAppointment(a.id)}
                                                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer disabled:opacity-50 transition"
                                                        title="Remover agendamento"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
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
                                                    R$ {formatPrice(s.price)} • {s.duration_minutes} min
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

                {/* ABA CONFIGURAÇÕES */}
                {tab === 'settings' && (
                    <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
                        {/* IDENTIDADE & SITE */}
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-6 space-y-4">
                            <div>
                                <h2 className="font-display text-lg font-bold text-dm-gold">
                                    Identidade & Site
                                </h2>
                                <p className="text-xs text-dm-muted mt-0.5">
                                    Textos exibidos no topo, na capa e no rodapé da página inicial.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        Nome da Barbearia *
                                    </label>
                                    <input
                                        type="text"
                                        value={settingsForm.business_name}
                                        onChange={(e) => handleSettingChange('business_name', e.target.value)}
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        Slogan (Título principal)
                                    </label>
                                    <input
                                        type="text"
                                        value={settingsForm.tagline}
                                        onChange={(e) => handleSettingChange('tagline', e.target.value)}
                                        placeholder="Ex: Seu estilo começa aqui."
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs text-dm-muted mb-1.5">
                                    Descrição / Sobre a barbearia
                                </label>
                                <textarea
                                    rows="3"
                                    value={settingsForm.about_text}
                                    onChange={(e) => handleSettingChange('about_text', e.target.value)}
                                    placeholder="Resumo curto sobre a barbearia"
                                    className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* CONTATO & REDES */}
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-6 space-y-4">
                            <div>
                                <h2 className="font-display text-lg font-bold text-dm-gold">
                                    Contato & Redes
                                </h2>
                                <p className="text-xs text-dm-muted mt-0.5">
                                    Usados na seção de contato, no botão flutuante e no link automático de confirmação via WhatsApp.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs text-dm-muted mb-1.5">
                                    Endereço completo
                                </label>
                                <input
                                    type="text"
                                    value={settingsForm.address}
                                    onChange={(e) => handleSettingChange('address', e.target.value)}
                                    placeholder="Ex: Av. Principal, 100 - Centro"
                                    className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        Telefone exibido no site
                                    </label>
                                    <input
                                        type="text"
                                        value={settingsForm.phone}
                                        onChange={(e) => handleSettingChange('phone', e.target.value)}
                                        placeholder="(99) 99999-9999"
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        WhatsApp para links wa.me (com DDI 55 + DDD)
                                    </label>
                                    <input
                                        type="text"
                                        value={settingsForm.whatsapp}
                                        onChange={(e) => handleSettingChange('whatsapp', e.target.value)}
                                        placeholder="5599999999999"
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                    />
                                    <p className="text-[11px] text-dm-muted mt-1">
                                        Apenas números com DDI 55 (ex.: 5599988887777).
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs text-dm-muted mb-1.5">
                                    Link completo do Instagram
                                </label>
                                <input
                                    type="url"
                                    value={settingsForm.instagram}
                                    onChange={(e) => handleSettingChange('instagram', e.target.value)}
                                    placeholder="https://instagram.com/barbeariadm"
                                    className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                />
                            </div>
                        </div>

                        {/* REGRAS DE AGENDAMENTO */}
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-6 space-y-4">
                            <div>
                                <h2 className="font-display text-lg font-bold text-dm-gold">
                                    Regras de Agendamento
                                </h2>
                                <p className="text-xs text-dm-muted mt-0.5">
                                    Parâmetros usados na geração da grade de horários e na política de cancelamento.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        Intervalo entre horários (minutos) *
                                    </label>
                                    <input
                                        type="number"
                                        min="5"
                                        max="120"
                                        value={settingsForm.slot_interval_minutes}
                                        onChange={(e) =>
                                            handleSettingChange('slot_interval_minutes', e.target.value)
                                        }
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-dm-muted mb-1.5">
                                        Antecedência mínima para cancelamento (horas) *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="168"
                                        value={settingsForm.cancellation_min_hours}
                                        onChange={(e) =>
                                            handleSettingChange('cancellation_min_hours', e.target.value)
                                        }
                                        className="w-full bg-dm-black border border-dm-border rounded-lg px-3 py-2 text-sm text-white"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={savingSettings}
                            className="px-6 py-2.5 rounded-lg bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50 transition"
                        >
                            <Save className="w-4 h-4" />
                            {savingSettings ? 'Salvando...' : 'Salvar Configurações'}
                        </button>
                    </form>
                )}
            </main>
        </div>
    );
}