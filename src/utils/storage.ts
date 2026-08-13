import { Booking, BookingItem, CompanyConfig, BlockedSlot, TimeSlot } from '../types';
import { SERVICE_CATEGORIES } from '../data/servicesData';

export const DEFAULT_CONFIG: CompanyConfig = {
  name: 'DR Limpa Tudo DF',
  phone: '(61) 98624-3873',
  whatsappRaw: '5561986243873',
  pixKey: '61986243873',
  slotCapacity: 3,
  adminPassword: 'admin',
  technicians: ['Técnico 1 - Equipe Principal', 'Técnico 2 - Equipe Norte', 'Técnico 3 - Equipe Sul'],
  customPrices: {},
};

const STORAGE_KEYS = {
  BOOKINGS: 'dr_limpa_tudo_bookings_v2',
  BLOCKED_SLOTS: 'dr_limpa_tudo_blocked_v2',
  CONFIG: 'dr_limpa_tudo_config_v3',
  CART: 'dr_limpa_tudo_cart_items_v1',
};

export function getCartItems(): BookingItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CART);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading cart items', e);
  }
  return [];
}

export function saveCartItems(items: BookingItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving cart items', e);
  }
}

export function clearCartItems(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CART);
  } catch (e) {
    console.error('Error clearing cart items', e);
  }
}

export function getCompanyConfig(): CompanyConfig {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        ...DEFAULT_CONFIG,
        ...parsed,
        technicians: Array.isArray(parsed.technicians) && parsed.technicians.length > 0 ? parsed.technicians : DEFAULT_CONFIG.technicians,
        customPrices: parsed.customPrices || {},
      };
    }
  } catch (e) {
    console.error('Error reading company config', e);
  }
  return DEFAULT_CONFIG;
}

export function saveCompanyConfig(config: CompanyConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  } catch (e) {
    console.error('Error saving company config', e);
  }
}

export function getOptionPrice(optionId: string, defaultPrice: number): number {
  const config = getCompanyConfig();
  if (config.customPrices && typeof config.customPrices[optionId] === 'number') {
    return config.customPrices[optionId];
  }
  return defaultPrice;
}

export function getBookings(): Booking[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading bookings', e);
  }
  return [];
}

export function saveBooking(booking: Booking): void {
  const list = getBookings();
  const updated = [booking, ...list];
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving booking', e);
  }
}

export function updateBookingStatus(id: string, status: Booking['status']): void {
  const list = getBookings();
  const updated = list.map((b) => (b.id === id ? { ...b, status } : b));
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error updating booking status', e);
  }
}

export function updateBookingTechnician(id: string, assignedTechnician?: string): void {
  const list = getBookings();
  const updated = list.map((b) => (b.id === id ? { ...b, assignedTechnician: assignedTechnician || undefined } : b));
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error updating booking technician', e);
  }
}

export function deleteBooking(id: string): void {
  const list = getBookings();
  const updated = list.filter((b) => b.id !== id);
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting booking', e);
  }
}

export function getBlockedSlots(): BlockedSlot[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BLOCKED_SLOTS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading blocked slots', e);
  }
  return [];
}

