import React, { useState, useMemo, FormEvent, ChangeEvent, useEffect } from 'react';
import { 
  ChevronLeft, 
  Clock, 
  Check, 
  Calendar, 
  MapPin, 
  User, 
  Phone, 
  CreditCard, 
  Sparkles, 
  ArrowRight,
  AlertCircle,
  Plus,
  Minus,
  Trash2,
  FolderPlus,
  Layers,
  ShoppingBag,
  DollarSign,
  ChevronDown
} from 'lucide-react';
import { 
  ServiceCategory, 
  ServiceOption, 
  TimeSlot, 
  Booking, 
  BookingItem,
  CompanyConfig 
} from '../types';
import { 
  getAvailableDates, 
  TIME_SLOTS, 
  AvailableDate 
} from '../utils/dateUtils';
import { 
  getSlotAvailability, 
  saveBooking, 
  getOptionPrice,
  getCartItems,
  saveCartItems,
  clearCartItems,
  buildWhatsAppMessage,
  getWhatsAppDirectUrl
} from '../utils/storage';
import { DF_REGIONS, SERVICE_CATEGORIES } from '../data/servicesData';

interface BookingModalProps {
  initialCategory?: ServiceCategory | null;
  config: CompanyConfig;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export function BookingModal({ initialCategory, config, onClose, onSuccess }: BookingModalProps) {
  // Items in the multi-item subfolder / cart
  const [items, setItems] = useState<BookingItem[]>(() => {
    const existing = getCartItems();
    if (existing.length > 0) return existing;
    if (initialCategory && initialCategory.options.length > 0) {
      const opt = initialCategory.options[0];
      const effectivePrice = getOptionPrice(opt.id, opt.price);
      return [{
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        categoryId: initialCategory.id,
        categoryTitle: initialCategory.title,
        optionId: opt.id,
        optionName: opt.name,
        quantity: 1,
        unitPrice: effectivePrice,
        totalPrice: effectivePrice,
      }];
    }
    return [];
  });

  // Whenever initialCategory changes and items is empty or user picks a new category
  useEffect(() => {
    if (initialCategory && items.length === 0) {
      const opt = initialCategory.options[0];
      const effectivePrice = getOptionPrice(opt.id, opt.price);
      const newItem: BookingItem = {
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        categoryId: initialCategory.id,
        categoryTitle: initialCategory.title,
        optionId: opt.id,
        optionName: opt.name,
        quantity: 1,
        unitPrice: effectivePrice,
        totalPrice: effectivePrice,
      };
      const updated = [newItem];
      setItems(updated);
      saveCartItems(updated);
    }
  }, [initialCategory]);

  // Sync items to localStorage
  useEffect(() => {
    saveCartItems(items);
  }, [items]);

  // Quick "Add another item" selector state inside the modal
  const [isAddingMore, setIsAddingMore] = useState(false);
  const [pickerCategoryId, setPickerCategoryId] = useState<string>(
    initialCategory ? initialCategory.id : SERVICE_CATEGORIES[0].id
  );
  const selectedPickerCategory = useMemo(() => {
    return SERVICE_CATEGORIES.find((c) => c.id === pickerCategoryId) || SERVICE_CATEGORIES[0];
  }, [pickerCategoryId]);

  const [pickerOptionId, setPickerOptionId] = useState<string>(
    selectedPickerCategory.options[0]?.id || ''
  );

  // Update picker option when category changes
  useEffect(() => {
    if (selectedPickerCategory.options.length > 0) {
      setPickerOptionId(selectedPickerCategory.options[0].id);
    }
  }, [pickerCategoryId]);

  // Date selection
  const availableDates = useMemo(() => getAvailableDates(14), []);
  const [selectedDate, setSelectedDate] = useState<AvailableDate>(availableDates[0]);

  // Time slot selection
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot>('11h');

  // Customer information
  const [step, setStep] = useState<'selection' | 'details'>('selection');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cityRegion, setCityRegion] = useState(DF_REGIONS[1]); // Águas Claras default
  const [streetAddress, setStreetAddress] = useState('');
  const [complement, setComplement] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Booking['paymentMethod']>('PIX');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Total sum of all items in subfolder
  const totalSum = useMemo(() => {
    return items.reduce((sum, it) => sum + it.totalPrice, 0);
  }, [items]);

  const totalItemsCount = useMemo(() => {
    return items.reduce((sum, it) => sum + it.quantity, 0);
  }, [items]);

