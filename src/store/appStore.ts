import { create } from 'zustand';
import { AppState, Plan, VacationTypeId } from './types';

const STORAGE_KEY = 'vidnova_state';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      return {
        plans: parsed.plans ?? [],
        draftDays: Math.min(parsed.draftDays ?? 14, 50),
        draftVacationType: parsed.draftVacationType ?? null,
      };
    }
  } catch {
    // ignore corrupted state
  }
  return { plans: [], draftDays: 14, draftVacationType: null };
}

function persist(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

interface AppStore extends AppState {
  setDraftDays: (days: number) => void;
  setDraftVacationType: (id: VacationTypeId) => void;
  addPlan: (plan: Plan) => void;
  deletePlan: (id: string) => void;
  getPlan: (id: string) => Plan | undefined;
}

export const useAppStore = create<AppStore>((set, get) => ({
  ...loadState(),

  setDraftDays: (days) =>
    set((state) => {
      const next = { ...state, draftDays: days };
      persist(next);
      return next;
    }),

  setDraftVacationType: (id) =>
    set((state) => {
      const next = { ...state, draftVacationType: id };
      persist(next);
      return next;
    }),

  addPlan: (plan) =>
    set((state) => {
      const next = { ...state, plans: [...state.plans, plan] };
      persist(next);
      return next;
    }),

  deletePlan: (id) =>
    set((state) => {
      const next = { ...state, plans: state.plans.filter((p) => p.id !== id) };
      persist(next);
      return next;
    }),

  getPlan: (id) => get().plans.find((p) => p.id === id),
}));
