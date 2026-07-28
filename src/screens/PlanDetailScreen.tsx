import { Navigate, useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import BreakdownOptionCard from '../components/BreakdownOptionCard';
import CalendarGrid from '../components/CalendarGrid';
import CalendarSummaryRow from '../components/CalendarSummaryRow';
import { useAppStore } from '../store/appStore';
import { computeBreakdownOptions } from '../utils/breakdownEngine';

export default function PlanDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const plan = useAppStore((s) => s.plans.find((p) => p.id === id));

  if (!plan) {
    return <Navigate to="/plans" replace />;
  }

  const options = computeBreakdownOptions(
    plan.ptoDays,
    plan.vacationTypeId,
    plan.vacationStrategy,
    plan.calendarMonth,
    plan.calendarYear,
    plan.startDate,
  );

  return (
    <div className="min-h-screen bg-surface pb-28 pt-20">
      <header className="fixed top-0 left-0 right-0 z-20 backdrop-blur-md bg-surface/80 border-b border-outline-variant/20">
        <div className="max-w-md mx-auto flex items-center gap-2 px-4 py-3">
          <button onClick={() => navigate(-1)} className="text-primary">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <span className="font-display font-bold text-primary text-lg">Деталі плану</span>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4">
        <section className="mt-4 mb-2 text-center">
          <h1 className="font-display font-extrabold text-3xl text-on-surface">{plan.vacationTypeLabel}</h1>
        </section>

        <div className="flex justify-center mb-6">
          <div className="bg-surface-container-low rounded-xl px-8 py-4 text-center">
            <div className="font-display font-extrabold text-3xl text-primary">{plan.chosenOption.totalDaysOff}</div>
            <div className="text-xs text-on-surface-variant mt-1">Днів</div>
          </div>
        </div>

        {plan.syncedToGoogle && (
          <div className="flex items-center justify-center gap-2 mb-6 text-tertiary font-semibold">
            <span className="material-symbols-outlined">event_available</span>
            Синхронізовано з Google Календар
          </div>
        )}

        <section className="space-y-3 mb-6">
          {options.map((option) => (
            <BreakdownOptionCard
              key={option.id}
              option={option}
              selected={option.id === plan.chosenOption.id}
              disabled={option.id !== plan.chosenOption.id}
            />
          ))}
        </section>

        <CalendarGrid
          year={plan.calendarYear}
          month={plan.calendarMonth}
          highlightedDates={plan.chosenOption.highlightedDates}
          strategy={plan.chosenOption.strategy}
        />

        <CalendarSummaryRow option={plan.chosenOption} />
      </main>
      <BottomNav />
    </div>
  );
}
