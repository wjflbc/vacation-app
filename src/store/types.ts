export type VacationStrategy = 'spread' | 'cluster';
export type VacationTypeId = 'quick' | 'deep' | 'full' | 'micro';

export interface VacationType {
  id: VacationTypeId;
  label: string;
  icon: string;
  strategy: VacationStrategy;
  period: string;
  symptoms: string;
  description: string;
}

export const VACATION_TYPES: VacationType[] = [
  { id: 'micro', label: 'Мікро відновлення', icon: 'flight_takeoff', strategy: 'spread', period: 'від 1 до 3 днів', symptoms: 'Відволікає увагу від щоденного стресу', description: 'Перериває цикл стресу, знижує кортизол, відновлює робочу пам\'ять. Повторюйте кожні 4–6 тижнів.' },
  { id: 'quick', label: 'Швидке відновлення', icon: 'light_mode', strategy: 'spread', period: 'від 3 до 5 днів', symptoms: 'Відновлює: розумову втому, стрес, концентрацію', description: 'Нервова система виходить з режиму «бий або біжи», покращуються концентрація і сон. Повторюйте кожні 3–4 місяці.' },
  { id: 'full', label: 'Повне відновлення', icon: 'bolt', strategy: 'cluster', period: 'від 6 до 10 днів', symptoms: 'Відновлює: нервову систему, знижує рівень стресу, емоційне відновлення', description: 'Знімає стрес і відновлює емоційні резерви. Основний засіб 1–2 рази на рік, поєднуйте з мікроперервами.' },
  { id: 'deep', label: 'Глибоке відновлення', icon: 'spa', strategy: 'cluster', period: 'від 11 до 21+ днів', symptoms: 'Відновлює: хронічну втому, емоційне виснаження, тривогу', description: 'Відновлення на клітинному рівні: мітохондрії, кортизол, ВСР. Щорічне перезавантаження після найнапруженішого періоду.' },
];

export interface BreakdownOption {
  id: string;
  label: string;
  description: string;
  strategy: VacationStrategy;
  distributionLabel: string;
  ptoDaysUsed: number;
  totalDaysOff: number;
  weekendDaysIncluded: number;
  highlightedDates: string[];
  validationHint: string | null;
  isBestFit: boolean;
}

export interface Plan {
  id: string;
  vacationTypeId: VacationTypeId;
  vacationTypeLabel: string;
  vacationStrategy: VacationStrategy;
  ptoDays: number;
  chosenOption: BreakdownOption;
  calendarMonth: number;
  calendarYear: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  syncedToGoogle: boolean;
  status: 'active' | 'completed';
}

export interface AppState {
  plans: Plan[];
  draftDays: number;
  draftVacationType: VacationTypeId | null;
}
