import { Link } from 'react-router-dom';
import { Plan } from '../store/types';
import { formatDate } from '../utils/calendarUtils';
import { useAppStore } from '../store/appStore';

export default function PlanCard({ plan }: { plan: Plan }) {
  const completed = plan.status === 'completed';
  const deletePlan = useAppStore((s) => s.deletePlan);

  return (
    <div className={`relative bg-surface-container-low rounded-lg p-1 ${completed ? 'opacity-60 grayscale-[40%]' : ''}`}>
      <div className="relative overflow-hidden bg-surface-container-lowest rounded-lg p-6">
        <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-on-surface">{plan.vacationTypeLabel}</h3>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-base">schedule</span>
              <span>
                {plan.chosenOption.ptoDaysUsed} днів • {formatDate(plan.startDate)} – {formatDate(plan.endDate)}
              </span>
            </div>
            {completed && (
              <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                ЗАВЕРШЕНО
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link to={`/plan/${plan.id}`} className="flex items-center gap-1 text-primary font-semibold text-sm whitespace-nowrap">
              Деталі
              <span className="material-symbols-outlined text-base">chevron_right</span>
            </Link>
            <button
              onClick={() => deletePlan(plan.id)}
              className="flex items-center justify-center text-on-surface-variant/40 hover:text-error transition-colors"
            >
              <span className="material-symbols-outlined text-xl">delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
