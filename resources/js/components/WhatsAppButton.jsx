import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ phone = '5599984969374' }) {
    const cleanPhone = String(phone).replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        'Olá! Gostaria de agendar um horário na BARBEARIA-DM.'
    )}`;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar no WhatsApp"
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-2xl flex items-center justify-center transition hover:scale-105"
        >
            <MessageCircle className="w-7 h-7" />
        </a>
    );
}