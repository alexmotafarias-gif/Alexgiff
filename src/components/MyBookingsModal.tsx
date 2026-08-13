import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  MessageSquare, 
  Trash2, 
  AlertCircle,
  Sparkles,
  Phone
} from 'lucide-react';
import { Booking, CompanyConfig } from '../types';
import { 
  getBookings, 
  deleteBooking, 
  updateBookingStatus, 
  buildWhatsAppMessage, 
  getWhatsAppDirectUrl 
} from '../utils/storage';

interface MyBookingsModalProps {
  config: CompanyConfig;
  onClose: () => void;
  onRefresh: () => void;
}

export function MyBookingsModal({ config, onClose, onRefresh }: MyBookingsModalProps) {
  const [bookings, setBookings] = useState<Booking[]>(getBookings());

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este agendamento?')) {
      deleteBooking(id);
      const updated = getBookings();
      setBookings(updated);
      onRefresh();
    }
  };

  const handleCancelStatus = (id: string) => {
    updateBookingStatus(id, 'Cancelado');
    const updated = getBookings();
    setBookings(updated);
    onRefresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="my-bookings-modal"
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-200"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-base font-bold text-slate-900">Meus Agendamentos</h2>
            <p className="text-xs text-slate-500">Histórico de solicitações registradas</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 space-y-3 flex-1">
          {bookings.length === 0 ? (
            <div className="text-center py-10 px-4">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Nenhum agendamento ativo</p>
              <p className="text-xs text-slate-400 mt-1">
                Escolha um dos nossos serviços de higienização para agendar seu horário.
              </p>
            </div>
          ) : (
            bookings.map((b) => {
              const waEncoded = buildWhatsAppMessage(b, config.name);
              const waUrl = getWhatsAppDirectUrl(config.whatsappRaw, waEncoded);

              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {b.categoryTitle}
                        </span>
                        <span className="text-xs font-extrabold text-emerald-950 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                          R$ {b.totalPrice || b.price || 150},00
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 mt-1">
                        {b.optionName}
                      </h4>
                      {b.items && b.items.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {b.items.map((it) => (
                            <p key={it.id} className="text-[11px] text-slate-600">
                              • {it.categoryTitle} - {it.optionName} ({it.quantity}x): <strong>R$ {it.totalPrice},00</strong>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        b.status === 'Confirmado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'Concluído'
                          ? 'bg-blue-100 text-blue-800'
                          : b.status === 'Cancelado'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{b.formattedDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="font-semibold">{b.timeSlot}</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span className="truncate">{b.address.cityOrRegion} - {b.address.street}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#25D366] hover:underline"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Abrir no WhatsApp</span>
                    </a>

                    <div className="flex items-center gap-2">
                      {b.status !== 'Cancelado' && (
                        <button
                          onClick={() => handleCancelStatus(b.id)}
                          className="text-xs text-slate-500 hover:text-rose-600 transition-colors"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(b.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                        title="Excluir do Histórico"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
