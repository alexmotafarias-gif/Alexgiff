export interface ServiceOption {
  id: string;
  name: string;
  price: number;
  priceNote?: string;
  estimatedTime?: string;
  popular?: boolean;
}

export interface ServiceCategory {
  id: string;
  title: string;
  shortDescription: string;
  image: string;
  badge: string;
  minPrice?: number;
  options: ServiceOption[];
}

export type TimeSlot = '9h' | '11h' | '14h' | '16h';

export interface BookingItem {
  id: string; // unique item id
  categoryId: string;
  categoryTitle: string;
  optionId: string;
  optionName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Booking {
  id: string;
  createdAt: string;
  items?: BookingItem[];
  totalPrice?: number;
  categoryId: string;
  categoryTitle: string;
  optionId: string;
  optionName: string;
  price?: number;
  date: string; // YYYY-MM-DD
  formattedDate: string;
  timeSlot: TimeSlot;
  customerName: string;
  customerPhone: string;
  address: {
    cityOrRegion: string;
    street: string;
    complement?: string;
  };
  paymentMethod: 'PIX' | 'Cartão' | 'Dinheiro' | 'A combinar';
  notes?: string;
  status: 'Pendente' | 'Confirmado' | 'Em Andamento' | 'Concluído' | 'Cancelado';
  assignedTechnician?: string;
}

export interface BlockedSlot {
  date: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  reason?: string;
}

export interface CompanyConfig {
  name: string;
  phone: string;
  whatsappRaw: string;
  pixKey?: string;
  slotCapacity: number; // default 3 vagas per slot
  adminPassword?: string;
  technicians: string[];
  customPrices?: Record<string, number>;
}

