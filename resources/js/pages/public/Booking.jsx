import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Scissors, User, ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import api from '../../services/api';

export default function Booking() {
    const [services, setServices] = useState([]);
    const [barbers, setBarbers] = useState([]);
    const [slots, setSlots] = useState([]);
    const [slotsMessage, setSlotsMessage] = useState('');
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [form, setForm] = useState({
        service_id: '',
        barber_id: '',
        appointment_date: new Date().toISOString().split('T')[0],
        start_time: '',
        client_name: '',
        client_phone: '',
        notes: '',
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successData, setSuccessData] = useState(null);

    // 1. Carrega serviços e barbeiros ao abrir a página
    useEffect(() => {
        api.get('/public/home').then(({ data }) => {
            setServices(data.services || []);
            setBarbers(data.barbers || []);
        });
    }, []);

    // 2. Busca horários livres sempre que serviço, barbeiro ou data mudar
    useEffect(() => {
        if (!form.service_id || !form.barber_id || !form.appointment_date) {
            setSlots([]);
            return;
        }

        setLoadingSlots(true);
        setSlotsMessage('');
        setForm((prev) => ({ ...prev, start_time: '' }));

        api.get('/public/booking/slots', {
            params: {
                service_id: form.service_id,
                barber_id: form.barber_id,
                date: form.appointment_date,
            },
        })
            .then(({ data }) => {
                setSlots(data.slots || []);
                if (data.message) setSlotsMessage(data.message);
            })
            .catch(() => setSlots([]))
            .finally(() => setLoadingSlots(false));
    }, [form.service_id, form.barber_id, form.appointment_date]);

    // 3. Envia o agendamento para o Laravel
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const { data } = await api.post('/public/booking', form);
            setSuccessData(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Não foi possível concluir o agendamento.');
        } finally {
            setSubmitting(false);
        }
    };

    // Tela de confirmação após salvar
    if (successData) {
        return (
            <div className="min-h-screen bg-dm-black text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-dm-surface border border-dm-border rounded-2xl p-8 text-center space-y-5">
                    <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                    <h1 className="font-display text-2xl font-bold text-dm-gold">Agendamento Confirmado!</h1>
                    <p className="text-sm text-dm-muted">
                        Seu horário foi reservado com sucesso. Clique abaixo para enviar a confirmação no WhatsApp da barbearia.
                    </p>

                    {successData.whatsapp_url && (
                        <a
                            href={successData.whatsapp_url}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                        >
                            <MessageCircle className="w-5 h-5" />
                            Confirmar no WhatsApp
                        </a>
                    )}

                    <Link
                        to="/"
                        className="block w-full py-2.5 rounded-xl border border-dm-border hover:border-dm-gold text-sm text-dm-muted hover:text-white transition"
                    >
                        Voltar para o início
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dm-black text-white py-10 px-4">
            <div className="max-w-2xl mx-auto">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm text-dm-muted hover:text-dm-gold mb-6 transition"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar ao site
                </Link>

                <div className="bg-dm-surface border border-dm-border rounded-2xl p-6 sm:p-8">
                    <div className="mb-6">
                        <h1 className="font-display text-2xl font-bold text-dm-gold">AGENDAR HORÁRIO</h1>
                        <p className="text-sm text-dm-muted mt-1">
                            Escolha o serviço, o profissional e o melhor horário para você.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* 1. Serviço */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-dm-gold mb-2">
                                <Scissors className="w-4 h-4" /> 1. Serviço
                            </label>
                            <select
                                value={form.service_id}
                                onChange={(e) => setForm({ ...form, service_id: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                                required
                            >
                                <option value="">Selecione um serviço...</option>
                                {services.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} — R$ {Number(s.price).toFixed(2).replace('.', ',')} ({s.duration_minutes} min)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* 2. Barbeiro */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-dm-gold mb-2">
                                <User className="w-4 h-4" /> 2. Barbeiro
                            </label>
                            <select
                                value={form.barber_id}
                                onChange={(e) => setForm({ ...form, barber_id: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                                required
                            >
                                <option value="">Selecione um barbeiro...</option>
                                {barbers.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} {b.specialties ? `(${b.specialties})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* 3. Data */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-dm-gold mb-2">
                                <Calendar className="w-4 h-4" /> 3. Data
                            </label>
                            <input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                value={form.appointment_date}
                                onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                                required
                            />
                        </div>

                        {/* 4. Horários Disponíveis */}
                        <div>
                            <label className="flex items-center gap-2 text-sm font-medium text-dm-gold mb-2">
                                <Clock className="w-4 h-4" /> 4. Horário Disponível
                            </label>

                            {!form.service_id || !form.barber_id ? (
                                <p className="text-xs text-dm-muted">Selecione o serviço e o barbeiro para ver os horários.</p>
                            ) : loadingSlots ? (
                                <p className="text-xs text-dm-muted">Buscando horários disponíveis...</p>
                            ) : slots.length === 0 ? (
                                <p className="text-xs text-red-400">
                                    {slotsMessage || 'Nenhum horário disponível para esta data.'}
                                </p>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                    {slots.map((slot) => (
                                        <button
                                            type="button"
                                            key={slot}
                                            onClick={() => setForm({ ...form, start_time: slot })}
                                            className={`py-2.5 rounded-lg text-sm font-medium border transition cursor-pointer ${
                                                form.start_time === slot
                                                    ? 'bg-dm-gold text-dm-black border-dm-gold'
                                                    : 'bg-dm-black border-dm-border text-white hover:border-dm-gold'
                                            }`}
                                        >
                                            {slot}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* 5. Dados do Cliente */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-dm-border">
                            <input
                                type="text"
                                placeholder="Seu nome completo"
                                value={form.client_name}
                                onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Seu WhatsApp (com DDD)"
                                value={form.client_phone}
                                onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                                className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                                required
                            />
                        </div>

                        <textarea
                            rows="2"
                            placeholder="Alguma observação? (opcional)"
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            className="w-full bg-dm-black border border-dm-border rounded-xl px-4 py-3 text-sm text-white"
                        />

                        <button
                            type="submit"
                            disabled={submitting || !form.start_time}
                            className="w-full py-3.5 rounded-xl bg-dm-gold hover:bg-dm-gold-hover disabled:opacity-50 text-dm-black font-bold text-sm transition cursor-pointer"
                        >
                            {submitting ? 'Confirmando...' : 'Confirmar Agendamento'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}