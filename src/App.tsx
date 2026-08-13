import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  CalendarCheck, 
  CheckCircle2, 
  Award, 
  Droplet, 
  Wind, 
  Search,
  MessageSquare,
  ShoppingBag,
  ArrowRight,
  Plus
} from 'lucide-react';
import { 
  ServiceCategory, 
  Booking, 
  BookingItem,
  CompanyConfig 
} from './types';
import { SERVICE_CATEGORIES } from './data/servicesData';
import { 
  getCompanyConfig, 
  getBookings, 
  getCartItems,
  getWhatsAppDirectUrl 
} from './utils/storage';
import { Header } from './components/Header';
import { ServiceCard } from './components/ServiceCard';
import { BookingModal } from './components/BookingModal';
import { SuccessModal } from './components/SuccessModal';
import { AdminModal } from './components/AdminModal';
import { MyBookingsModal } from './components/MyBookingsModal';
import { WhatsAppButton } from './components/WhatsAppButton';

export default function App() {
  const [config, setConfig] = useState<CompanyConfig>(getCompanyConfig());
  const [bookings, setBookings] = useState<Booking[]>(getBookings());
  const [cartItems, setCartItems] = useState<BookingItem[]>(getCartItems());
  
  // Selected category for booking modal
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  
  // Confirmed booking for success modal
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Modal states
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  const refreshBookingsAndCart = () => {
    setBookings(getBookings());
    setCartItems(getCartItems());
  };

  useEffect(() => {
    refreshBookingsAndCart();
  }, [isBookingModalOpen, confirmedBooking]);

  const handleOpenCategory = (cat: ServiceCategory) => {
    setSelectedCategory(cat);
    setIsBookingModalOpen(true);
  };

  const handleOpenSubfolderDirect = () => {
    setSelectedCategory(null);
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = (newBooking: Booking) => {
    setIsBookingModalOpen(false);
    setSelectedCategory(null);
    setConfirmedBooking(newBooking);
    refreshBookingsAndCart();
  };

  const filteredCategories = SERVICE_CATEGORIES.filter((cat) => {
    if (!searchTerm.trim()) return true;
    const query = searchTerm.toLowerCase();
    return (
      cat.title.toLowerCase().includes(query) ||
      cat.shortDescription.toLowerCase().includes(query) ||
      cat.options.some((opt) => opt.name.toLowerCase().includes(query))
    );
  });

  const cartTotalSum = useMemo(() => {
    return cartItems.reduce((sum, it) => sum + it.totalPrice, 0);
  }, [cartItems]);

  const cartTotalCount = useMemo(() => {
    return cartItems.reduce((sum, it) => sum + it.quantity, 0);
  }, [cartItems]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-start text-slate-800 font-sans selection:bg-emerald-200">
      {/* Mobile App Canvas Container */}
      <main className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col pb-28 overflow-x-hidden">
        
        {/* Header with Hero Banner */}
        <Header 
          config={config}
          onOpenAdmin={() => setIsAdminOpen(true)}
          onOpenMyBookings={() => setIsMyBookingsOpen(true)}
          onOpenSubfolder={handleOpenSubfolderDirect}
          bookingsCount={bookings.length}
          subfolderCount={cartTotalCount}
        />

        {/* Section: Nossos Serviços */}
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-end justify-between mb-1">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Nossos serviços
            </h2>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
              DF & Região
            </span>
          </div>
          <p className="text-xs text-slate-500 font-normal leading-relaxed">
            Adicione 1, 2 ou mais estofados à sua subpasta para agendamento conjunto com soma automática.
          </p>

          {/* Quick Search */}
          <div className="relative mt-3">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="search-services-input"
              type="text"
              placeholder="Buscar por sofá, colchão, cadeira, poltrona..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-700 focus:bg-white transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Grid 2-columns for Service Cards */}
        <div className="px-4 py-2">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-sm font-semibold text-slate-600">Nenhum serviço encontrado</p>
              <p className="text-xs text-slate-400 mt-1">Tente pesquisar por outro termo.</p>
              <button
                onClick={() => setSearchTerm('')}
                className="mt-3 px-3 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-semibold"
              >
                Limpar busca
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredCategories.map((category) => (
                <ServiceCard
                  key={category.id}
                  category={category}
                  onSelect={handleOpenCategory}
                />
              ))}
            </div>
          )}
        </div>

        {/* Trust & Quality Highlights Banner */}
        <div className="px-4 mt-6">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-900 to-slate-900 text-white p-4.5 shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-300" />
              <h4 className="font-extrabold text-sm text-white">
                Por que agendar com a DR Limpa Tudo DF?
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px]">
              <div className="flex items-start gap-2 bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <Droplet className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-white">Extração Profunda</span>
                  <span className="text-emerald-100/80">Remove ácaros e sujeiras</span>
                </div>
              </div>

              <div className="flex items-start gap-2 bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <Wind className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-white">Secagem Ágil</span>
                  <span className="text-emerald-100/80">Pronto no mesmo dia</span>
                </div>
              </div>

              <div className="flex items-start gap-2 bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <Clock className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-white">4 Horários no DF</span>
                  <span className="text-emerald-100/80">9h, 11h, 14h e 16h</span>
                </div>
              </div>

              <div className="flex items-start gap-2 bg-white/10 rounded-xl p-2.5 backdrop-blur-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-white">Soma de Itens</span>
                  <span className="text-emerald-100/80">Junte tudo em 1 visita</span>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="pt-1">
              <a
                href={getWhatsAppDirectUrl(config.whatsappRaw)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-sm"
              >
                <MessageSquare className="w-4 h-4 fill-white text-[#25D366]" />
                <span>Tirar Dúvidas no WhatsApp: {config.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <footer className="px-4 mt-8 text-center text-slate-400 text-xs">
          <p className="font-bold text-slate-600">{config.name}</p>
          <p className="text-[11px] mt-0.5">Higienização e Blindagem de Estofados em Brasília e Entorno</p>
          <p className="text-[10px] text-slate-400 mt-2">Segunda a Sábado • 9h às 18h</p>
        </footer>

        {/* Floating Cart / Subpasta Bar (if items in cart) */}
        {cartItems.length > 0 && !isBookingModalOpen && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[92%] max-w-sm z-40 animate-in slide-in-from-bottom duration-300">
            <button
              onClick={handleOpenSubfolderDirect}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-950 text-white shadow-2xl border border-emerald-500/40 flex items-center justify-between hover:bg-emerald-900 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black text-sm shadow-xs">
                  {cartTotalCount}
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Subpasta de Itens</span>
                  <span className="text-[11px] text-emerald-300">Total Somado: <strong>R$ {cartTotalSum},00</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
                <span>Finalizar</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </div>
            </button>
          </div>
        )}

        {/* Floating WhatsApp Action Pill (when no cart bar or above it) */}
        {cartItems.length === 0 && <WhatsAppButton config={config} />}

        {/* Booking Modal with Subfolder & Multi-item calculation */}
        {isBookingModalOpen && (
          <BookingModal
            initialCategory={selectedCategory}
            config={config}
            onClose={() => {
              setIsBookingModalOpen(false);
              setSelectedCategory(null);
              refreshBookingsAndCart();
            }}
            onSuccess={handleBookingSuccess}
          />
        )}

        {/* Success Confirmation Modal with WhatsApp Direct Trigger */}
        {confirmedBooking && (
          <SuccessModal
            booking={confirmedBooking}
            config={config}
            onClose={() => {
              setConfirmedBooking(null);
              refreshBookingsAndCart();
            }}
          />
        )}

        {/* My Bookings Modal */}
        {isMyBookingsOpen && (
          <MyBookingsModal
            config={config}
            onClose={() => setIsMyBookingsOpen(false)}
            onRefresh={refreshBookingsAndCart}
          />
        )}

        {/* Admin Dashboard */}
        {isAdminOpen && (
          <AdminModal
            config={config}
            onUpdateConfig={(newConf) => setConfig(newConf)}
            onClose={() => {
              setIsAdminOpen(false);
              refreshBookingsAndCart();
            }}
          />
        )}
      </main>
    </div>
  );
}
