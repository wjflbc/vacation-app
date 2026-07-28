import { BreakdownOption } from '../store/types';

export default function CalendarSummaryRow({ option }: { option: BreakdownOption }) {
  return (
    <div className="border-t border-outline-variant/20 mt-8 pt-6 flex flex-wrap items-center justify-between gap-4 px-2">
      <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
        <span className="material-symbols-outlined text-primary">calendar_today</span>
        <span>
          <span className="font-bold text-on-surface">{option.ptoDaysUsed}</span> днів відпустки використано
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-on-surface-variant">
        <span className="material-symbols-outlined text-primary">light_mode</span>
        <span>
          <span className="font-bold text-on-surface">{option.totalDaysOff}</span> загальних днів
        </span>
      </div>
      <div className="flex items-center gap-2 text-sm font-bold text-tertiary">
        <span className="material-symbols-outlined text-tertiary">add</span>
        <span>{option.weekendDaysIncluded} вихідних дні</span>
      </div>
    </div>
  );
}