export function toggleBlockSlot(date: string, timeSlot: TimeSlot, reason?: string): void {
  const list = getBlockedSlots();
  const exists = list.some((s) => s.date === date && s.timeSlot === timeSlot);
  let updated: BlockedSlot[];
  if (exists) {
    updated = list.filter((s) => !(s.date === date && s.timeSlot === timeSlot));
  } else {
    updated = [...list, { date, timeSlot, reason: reason || 'Bloqueado pelo administrador' }];
  }
  try {
    localStorage.setItem(STORAGE_KEYS.BLOCKED_SLOTS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error toggling blocked slot', e);
  }
}

export function toggleBlockFullDay(date: string, slots: TimeSlot[] = ['9h', '11h', '14h', '16h']): void {
  const list = getBlockedSlots();
  const allBlocked = slots.every((slot) => list.some((s) => s.date === date && s.timeSlot === slot));
  let updated: BlockedSlot[];
  if (allBlocked) {
    // Unblock all for this day
    updated = list.filter((s) => s.date !== date);
  } else {
    // Block all remaining slots for this day
    const remaining = slots.filter((slot) => !list.some((s) => s.date === date && s.timeSlot === slot));
    const newBlocked = remaining.map((slot) => ({ date, timeSlot: slot, reason: 'Dia bloqueado' }));
    updated = [...list, ...newBlocked];
  }
  try {
    localStorage.setItem(STORAGE_KEYS.BLOCKED_SLOTS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error toggling block full day', e);
  }
}

export function getSlotAvailability(
  date: string,
  timeSlot: TimeSlot,
  capacity = 3
): { available: number; isFull: boolean; isBlocked: boolean } {
  const blockedList = getBlockedSlots();
  const isBlocked = blockedList.some((b) => b.date === date && b.timeSlot === timeSlot);
  if (isBlocked) {
    return { available: 0, isFull: true, isBlocked: true };
  }

  const bookings = getBookings();
  const activeBookings = bookings.filter(
    (b) => b.date === date && b.timeSlot === timeSlot && b.status !== 'Cancelado'
  );

  const available = Math.max(0, capacity - activeBookings.length);
  return {
    available,
    isFull: available <= 0,
    isBlocked: false,
  };
}

export function formatBRL(value?: number): string {
  if (typeof value !== 'number') return 'Sob consulta';
  return `R$ ${value.toFixed(0)}`;
}

export function buildWhatsAppMessage(booking: Booking, companyName = 'DR Limpa Tudo DF'): string {
  const hasMultipleItems = booking.items && booking.items.length > 0;
  const totalPrice = booking.totalPrice || booking.price || 0;
  const priceDisplay = totalPrice > 0 ? `R$ ${totalPrice},00` : 'A combinar';

  let itemsSection = '';
  if (hasMultipleItems && booking.items) {
    const totalCount = booking.items.reduce((sum, it) => sum + it.quantity, 0);
    const itemListStr = booking.items
      .map((it, idx) => `  ${idx + 1}. *${it.categoryTitle}* - ${it.optionName} (${it.quantity}x) = R$ ${it.totalPrice},00`)
      .join('\n');
    itemsSection = `📋 *ITENS SOLICITADOS (${totalCount} item/itens):*\n${itemListStr}`;
  } else {
    itemsSection = `*Serviço:* ${booking.categoryTitle} - ${booking.optionName}`;
  }

  const text = `*Novo Agendamento - ${companyName}* 🛋️✨

${itemsSection}

💰 *VALOR TOTAL SOMADO:* ${priceDisplay}
📅 *Data:* ${booking.formattedDate}
⏰ *Horário:* ${booking.timeSlot}

👤 *Cliente:* ${booking.customerName}
📱 *Telefone/WhatsApp:* ${booking.customerPhone}
📍 *Região/Cidade DF:* ${booking.address.cityOrRegion}
🏠 *Endereço:* ${booking.address.street}${booking.address.complement ? ` (${booking.address.complement})` : ''}
💳 *Forma de Pagamento:* ${booking.paymentMethod}
${booking.notes ? `📝 *Observações:* ${booking.notes}` : ''}

_Agendamento com soma automática via aplicativo DR Limpa Tudo DF._`;

  return encodeURIComponent(text);
}

export function buildTechnicianWorkOrder(booking: Booking, companyName = 'DR Limpa Tudo DF'): string {
  const hasMultipleItems = booking.items && booking.items.length > 0;
  const totalPrice = booking.totalPrice || booking.price || 0;
  const priceDisplay = totalPrice > 0 ? `R$ ${totalPrice},00` : 'A combinar';

  let itemsSection = '';
  if (hasMultipleItems && booking.items) {
    const itemListStr = booking.items
      .map((it, idx) => `  • *${it.categoryTitle}* - ${it.optionName} (${it.quantity}x) -> R$ ${it.totalPrice},00`)
      .join('\n');
    itemsSection = `📋 *ITENS PARA HIGIENIZAR:*\n${itemListStr}`;
  } else {
    itemsSection = `🛋️ *Serviço:* ${booking.categoryTitle} - ${booking.optionName}`;
  }

  const text = `🛠️ *ORDEM DE SERVIÇO - ${companyName}* 🛠️

👤 *Técnico Escalado:* ${booking.assignedTechnician || 'Não atribuído'}
📅 *Data:* ${booking.formattedDate}
⏰ *Horário:* ${booking.timeSlot}

${itemsSection}
💰 *VALOR TOTAL A RECEBER:* ${priceDisplay} (${booking.paymentMethod})

📍 *Endereço do Cliente:*
- *Região:* ${booking.address.cityOrRegion}
- *Rua/Quadra:* ${booking.address.street} ${booking.address.complement ? `(${booking.address.complement})` : ''}

📱 *Contato do Cliente:*
- *Nome:* ${booking.customerName}
- *WhatsApp:* ${booking.customerPhone}
${booking.notes ? `\n📝 *Obs:* ${booking.notes}` : ''}

_Confirme o recebimento desta ordem de serviço._`;

  return encodeURIComponent(text);
}

export function getWhatsAppDirectUrl(rawNumber: string, message?: string): string {
  const cleanNumber = rawNumber.replace(/\D/g, '');
  if (message) {
    return `https://wa.me/${cleanNumber}?text=${message}`;
  }
  const defaultText = encodeURIComponent(
    'Olá, DR Limpa Tudo DF! Gostaria de informações e agendar um horário para higienização.'
  );
  return `https://wa.me/${cleanNumber}?text=${defaultText}`;
}

