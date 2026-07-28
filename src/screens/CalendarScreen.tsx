import TopNav from '../components/TopNav';
import BottomNav from '../components/BottomNav';
import CalendarGrid from '../components/CalendarGrid';
import PlanCard from '../components/PlanCard';
import { useAppStore } from '../store/appStore';
import { useCalendarGrid } from '../hooks/useCalendarGrid';

export default function CalendarScreen() {
  const plans = useAppStore((s) => s.plans);
  const { year, month, changeMonth } = useCalendarGrid();

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  const overlapping = plans.filter((p) => p.chosenOption.highlightedDates.some((d) => d.startsWith(monthPrefix)));

  const rangeBands: string[][] = overlapping
    .filter((p) => p.vacationStrategy === 'cluster')
    .map((p) => p.chosenOption.highlightedDates);

  const spreadHighlights: string[] = overlapping
    .filter((p) => p.vacationStrategy === 'spread')
    .flatMap((p) => p.chosenOption.highlightedDates);

  const dotDates: Record<string, number> = {};
  overlapping.forEach((p) => {
    p.chosenOption.highlightedDates.forEach((d) => {
      if (d.startsWith(monthPrefix)) {
        dotDates[d] = (dotDates[d] ?? 0) + 1;
      }
    });
  });

  const sortedPlans = [...plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const yearLabel = `${year}`;

  return (
    <div className="min-h-screen bg-surface pb-28 pt-20">
      <TopNav />
      <main className="max-w-md mx-auto px-4">
        <h1 className="font-display font-extrabold text-3xl text-on-surface mt-4 mb-4">Календар</h1>

        <CalendarGrid
          year={year}
          month={month}
          onMonthChange={changeMonth}
          rangeBands={rangeBands}
          spreadHighlights={spreadHighlights}
          dotDates={dotDates}
        />

        <div className="flex items-center justify-between mt-8 mb-4">
          <h2 className="font-display font-bold text-lg text-on-surface">Заплановані відпустки</h2>
          <span className="text-xs font-bold uppercase tracking-widest rounded-full px-3 py-1 bg-primary-container text-on-primary-container">
            {yearLabel}
          </span>
        </div>

        {sortedPlans.length === 0 ? (
          <p className="text-on-surface-variant text-center mt-8">Ще немає планів. Створіть свій перший!</p>
        ) : (
          <div className="space-y-4">
            {sortedPlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