  // Check slot availability for the selected date & slot
  const slotAvailabilityMap = useMemo(() => {
    const map: Record<TimeSlot, { available: number; isFull: boolean; isBlocked: boolean }> = {
      '9h': getSlotAvailability(selectedDate.dateString, '9h', config.slotCapacity),
      '11h': getSlotAvailability(selectedDate.dateString, '11h', config.slotCapacity),
      '14h': getSlotAvailability(selectedDate.dateString, '14h', config.slotCapacity),
      '16h': getSlotAvailability(selectedDate.dateString, '16h', config.slotCapacity),
    };
    return map;
  }, [selectedDate, config.slotCapacity]);

  // Actions on cart items
  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setItems((prev) => {
      const updated = prev.map((item) => {
        if (item.id === itemId) {
          const newQty = Math.max(1, item.quantity + delta);
          return {
            ...item,
            quantity: newQty,
            totalPrice: newQty * item.unitPrice,
          };
        }
        return item;
      });
      return updated;
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  const handleAddNewItemToFolder = () => {
    const opt = selectedPickerCategory.options.find((o) => o.id === pickerOptionId) || selectedPickerCategory.options[0];
    if (!opt) return;

    const unitPrice = getOptionPrice(opt.id, opt.price);
    
    // Check if same option already exists
    const existingIndex = items.findIndex((it) => it.optionId === opt.id);
    if (existingIndex >= 0) {
      // Increase quantity
      setItems((prev) => {
        const next = [...prev];
        const current = next[existingIndex];
        const newQty = current.quantity + 1;
        next[existingIndex] = {
          ...current,
          quantity: newQty,
          totalPrice: newQty * current.unitPrice,
        };
        return next;
      });
    } else {
      // Add new item
      const newItem: BookingItem = {
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        categoryId: selectedPickerCategory.id,
        categoryTitle: selectedPickerCategory.title,
        optionId: opt.id,
        optionName: opt.name,
        quantity: 1,
        unitPrice,
        totalPrice: unitPrice,
      };
      setItems((prev) => [...prev, newItem]);
    }

    setIsAddingMore(false);
    setFormError('');
  };

  // Phone input formatting
  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    setCustomerPhone(value);
  };

  const handleProceedToDetails = () => {
    if (items.length === 0) {
      setFormError('Por favor, adicione pelo menos um item à sua subpasta para agendar.');
      return;
    }
    const currentAvailability = slotAvailabilityMap[selectedSlot];
    if (currentAvailability.isFull) {
      setFormError('Este horário está indisponível para o dia selecionado. Por favor, escolha outro horário ou data.');
      return;
    }
    setFormError('');
    setStep('details');
  };

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setFormError('Sua subpasta está vazia. Adicione um serviço para prosseguir.');
      return;
    }
    if (!customerName.trim()) {
      setFormError('Por favor, informe seu nome completo.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      setFormError('Por favor, informe um número de telefone/WhatsApp válido.');
      return;
    }
    if (!streetAddress.trim()) {
      setFormError('Por favor, informe o endereço / quadra do atendimento.');
      return;
    }

    const primaryItem = items[0];

    const newBooking: Booking = {
      id: `book_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      items: [...items],
      totalPrice: totalSum,
      categoryId: primaryItem.categoryId,
      categoryTitle: primaryItem.categoryTitle,
      optionId: primaryItem.optionId,
      optionName: items.length > 1 ? `${primaryItem.optionName} + ${items.length - 1} item(s)` : primaryItem.optionName,
      price: totalSum,
      date: selectedDate.dateString,
      formattedDate: selectedDate.fullFormatted,
      timeSlot: selectedSlot,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: {
        cityOrRegion: cityRegion,
        street: streetAddress.trim(),
        complement: complement.trim() || undefined,
      },
      paymentMethod,
      notes: notes.trim() || undefined,
      status: 'Pendente',
    };

    saveBooking(newBooking);
    clearCartItems();

    // Automatically open WhatsApp with all formatted details
    try {
      const waEncoded = buildWhatsAppMessage(newBooking, config.name);
      const waUrl = getWhatsAppDirectUrl(config.whatsappRaw, waEncoded);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.warn('Auto WhatsApp dispatch triggered', err);
    }

    onSuccess(newBooking);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="booking-modal-container"
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom duration-300"
      >
        {/* Header Bar */}
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <button
            id="back-booking-modal-btn"
            onClick={step === 'details' ? () => setStep('selection') : onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
            title="Voltar"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center flex-1 mx-2">
            <h2 className="text-base font-black text-slate-900 leading-tight flex items-center justify-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-emerald-800" />
              <span>{step === 'selection' ? 'Subpasta de Agendamento' : 'Finalizar Agendamento'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {step === 'selection' ? `${totalItemsCount} item(s) • Soma Automática` : 'Preencha seus dados para contato no DF'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2 py-1"
          >
            Fechar
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-6 flex-1 text-slate-800">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{formError}</span>
            </div>
          )}

          {step === 'selection' ? (
            <>
              {/* PASSO 1: SUBPASTA DE ITENS (SOMA DE 2 OU MAIS ITENS) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                      1
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Itens na Subpasta ({totalItemsCount})
                    </h3>
                  </div>

                  <span className="text-xs text-emerald-800 font-black bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Soma: R$ {totalSum},00
                  </span>
                </div>

                {/* List of items in folder */}
                {items.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 space-y-2">
                    <FolderPlus className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-xs font-bold text-slate-600">Nenhum item na sua subpasta ainda.</p>
                    <button
                      type="button"
                      onClick={() => setIsAddingMore(true)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-xs font-bold"
                    >
                      + Adicionar primeiro item
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-emerald-900/10 bg-emerald-50/40 shadow-xs flex items-center justify-between gap-2"
                      >
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-extrabold uppercase text-emerald-800 bg-emerald-100/70 px-1.5 py-0.5 rounded">
                            {item.categoryTitle}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                            {item.optionName}
                          </h4>
                          <span className="text-[11px] text-slate-500 font-medium">
                            R$ {item.unitPrice},00 / un
                          </span>
                        </div>

                        {/* Quantity controls + delete */}
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-xs">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, -1)}
                              disabled={item.quantity <= 1}
                              className="w-6 h-6 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30"
                              title="Diminuir"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-black text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, 1)}
                              className="w-6 h-6 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600"
                              title="Aumentar"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right min-w-[70px]">
                            <span className="text-xs font-black text-emerald-950 block">
                              R$ {item.totalPrice},00
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Remover da subpasta"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Expandable Box: Adicionar 2º ou Mais Itens */}
                {!isAddingMore ? (
                  <button
                    type="button"
                    onClick={() => setIsAddingMore(true)}
                    className="w-full py-2.5 px-3 rounded-2xl border-2 border-dashed border-emerald-600/40 hover:border-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                  >
                    <Plus className="w-4 h-4 text-emerald-800 stroke-[3]" />
                    <span>Adicionar +1 item ou estofado (Juntar e Somar)</span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/80 space-y-3 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-emerald-950 flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5 text-emerald-800" />
                        <span>Adicionar outro item à subpasta</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => setIsAddingMore(false)}
                        className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                      >
                        Cancelar
                      </button>
                    </div>

                    {/* Category Selector */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        1. Selecione a Categoria:
                      </label>
                      <select
                        value={pickerCategoryId}
                        onChange={(e) => setPickerCategoryId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 font-bold focus:outline-none focus:border-emerald-700"
                      >
                        {SERVICE_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Option / Model Selector */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        2. Selecione o Modelo / Tamanho:
                      </label>
                      <select
                        value={pickerOptionId}
                        onChange={(e) => setPickerOptionId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-800 font-semibold focus:outline-none focus:border-emerald-700"
                      >
                        {selectedPickerCategory.options.map((opt) => {
                          const effPrice = getOptionPrice(opt.id, opt.price);
                          return (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} — R$ {effPrice},00
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddNewItemToFolder}
                      className="w-full py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Confirmar e Incluir na Subpasta</span>
                    </button>
                  </div>
                )}
              </div>

              {/* PASSO 2: ESCOLHA O DIA */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">Escolha o dia</h3>
                  <span className="text-[11px] text-slate-400 ml-auto font-normal">
                    (Segunda a Sábado)
                  </span>
                </div>

                {/* Horizontal date selector */}
                <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1 no-scrollbar -mx-1 px-1">
                  {availableDates.map((item) => {
                    const isSelected = selectedDate.dateString === item.dateString;
                    return (
                      <button
                        key={item.dateString}
                        type="button"
                        onClick={() => {
                          setSelectedDate(item);
                          setFormError('');
                        }}
                        className={`flex flex-col items-center justify-center min-w-[62px] py-2.5 px-2 rounded-2xl border transition-all text-center shrink-0 ${
                          isSelected
                            ? 'bg-emerald-950 border-emerald-950 text-white shadow-md'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                          {item.dayOfWeekShort}
                        </span>
                        <span className={`text-xl font-black my-0.5 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                          {item.dayOfMonth}
                        </span>
                        <span className={`text-[10px] font-semibold uppercase ${isSelected ? 'text-emerald-300' : 'text-slate-400'}`}>
                          {item.monthShort}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PASSO 3: ESCOLHA O HORÁRIO */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">Escolha o horário</h3>
                  <span className="text-[11px] text-slate-400 ml-auto font-normal">
                    4 horários livres/dia
                  </span>
                </div>

                {/* 2x2 Slot Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    const availability = slotAvailabilityMap[slot];
                    const isFull = availability.isFull;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isFull}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setFormError('');
                        }}
                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                          isFull
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                            : isSelected
                            ? 'border-emerald-800 bg-emerald-50/70 shadow-xs ring-2 ring-emerald-800/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span className={`text-lg font-bold ${isSelected ? 'text-emerald-950' : 'text-slate-900'}`}>
                          {slot}
                        </span>
                        <span className={`text-xs mt-0.5 font-medium ${
                          isFull
                            ? 'text-rose-500 font-semibold'
                            : isSelected
                            ? 'text-emerald-700 font-semibold'
                            : 'text-emerald-600'
                        }`}>
                          {isFull 
                            ? 'Esgotado' 
                            : `${availability.available} vaga(s)`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            /* PASSO 4: FORMULÁRIO DE DETALHES E ENDEREÇO NO DF */
            <form onSubmit={handleConfirmBooking} className="space-y-4">
              {/* Summary Pill with Price */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-900 font-bold text-sm">
                  <span>Itens na Subpasta ({totalItemsCount})</span>
                  <span className="text-emerald-900 font-black text-base">R$ {totalSum},00</span>
                </div>

                <div className="text-[11px] text-slate-600 space-y-0.5 border-t border-emerald-200/60 pt-1.5">
                  {items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>• {it.categoryTitle} ({it.optionName}) x{it.quantity}</span>
                      <span className="font-semibold text-slate-800">R$ {it.totalPrice},00</span>
                    </div>
                  ))}
                </div>

                <div className="text-slate-600 flex items-center justify-between pt-1 border-t border-emerald-200/60">
                  <span className="flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    {selectedDate.fullFormatted}
                  </span>
                  <span className="font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                    Horário: {selectedSlot}
                  </span>
                </div>
              </div>

              {/* Nome */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nome Completo *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="input-customer-name"
                    type="text"
                    required
                    placeholder="Ex: Alex Mota"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Telefone / WhatsApp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp com DDD *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="input-customer-phone"
                    type="tel"
                    required
                    placeholder="(61) 98624-3873"
                    value={customerPhone}
                    onChange={handlePhoneChange}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Região Administrativa do DF */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Região / Cidade no DF *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    id="select-customer-region"
                    value={cityRegion}
                    onChange={(e) => setCityRegion(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                  >
                    {DF_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Endereço / Quadra */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Endereço / Quadra / Rua / Bloco *
                </label>
                <input
                  id="input-customer-street"
                  type="text"
                  required
                  placeholder="Ex: Rua 25 Sul, Lote 12, Residencial..."
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              {/* Complemento */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Apartamento / Casa / Ponto de Referência (Opcional)
                </label>
                <input
                  id="input-customer-complement"
                  type="text"
                  placeholder="Ex: Apto 402, Bloco B"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              {/* Forma de Pagamento */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Forma de Pagamento Preferida
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['PIX', 'Cartão', 'Dinheiro'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${
                        paymentMethod === method
                          ? 'border-emerald-800 bg-emerald-50 text-emerald-900 font-bold'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Observações sobre os estofados (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Tecido linho claro, mancha de café no colchão, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                />
              </div>
            </form>
          )}
        </div>

        {/* Bottom CTA Bar with Total Sum */}
        <div className="p-4 bg-white border-t border-slate-100 shadow-lg">
          {step === 'selection' ? (
            <button
              id="proceed-booking-btn"
              type="button"
              onClick={handleProceedToDetails}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-900 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-between shadow-md transition-all px-5"
            >
              <span>Confirmar data e horário</span>
              <span className="flex items-center gap-1.5 font-black text-emerald-200">
                R$ {totalSum},00 <ArrowRight className="w-4 h-4 text-white" />
              </span>
            </button>
          ) : (
            <button
              id="confirm-booking-btn"
              type="button"
              onClick={handleConfirmBooking}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-900 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-between shadow-md transition-all px-5"
            >
              <span>Concluir Agendamento</span>
              <span className="flex items-center gap-1.5 font-black text-emerald-200">
                R$ {totalSum},00 <Check className="w-4 h-4 text-white stroke-[3]" />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
