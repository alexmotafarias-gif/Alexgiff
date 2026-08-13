import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle, 
  MessageSquare, 
  Calendar, 
  Clock, 
  MapPin, 
  Copy, 
  Check, 
  X,
  Sparkles,
  Layers,
  ShoppingBag
} from 'lucide-react';
import { Booking, CompanyConfig } from '../types';
import { buildWhatsAppMessage, getWhatsAppDirectUrl } from '../utils/storage';

interface SuccessModalProps {
  booking: Booking;
  config: CompanyConfig;
  onClose: () => void;
}

export function SuccessModal({ booking, config, onClose }: SuccessModalProps) {
  const [copied, setCopied] = useState(false);

  const waEncoded = buildWhatsAppMessage(booking, config.name);
  const waUrl = getWhatsAppDirectUrl(config.whatsappRaw, waEncoded);

  useEffect(() => {
    // Fire festive confetti
    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#059669', '#10b981', '#34d399', '#047857', '#fbbf24']
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleCopy = () => {
    const rawText = decodeURIComponent(waEncoded);
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const totalPrice = booking.totalPrice || booking.price || 0;
  const items = booking.items && booking.items.length > 0 ? booking.items : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="success-modal-container"
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
      >
        {/* Header decoration */}
        <div className="bg-emerald-900 text-white p-5 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-14 h-14 rounded-full bg-emerald-800 border-2 border-emerald-400/40 flex items-center justify-center mx-auto mb-2 text-emerald-300 shadow-md">
            <CheckCircle className="w-8 h-8 text-emerald-300" />
          </div>
          <h2 className="text-xl font-extrabold">Agendamento Realizado!</h2>
          <p className="text-emerald-100 text-xs mt-1">
            Seus itens foram calculados e pré-reservados com sucesso na {config.name}.
          </p>
        </div>

        {/* Content & Details */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 text-xs space-y-2.5">
            {/* Items summary */}
            <div className="pb-2 border-b border-slate-200">
              <div className="flex items-center justify-between text-slate-500 font-bold mb-1">
                <span className="flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
                  {items ? `Itens da Subpasta (${items.length})` : 'Serviço'}
                </span>
                <span className="text-emerald-900 font-black text-sm">
                  R$ {totalPrice},00
                </span>
              </div>

              {items ? (
                <div className="space-y-1 mt-1.5">
                  {items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between text-slate-700 text-[11px] bg-white p-1.5 rounded-lg border border-slate-200/60">
                      <span>• <strong>{it.categoryTitle}:</strong> {it.optionName} ({it.quantity}x)</span>
                      <span className="font-bold text-emerald-950 shrink-0 ml-2">R$ {it.totalPrice},00</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="font-bold text-slate-900 block">
                  {booking.categoryTitle} • {booking.optionName}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" /> Data
              </span>
              <span className="font-semibold text-slate-800">
                {booking.formattedDate}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-700" /> Horário
              </span>
              <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                {booking.timeSlot}
              </span>
            </div>

            <div className="flex items-start justify-between pt-1">
              <span className="text-slate-500 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" /> Local DF
              </span>
              <span className="font-semibold text-slate-800 text-right max-w-[200px]">
                {booking.address.cityOrRegion}, {booking.address.street}
              </span>
            </div>
          </div>

          {/* Action Callout */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 text-xs flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              O agendamento com a <strong>soma dos itens e endereço no DF</strong> foi enviado automaticamente para o WhatsApp da empresa (<strong>{config.phone}</strong>).
            </p>
          </div>

          {/* Huge WhatsApp Direct Button */}
          <a
            id="whatsapp-confirm-booking-btn"
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba5a] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all text-center"
          >
            <MessageSquare className="w-5 h-5 fill-current" />
            <span>Abrir conversa no WhatsApp ({config.phone})</span>
          </a>

          {/* Copy and Close secondary actions */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleCopy}
              className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copiar Dados</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Fechar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
