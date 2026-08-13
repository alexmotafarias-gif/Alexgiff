import React, { useState, useMemo, FormEvent, ChangeEvent } from 'react';
import { 
  X, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  CheckCircle, 
  XCircle, 
  Ban, 
  Settings, 
  MessageSquare, 
  Filter, 
  Lock, 
  Users, 
  DollarSign,
  AlertTriangle,
  Send,
  Plus,
  Trash2,
  RotateCcw,
  UserCheck
} from 'lucide-react';
import { Booking, CompanyConfig, TimeSlot, BlockedSlot } from '../types';
import { SERVICE_CATEGORIES } from '../data/servicesData';
import { 
  getBookings, 
  updateBookingStatus, 
  updateBookingTechnician,
  deleteBooking, 
  getBlockedSlots, 
  toggleBlockSlot, 
  toggleBlockFullDay,
  saveCompanyConfig,
  getSlotAvailability,
  getOptionPrice,
  buildTechnicianWorkOrder,
  getWhatsAppDirectUrl
} from '../utils/storage';
import { getAvailableDates, TIME_SLOTS } from '../utils/dateUtils';

interface AdminModalProps {
  config: CompanyConfig;
  onUpdateConfig: (newConfig: CompanyConfig) => void;
  onClose: () => void;
}

