import { TimeSlot } from '../types';

export const TIME_SLOTS: TimeSlot[] = ['9h', '11h', '14h', '16h'];

export interface AvailableDate {
  dateString: string; // 'YYYY-MM-DD'
  dayOfWeekShort: string; // 'QUI', 'SEX', 'SÁB', 'SEG', etc.
  dayOfMonth: number; // 13, 14, 15...
  monthShort: string; // 'AGO', 'SET'...
  fullFormatted: string; // 'Quinta-feira, 13 de Agosto'
  isToday: boolean;
}

const WEEKDAY_NAMES_SHORT = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MONTH_NAMES_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const MONTH_NAMES_FULL = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
const WEEKDAY_NAMES_FULL = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado'
];

/**
 * Returns available business days (Monday to Saturday, skipping Sunday) for the next 14-21 days
 */
export function getAvailableDates(daysCount = 14): AvailableDate[] {
  const dates: AvailableDate[] = [];
  const today = new Date();
  
  let current = new Date(today);
  // If today is past 16:30, or if today is Sunday, we can start considering appointments
  let added = 0;
  let attempts = 0;

  while (added < daysCount && attempts < 35) {
    attempts++;
    const dayOfWeek = current.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    // Skip Sunday (0) as per requirements: "segunda a sabado"
    if (dayOfWeek !== 0) {
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;

      const isToday =
        today.getFullYear() === current.getFullYear() &&
        today.getMonth() === current.getMonth() &&
        today.getDate() === current.getDate();

      dates.push({
        dateString,
        dayOfWeekShort: WEEKDAY_NAMES_SHORT[dayOfWeek],
        dayOfMonth: current.getDate(),
        monthShort: MONTH_NAMES_SHORT[current.getMonth()],
        fullFormatted: `${WEEKDAY_NAMES_FULL[dayOfWeek]}, ${current.getDate()} de ${MONTH_NAMES_FULL[current.getMonth()]}`,
        isToday,
      });
      added++;
    }

    // Move to next day
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

export function formatFriendlyDate(dateString: string): string {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const d = new Date(year, month, day);
  return `${WEEKDAY_NAMES_FULL[d.getDay()]}, ${day} de ${MONTH_NAMES_FULL[month]}`;
}
