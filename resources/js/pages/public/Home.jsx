import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Calendar,
    Clock,
    MapPin,
    Phone,
    ExternalLink,
    Scissors,
    Sparkles,
    Award,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import WhatsAppButton from '../../components/WhatsAppButton';

const DAY_NAMES = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
];

export default function Home() {
    const [data, setData] = useState({
        settings: {},
        hours: [],
        services: [],
        barbers: [],
        portfolio: [],
    });
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const loadHome = () => {
        setLoading(true);
        setLoadError(false);

        api.get('/public/home')
            .then((res) => setData(res.data))
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadHome();
    }, []);

    const { settings, hours, services, barbers } = data;
    const formatTime = (t) => (t ? t.slice(0, 5) : '--:--');

    return (
        <div className="min-h-screen bg-dm-black text-dm-white">
            <Navbar businessName={settings.business_name || 'BARBEARIA-DM'} />

            {/* HERO */}
            <section
                id="inicio"
                className="relative pt-36 pb-24 px-6 border-b border-dm-border bg-gradient-to-b from-dm-surface/70 to-dm-black"
            >
                <div className="max-w-5xl mx-auto text-center">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-dm-gold/10 border border-dm-gold/30 text-dm-gold text-xs uppercase tracking-widest mb-6">
                        <Sparkles className="w-3.5 h-3.5" />
                        Barbearia Premium
                    </span>

                    <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-wide text-white leading-tight">
                        {settings.tagline || 'Seu estilo começa aqui.'}
                    </h1>

                    <p className="mt-6 text-dm-muted max-w-2xl mx-auto text-base sm:text-lg">
                        {settings.about_text ||
                            'Tradição, precisão e atendimento premium em cada detalhe.'}
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            to="/agendar"
                            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold flex items-center justify-center gap-2 transition"
                        >
                            <Calendar className="w-5 h-5" />
                            Agendar Horário
                        </Link>
                        <a
                            href="#servicos"
                            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-dm-border hover:border-dm-gold text-white font-medium transition"
                        >
                            Ver Serviços
                        </a>
                    </div>

                    {loadError && (
                        <div className="mt-8 max-w-lg mx-auto p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-left">
                                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                                Não foi possível carregar todas as informações da barbearia.
                            </span>
                            <button
                                type="button"
                                onClick={loadHome}
                                className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-xs font-medium text-white flex items-center gap-1.5 shrink-0 cursor-pointer transition"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                Tentar novamente
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* SERVIÇOS */}
            <section id="servicos" className="py-20 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <p className="text-dm-gold text-xs uppercase tracking-widest font-semibold">
                        Catálogo
                    </p>
                    <h2 className="font-display text-3xl font-bold mt-2">Nossos Serviços</h2>
                </div>

                {loading ? (
                    <p className="text-center text-dm-muted">Carregando serviços...</p>
                ) : services.length === 0 ? (
                    <div className="bg-dm-surface border border-dm-border rounded-2xl p-10 text-center text-dm-muted">
                        <Scissors className="w-8 h-8 text-dm-gold mx-auto mb-3 opacity-70" />
                        Nenhum serviço disponível no momento.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map((service) => (
                            <div
                                key={service.id}
                                className="bg-dm-surface border border-dm-border hover:border-dm-gold/60 rounded-2xl p-6 transition flex flex-col justify-between"
                            >
                                <div>
                                    <span className="text-xs text-dm-gold uppercase tracking-wider">
                                        {service.category_name}
                                    </span>
                                    <h3 className="text-lg font-semibold mt-1">{service.name}</h3>
                                    {service.description && (
                                        <p className="text-sm text-dm-muted mt-2">
                                            {service.description}
                                        </p>
                                    )}
                                </div>
                                <div className="mt-6 pt-4 border-t border-dm-border flex items-center justify-between">
                                    <span className="text-dm-gold font-bold text-lg">
                                        R$ {Number(service.price).toFixed(2).replace('.', ',')}
                                    </span>
                                    <span className="text-xs text-dm-muted flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        {service.duration_minutes} min
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* EQUIPE */}
            <section id="equipe" className="py-20 px-6 bg-dm-surface/40 border-y border-dm-border">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <p className="text-dm-gold text-xs uppercase tracking-widest font-semibold">
                            Profissionais
                        </p>
                        <h2 className="font-display text-3xl font-bold mt-2">Nossa Equipe</h2>
                    </div>

                    {loading ? (
                        <p className="text-center text-dm-muted">Carregando equipe...</p>
                    ) : barbers.length === 0 ? (
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-10 text-center text-dm-muted">
                            <Award className="w-8 h-8 text-dm-gold mx-auto mb-3 opacity-70" />
                            Nenhum profissional disponível no momento.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {barbers.map((barber) => (
                                <div
                                    key={barber.id}
                                    className="bg-dm-surface border border-dm-border rounded-2xl p-6 text-center"
                                >
                                    <div className="w-20 h-20 mx-auto rounded-full bg-dm-gold/10 border border-dm-gold/40 flex items-center justify-center text-dm-gold font-display text-2xl font-bold mb-4">
                                        {barber.name.charAt(0)}
                                    </div>
                                    <h3 className="font-semibold text-lg">{barber.name}</h3>
                                    {barber.specialties && (
                                        <p className="text-xs text-dm-gold mt-1">{barber.specialties}</p>
                                    )}
                                    {barber.bio && (
                                        <p className="text-sm text-dm-muted mt-3">{barber.bio}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* HORÁRIOS E CONTATO */}
            <section id="horarios" className="py-20 px-6 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="bg-dm-surface border border-dm-border rounded-2xl p-8">
                        <h3 className="font-display text-2xl font-bold text-dm-gold mb-6 flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            Horário de Funcionamento
                        </h3>

                        {loading ? (
                            <p className="text-sm text-dm-muted">Carregando horários...</p>
                        ) : hours.length === 0 ? (
                            <p className="text-sm text-dm-muted">
                                Horários indisponíveis no momento.
                            </p>
                        ) : (
                            <ul className="space-y-3 text-sm">
                                {hours.map((h) => (
                                    <li
                                        key={h.day_of_week}
                                        className="flex items-center justify-between py-2 border-b border-dm-border/60 last:border-0"
                                    >
                                        <span className="text-dm-muted">{DAY_NAMES[h.day_of_week]}</span>
                                        <span className={h.is_open ? 'text-white font-medium' : 'text-red-400'}>
                                            {h.is_open
                                                ? `${formatTime(h.open_time)} às ${formatTime(h.close_time)}`
                                                : 'Fechado'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div
                        id="contato"
                        className="bg-dm-surface border border-dm-border rounded-2xl p-8 flex flex-col justify-between"
                    >
                        <div>
                            <h3 className="font-display text-2xl font-bold text-dm-gold mb-6">
                                Localização & Contato
                            </h3>
                            <div className="space-y-4 text-sm text-dm-muted">
                                <p className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-dm-gold shrink-0 mt-0.5" />
                                    <span>{settings.address || 'Av. Principal, 100 - Centro'}</span>
                                </p>
                                <p className="flex items-center gap-3">
                                    <Phone className="w-5 h-5 text-dm-gold shrink-0" />
                                    <span>{settings.phone || '(99) 99999-9999'}</span>
                                </p>
                                {settings.instagram && (
                                    <a
                                        href={settings.instagram}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 hover:text-dm-gold transition"
                                    >
                                        <ExternalLink className="w-5 h-5 text-dm-gold shrink-0" />
                                        <span>Siga-nos no Instagram</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        <Link
                            to="/agendar"
                            className="mt-8 w-full py-3 rounded-xl bg-dm-gold hover:bg-dm-gold-hover text-dm-black font-semibold text-center transition"
                        >
                            Agendar Agora
                        </Link>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-dm-border py-8 px-6 text-center text-xs text-dm-muted">
                © {new Date().getFullYear()} {settings.business_name || 'BARBEARIA-DM'}. Todos os direitos reservados.
            </footer>

            <WhatsAppButton phone={settings.whatsapp} />
        </div>
    );
}