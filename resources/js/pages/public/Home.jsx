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
    Camera,
    X,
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

const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
};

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
    const [selectedPhoto, setSelectedPhoto] = useState(null);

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

    const { settings, hours, services, barbers, portfolio } = data;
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
            <section id="servicos" className="scroll-mt-20 py-20 px-6 max-w-7xl mx-auto">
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

            {/* PORTFÓLIO */}
            <section id="portfolio" className="scroll-mt-20 py-20 px-6 bg-dm-surface/40 border-t border-dm-border">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <p className="text-dm-gold text-xs uppercase tracking-widest font-semibold">
                            Galeria
                        </p>
                        <h2 className="font-display text-3xl font-bold mt-2">Nossos Trabalhos</h2>
                    </div>

                    {loading ? (
                        <p className="text-center text-dm-muted">Carregando portfólio...</p>
                    ) : portfolio.length === 0 ? (
                        <div className="bg-dm-surface border border-dm-border rounded-2xl p-10 text-center text-dm-muted">
                            <Camera className="w-8 h-8 text-dm-gold mx-auto mb-3 opacity-70" />
                            Em breve novas fotos dos nossos trabalhos.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {portfolio.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedPhoto(item)}
                                    className="group text-left bg-dm-surface border border-dm-border hover:border-dm-gold/60 rounded-2xl overflow-hidden transition cursor-pointer"
                                >
                                    <div className="relative h-64 overflow-hidden bg-dm-black">
                                        <img
                                            src={getImageUrl(item.image_path)}
                                            alt={item.description || item.category_name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                            loading="lazy"
                                        />
                                        <span className="absolute top-3 left-3 text-xs font-medium px-3 py-1 rounded-full bg-dm-black/80 border border-dm-gold/40 text-dm-gold">
                                            {item.category_name}
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <p className="text-xs text-dm-gold font-medium">
                                            Barbeiro: {item.barber_name}
                                        </p>
                                        {item.description && (
                                            <p className="text-sm text-dm-muted mt-1 line-clamp-2">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* EQUIPE */}
            <section id="equipe" className="scroll-mt-20 py-20 px-6 border-y border-dm-border">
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
            <section id="horarios" className="scroll-mt-20 py-20 px-6 max-w-7xl mx-auto">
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
                        className="scroll-mt-20 bg-dm-surface border border-dm-border rounded-2xl p-8 flex flex-col justify-between"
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

            {/* MODAL AMPLIADO DO PORTFÓLIO */}
            {selectedPhoto && (
                <div
                    onClick={() => setSelectedPhoto(null)}
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-3xl w-full bg-dm-surface border border-dm-border rounded-2xl overflow-hidden shadow-2xl"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedPhoto(null)}
                            className="absolute top-3 right-3 z-10 p-2 rounded-full bg-dm-black/80 text-white hover:text-dm-gold cursor-pointer transition"
                            aria-label="Fechar foto"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <img
                            src={getImageUrl(selectedPhoto.image_path)}
                            alt={selectedPhoto.description || selectedPhoto.category_name}
                            className="w-full max-h-[75vh] object-contain bg-dm-black"
                        />
                        <div className="p-4 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <span className="text-xs text-dm-gold uppercase tracking-wider">
                                    {selectedPhoto.category_name}
                                </span>
                                {selectedPhoto.description && (
                                    <p className="text-sm text-white mt-0.5">{selectedPhoto.description}</p>
                                )}
                            </div>
                            <span className="text-xs text-dm-muted">
                                Por {selectedPhoto.barber_name}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <WhatsAppButton phone={settings.whatsapp} />
        </div>
    );
}