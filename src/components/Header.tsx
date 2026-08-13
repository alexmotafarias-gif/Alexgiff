import React from 'react';
import { Sparkles, Shield, CalendarCheck, PhoneCall, Clock, CheckCircle2, MapPin } from 'lucide-react';
import { CompanyConfig } from '../types';

interface HeaderProps {
  config: CompanyConfig;
  onOpenAdmin: () => void;
  onOpenMyBookings: () => void;
  onOpenSubfolder?: () => void;
  bookingsCount: number;
  subfolderCount?: number;
}

export function Header({ config, onOpenAdmin, onOpenMyBookings, onOpenSubfolder, bookingsCount, subfolderCount = 0 }: HeaderProps) {
  return (
    <header className="relative w-full overflow-hidden bg-emerald-950 text-white shadow-xl">
      {/* Background Image with Dark Vignette Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity scale-105 transition-transform duration-1000"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80')`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/90 to-emerald-950" />

      {/* Top action bar */}
      <div className="relative z-10 px-4 pt-4 pb-2 flex items-center justify-between max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-emerald-100 tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
          <span>Higienização Profissional</span>
        </div>

        <div className="flex items-center gap-2">
          {subfolderCount > 0 && onOpenSubfolder && (
            <button
              id="subfolder-header-btn"
              onClick={onOpenSubfolder}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/90 hover:bg-amber-500 text-xs font-bold text-slate-950 transition-all shadow-sm animate-pulse"
              title="Itens na Subpasta"
            >
              <span>🛍️ Subpasta</span> ({subfolderCount})
            </button>
          )}

          {bookingsCount > 0 && (
            <button
              id="my-bookings-btn"
              onClick={onOpenMyBookings}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-800/80 hover:bg-emerald-700 text-xs font-medium text-white transition-all border border-emerald-600/40"
              title="Meus Agendamentos"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Meus</span> ({bookingsCount})
            </button>
          )}

          <button
            id="admin-lock-btn"
            onClick={onOpenAdmin}
            aria-label="Painel Administrativo"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
            title="Acesso da Empresa / Gestão"
          >
            <Shield className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div className="relative z-10 px-5 pt-3 pb-6 max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          {config.name}
        </h1>
        <p className="text-emerald-100/90 text-sm sm:text-base mt-1.5 font-normal leading-relaxed">
          Sofás, colchões, poltronas, tapetes e mais. Agende em minutos.
        </p>

        {/* Quick Highlights / Benefits */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-900/80 border border-emerald-700/50 text-emerald-200">
            <Clock className="w-3 h-3 text-emerald-400" />
            4 horários: 9h, 11h, 14h e 16h
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-900/80 border border-emerald-700/50 text-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Segunda a Sábado
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-900/80 border border-emerald-700/50 text-emerald-200">
            <MapPin className="w-3 h-3 text-emerald-400" />
            Atendimento em todo o DF
          </span>
        </div>
      </div>
    </header>
  );
}