export function AdminModal({ config, onUpdateConfig, onClose }: AdminModalProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const [activeTab, setActiveTab] = useState<'bookings' | 'prices' | 'slots' | 'settings'>('bookings');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [techFilter, setTechFilter] = useState<string>('all');
  
  const [bookings, setBookings] = useState<Booking[]>(getBookings());
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>(getBlockedSlots());

  // Company settings state
  const [phoneInput, setPhoneInput] = useState(config.phone);
  const [capacityInput, setCapacityInput] = useState(config.slotCapacity.toString());
  const [adminPasswordInput, setAdminPasswordInput] = useState(config.adminPassword || '1234');
  const [newTechName, setNewTechName] = useState('');
  const [techniciansList, setTechniciansList] = useState<string[]>(config.technicians || []);
  
  // Custom Prices state for the Pricing table
  const [customPricesState, setCustomPricesState] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    SERVICE_CATEGORIES.forEach((cat) => {
      cat.options.forEach((opt) => {
        initial[opt.id] = getOptionPrice(opt.id, opt.price);
      });
    });
    return initial;
  });

  const [savedAlert, setSavedAlert] = useState<string | null>(null);

  // Available dates for slot blocker
  const availableDates = useMemo(() => getAvailableDates(14), []);
  const [selectedBlockerDate, setSelectedBlockerDate] = useState(availableDates[0]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const validPasswords = [
      '1234',
      'admin',
      '61986243873',
      '986243873',
      config.adminPassword || '1234'
    ];
    if (validPasswords.includes(pin.trim())) {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleStatusChange = (id: string, newStatus: Booking['status']) => {
    updateBookingStatus(id, newStatus);
    setBookings(getBookings());
  };

  const handleTechnicianAssign = (id: string, technicianName: string) => {
    updateBookingTechnician(id, technicianName);
    setBookings(getBookings());
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Excluir este agendamento permanentemente?')) {
      deleteBooking(id);
      setBookings(getBookings());
    }
  };

  const handleToggleBlock = (slot: TimeSlot) => {
    toggleBlockSlot(selectedBlockerDate.dateString, slot);
    setBlockedSlots(getBlockedSlots());
  };

  const handleToggleBlockFullDay = () => {
    toggleBlockFullDay(selectedBlockerDate.dateString);
    setBlockedSlots(getBlockedSlots());
  };

  const handlePriceChange = (optionId: string, value: string) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setCustomPricesState((prev) => ({
      ...prev,
      [optionId]: num,
    }));
  };

  const handleSavePrices = (e: FormEvent) => {
    e.preventDefault();
    const newConfig: CompanyConfig = {
      ...config,
      customPrices: { ...customPricesState },
    };
    saveCompanyConfig(newConfig);
    onUpdateConfig(newConfig);
    setSavedAlert('Tabela de preços atualizada com sucesso!');
    setTimeout(() => setSavedAlert(null), 3000);
  };

  const handleResetPricesToDefault = () => {
    if (window.confirm('Deseja restaurar todos os valores para o padrão inicial da empresa?')) {
      const reset: Record<string, number> = {};
      SERVICE_CATEGORIES.forEach((cat) => {
        cat.options.forEach((opt) => {
          reset[opt.id] = opt.price;
        });
      });
      setCustomPricesState(reset);
      const newConfig: CompanyConfig = {
        ...config,
        customPrices: {},
      };
      saveCompanyConfig(newConfig);
      onUpdateConfig(newConfig);
      setSavedAlert('Valores restaurados para o padrão original!');
      setTimeout(() => setSavedAlert(null), 3000);
    }
  };

  const handleAddTechnician = (e: FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;
    const updated = [...techniciansList, newTechName.trim()];
    setTechniciansList(updated);
    setNewTechName('');
    const newConfig: CompanyConfig = {
      ...config,
      technicians: updated,
    };
    saveCompanyConfig(newConfig);
    onUpdateConfig(newConfig);
  };

  const handleRemoveTechnician = (techToRemove: string) => {
    if (window.confirm(`Remover o técnico "${techToRemove}" da equipe?`)) {
      const updated = techniciansList.filter((t) => t !== techToRemove);
      setTechniciansList(updated);
      const newConfig: CompanyConfig = {
        ...config,
        technicians: updated,
      };
      saveCompanyConfig(newConfig);
      onUpdateConfig(newConfig);
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const rawNumber = phoneInput.replace(/\D/g, '');
    const formattedPhone = phoneInput.trim();
    const cap = Math.max(1, parseInt(capacityInput, 10) || 3);

    const newConfig: CompanyConfig = {
      ...config,
      phone: formattedPhone,
      whatsappRaw: rawNumber.length >= 10 ? (rawNumber.startsWith('55') ? rawNumber : `55${rawNumber}`) : config.whatsappRaw,
      slotCapacity: cap,
      adminPassword: adminPasswordInput.trim() || '1234',
      technicians: techniciansList,
    };

    saveCompanyConfig(newConfig);
    onUpdateConfig(newConfig);
    setSavedAlert('Configurações salvas com sucesso!');
    setTimeout(() => setSavedAlert(null), 3000);
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchTech = techFilter === 'all' 
        ? true 
        : techFilter === 'unassigned' 
        ? !b.assignedTechnician 
        : b.assignedTechnician === techFilter;
      return matchStatus && matchTech;
    });
  }, [bookings, statusFilter, techFilter]);

  const isDayFullyBlocked = useMemo(() => {
    return TIME_SLOTS.every((slot) =>
      blockedSlots.some((b) => b.date === selectedBlockerDate.dateString && b.timeSlot === slot)
    );
  }, [blockedSlots, selectedBlockerDate]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="admin-modal-container"
        className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-emerald-950 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/80 flex items-center justify-center text-emerald-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Painel de Gestão e Técnicos</h2>
              <p className="text-xs text-emerald-300/80">DR Limpa Tudo DF • Administração</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isAuthenticated ? (
          /* Authentication Screen */
          <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Acesso Restrito do Administrador</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Gerencie a escala dos técnicos, aprove agendamentos, altere preços e bloqueie horários. (Senha padrão: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-emerald-800">1234</code> ou <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-emerald-800">admin</code>)
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full max-w-xs space-y-3 pt-2">
              <input
                type="password"
                placeholder="Digite a senha"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError(false);
                }}
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center tracking-widest text-lg font-bold focus:outline-none focus:border-emerald-700"
              />
              {pinError && (
                <p className="text-xs font-semibold text-rose-600">Senha incorreta. Tente 1234 ou admin.</p>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-sm transition-colors shadow-md active:scale-95"
              >
                Acessar Painel
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <>
            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-2 sm:px-4 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('bookings')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 shrink-0 transition-colors ${
                  activeTab === 'bookings'
                    ? 'border-emerald-800 text-emerald-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Agendamentos ({bookings.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('prices')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 shrink-0 transition-colors ${
                  activeTab === 'prices'
                    ? 'border-emerald-800 text-emerald-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>Mudar Valores</span>
              </button>

              <button
                onClick={() => setActiveTab('slots')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 shrink-0 transition-colors ${
                  activeTab === 'slots'
                    ? 'border-emerald-800 text-emerald-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Bloquear Horários</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 shrink-0 transition-colors ${
                  activeTab === 'settings'
                    ? 'border-emerald-800 text-emerald-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Equipe & Senha</span>
              </button>
            </div>

            {savedAlert && (
              <div className="mx-4 mt-3 p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{savedAlert}</span>
              </div>
            )}

            {/* TAB 1: BOOKINGS & TECHNICIANS */}
            {activeTab === 'bookings' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3 text-slate-800">
                {/* Filters */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-xs font-bold text-slate-700">Status:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {['all', 'Pendente', 'Confirmado', 'Em Andamento', 'Concluído', 'Cancelado'].map((st) => (
                        <button
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                            statusFilter === st
                              ? 'bg-emerald-900 text-white shadow-xs'
                              : 'bg-white border border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          {st === 'all' ? 'Todos' : st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Technician Filter */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                    <span className="text-xs font-bold text-slate-700 shrink-0">Filtrar por Técnico:</span>
                    <select
                      value={techFilter}
                      onChange={(e) => setTechFilter(e.target.value)}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-emerald-700"
                    >
                      <option value="all">Todos os Técnicos</option>
                      <option value="unassigned">Sem técnico atribuído</option>
                      {techniciansList.map((tech) => (
                        <option key={tech} value={tech}>
                          {tech}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredBookings.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Calendar className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-semibold">Nenhum agendamento com os filtros selecionados</p>
                  </div>
                ) : (
                  filteredBookings.map((b) => {
                    const cleanPhone = b.customerPhone.replace(/\D/g, '');
                    const customerWaUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(
                      `Olá ${b.customerName}, aqui é da DR Limpa Tudo DF! Confirmando seu agendamento de higienização (${b.categoryTitle} - ${b.optionName}) para ${b.formattedDate} às ${b.timeSlot}. Valor: R$ ${b.price || 'A combinar'}.`
                    )}`;
                    
                    const techWorkOrderMsg = buildTechnicianWorkOrder(b, config.name);
                    const techWaUrl = `https://wa.me/?text=${techWorkOrderMsg}`;

                    return (
                      <div
                        key={b.id}
                        className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-emerald-500/40 transition-colors"
                      >
                        {/* Header card with category, price and status */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                                {b.categoryTitle}
                              </span>
                              <span className="text-xs font-bold text-emerald-950 bg-emerald-100/70 px-2 py-0.5 rounded">
                                R$ {b.totalPrice || b.price || 150},00
                              </span>
                              {b.items && b.items.length > 1 && (
                                <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                                  {b.items.length} itens somados
                                </span>
                              )}
                              <span className="text-[11px] text-slate-400">
                                {new Date(b.createdAt).toLocaleDateString('pt-BR')}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-slate-900 mt-1">
                              {b.optionName} • {b.customerName}
                            </h4>
                            {b.items && b.items.length > 0 && (
                              <div className="mt-1.5 space-y-1">
                                {b.items.map((it) => (
                                  <div key={it.id} className="text-[11px] text-slate-600 bg-slate-100/80 px-2 py-0.5 rounded flex items-center justify-between">
                                    <span>• {it.categoryTitle} - {it.optionName} ({it.quantity}x)</span>
                                    <span className="font-bold text-slate-800">R$ {it.totalPrice},00</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Status select dropdown */}
                          <select
                            value={b.status}
                            onChange={(e) => handleStatusChange(b.id, e.target.value as Booking['status'])}
                            className={`text-xs font-bold rounded-lg px-2.5 py-1 border cursor-pointer shrink-0 ${
                              b.status === 'Confirmado'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : b.status === 'Em Andamento'
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                                : b.status === 'Concluído'
                                ? 'bg-blue-50 border-blue-300 text-blue-800'
                                : b.status === 'Cancelado'
                                ? 'bg-rose-50 border-rose-300 text-rose-800'
                                : 'bg-amber-50 border-amber-300 text-amber-800'
                            }`}
                          >
                            <option value="Pendente">Pendente</option>
                            <option value="Confirmado">Confirmado</option>
                            <option value="Em Andamento">Em Andamento</option>
                            <option value="Concluído">Concluído</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </div>

                        {/* Booking specifics */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                            <span>{b.formattedDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-emerald-700" />
                            <span className="font-bold text-slate-900">Horário: {b.timeSlot}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-emerald-700" />
                            <span className="font-medium">{b.customerPhone}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">Pagamento: {b.paymentMethod}</span>
                          </div>
                          <div className="flex items-start gap-1.5 sm:col-span-2">
                            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                            <span>
                              <strong>{b.address.cityOrRegion}</strong> - {b.address.street} {b.address.complement ? `(${b.address.complement})` : ''}
                            </span>
                          </div>
                          {b.notes && (
                            <div className="sm:col-span-2 text-slate-500 italic bg-white p-1.5 rounded border border-slate-200/60">
                              Obs do cliente: "{b.notes}"
                            </div>
                          )}
                        </div>

                        {/* TECHNICIAN ASSIGNMENT ROW */}
                        <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            <UserCheck className="w-4 h-4 text-emerald-800 shrink-0" />
                            <span className="text-xs font-bold text-emerald-950 shrink-0">Técnico:</span>
                            <select
                              value={b.assignedTechnician || ''}
                              onChange={(e) => handleTechnicianAssign(b.id, e.target.value)}
                              className="text-xs font-semibold px-2 py-1 rounded-lg border border-emerald-300 bg-white text-emerald-900 focus:outline-none focus:ring-1 focus:ring-emerald-700 flex-1 sm:flex-initial"
                            >
                              <option value="">-- Selecione o Técnico --</option>
                              {techniciansList.map((t) => (
                                <option key={t} value={t}>
                                  {t}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Button to send work order directly to technician */}
                          <a
                            href={techWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white shadow-xs transition-colors shrink-0"
                            title="Enviar ficha completa para o técnico no WhatsApp"
                          >
                            <Send className="w-3 h-3" />
                            <span>Enviar OS ao Técnico</span>
                          </a>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                          <a
                            href={customerWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#25D366] hover:underline"
                          >
                            <MessageSquare className="w-4 h-4 fill-current" />
                            <span>Falar com Cliente no WhatsApp</span>
                          </a>

                          <button
                            onClick={() => handleDelete(b.id)}
                            className="text-xs text-slate-400 hover:text-rose-600 font-medium"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 2: EDIT PRICES (MUDANÇA DE VALORES) */}
            {activeTab === 'prices' && (
              <form onSubmit={handleSavePrices} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-slate-800">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-emerald-950 font-bold">Gestão dos Preços dos Serviços</strong>
                      <span>Altere o valor em Reais (R$) de qualquer estofado. Os novos preços serão exibidos imediatamente para os clientes no catálogo e no agendamento.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetPricesToDefault}
                    className="shrink-0 text-[11px] font-bold text-emerald-800 hover:underline flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-emerald-200 shadow-xs"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restaurar</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {SERVICE_CATEGORIES.map((cat) => (
                    <div key={cat.id} className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-black text-slate-900">{cat.title}</h4>
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                          {cat.options.length} modelos
                        </span>
                      </div>

                      <div className="space-y-2">
                        {cat.options.map((opt) => {
                          const currentVal = customPricesState[opt.id] ?? opt.price;
                          return (
                            <div
                              key={opt.id}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 text-xs"
                            >
                              <div className="flex-1 mr-3">
                                <span className="font-bold text-slate-900 block">{opt.name}</span>
                                <span className="text-[11px] text-slate-400">Padrão: R$ {opt.price},00</span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-bold text-slate-700">R$</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={currentVal}
                                  onChange={(e) => handlePriceChange(opt.id, e.target.value)}
                                  className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 text-sm font-black text-emerald-900 text-right focus:outline-none focus:border-emerald-700"
                                />
                                <span className="text-slate-400 font-medium">,00</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 sticky bottom-0 bg-white/95 backdrop-blur-sm p-2 border-t border-slate-200 -mx-4 -mb-4 sm:-mx-5 sm:-mb-5">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Salvar Preços Atualizados</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: SLOT BLOCKER (BLOQUEIO E LIBERAÇÃO) */}
            {activeTab === 'slots' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-slate-800">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    Selecione um dia e clique no horário (9h, 11h, 14h ou 16h) para <strong>bloquear ou liberar</strong> vagas para os clientes. Você também pode bloquear o dia completo.
                  </p>
                </div>

                {/* Day selector with quick block day */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Selecione o Dia para gerenciar:
                    </label>
                    <button
                      type="button"
                      onClick={handleToggleBlockFullDay}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                        isDayFullyBlocked
                          ? 'bg-emerald-800 border-emerald-800 text-white hover:bg-emerald-700'
                          : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                      }`}
                    >
                      {isDayFullyBlocked ? 'Liberar Dia Inteiro' : 'Bloquear Dia Inteiro'}
                    </button>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {availableDates.map((d) => {
                      const isSelected = selectedBlockerDate.dateString === d.dateString;
                      const hasBlock = blockedSlots.some((b) => b.date === d.dateString);

                      return (
                        <button
                          key={d.dateString}
                          onClick={() => setSelectedBlockerDate(d)}
                          className={`p-2.5 rounded-xl border text-center shrink-0 min-w-[58px] transition-all ${
                            isSelected
                              ? 'bg-emerald-950 border-emerald-950 text-white font-bold shadow-sm'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className={`text-[10px] uppercase ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                            {d.dayOfWeekShort}
                          </div>
                          <div className="text-base font-black my-0.5">{d.dayOfMonth}</div>
                          {hasBlock && (
                            <span className="w-2 h-2 rounded-full bg-rose-500 mx-auto block" title="Possui bloqueio" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4 slots toggle */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {TIME_SLOTS.map((slot) => {
                    const isBlocked = blockedSlots.some(
                      (b) => b.date === selectedBlockerDate.dateString && b.timeSlot === slot
                    );
                    const availability = getSlotAvailability(
                      selectedBlockerDate.dateString,
                      slot,
                      config.slotCapacity
                    );

                    return (
                      <div
                        key={slot}
                        className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                          isBlocked
                            ? 'bg-rose-50 border-rose-200 text-rose-900'
                            : 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-black">{slot}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            isBlocked ? 'bg-rose-200 text-rose-800' : 'bg-emerald-200 text-emerald-900'
                          }`}>
                            {isBlocked ? 'Bloqueado' : 'Disponível'}
                          </span>
                        </div>

                        <div className="text-xs my-2">
                          {isBlocked ? (
                            <span className="text-rose-600 font-semibold">Vagas fechadas no app</span>
                          ) : (
                            <span>{availability.available} de {config.slotCapacity} vagas livres</span>
                          )}
                        </div>

                        <button
                          onClick={() => handleToggleBlock(slot)}
                          className={`mt-2 py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                            isBlocked
                              ? 'bg-emerald-800 text-white hover:bg-emerald-700'
                              : 'bg-rose-700 text-white hover:bg-rose-600'
                          }`}
                        >
                          {isBlocked ? 'Desbloquear Horário' : 'Bloquear Horário'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: SETTINGS & TECHNICIANS TEAM */}
            {activeTab === 'settings' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6 text-slate-800">
                {/* Gestão de Técnicos */}
                <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/60 space-y-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-800" />
                    <h3 className="text-sm font-bold text-slate-900">Equipe de Técnicos de Campo</h3>
                  </div>
                  <p className="text-xs text-slate-500">
                    Cadastre os nomes dos técnicos da DR Limpa Tudo DF para poder escalá-los nos agendamentos e enviar ordens de serviço direto no WhatsApp deles.
                  </p>

                  {/* Add tech form */}
                  <form onSubmit={handleAddTechnician} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nome do técnico (Ex: Carlos - Equipe Sul)"
                      value={newTechName}
                      onChange={(e) => setNewTechName(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-emerald-700 bg-white"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar</span>
                    </button>
                  </form>

                  {/* Tech List */}
                  <div className="space-y-1.5 pt-1">
                    {techniciansList.map((t) => (
                      <div
                        key={t}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 text-xs"
                      >
                        <span className="font-semibold text-slate-800">{t}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTechnician(t)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Remover técnico"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dados da Empresa & Senha */}
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-800" />
                    <span>Senha de Acesso & Contato da Empresa</span>
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Senha do Administrador
                    </label>
                    <input
                      type="text"
                      required
                      value={adminPasswordInput}
                      onChange={(e) => setAdminPasswordInput(e.target.value)}
                      placeholder="Ex: 1234 ou sua senha secreta"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-emerald-950 focus:outline-none focus:border-emerald-700"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Senha utilizada para abrir este painel de administração.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Telefone / WhatsApp da Empresa (DF)
                    </label>
                    <input
                      type="text"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="(61) 98624-3873"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Número que recebe os agendamentos dos clientes.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Capacidade Simultânea por Horário (Vagas)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      required
                      value={capacityInput}
                      onChange={(e) => setCapacityInput(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Quantos atendimentos podem ser agendados simultaneamente em cada turno (9h, 11h, 14h, 16h).
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-colors"
                    >
                      Salvar Alterações
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
