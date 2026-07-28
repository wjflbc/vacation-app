import { Link } from 'react-router-dom';
import TopNav from '../components/TopNav';
import BottomNav from '../components/BottomNav';
import PlanCard from '../components/PlanCard';
import { useAppStore } from '../store/appStore';

export default function MyPlansScreen() {
  const plans = useAppStore((s) => s.plans);
  const sorted = [...plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="min-h-screen bg-surface pb-28 pt-20">
      <TopNav />
      <main className="max-w-md mx-auto px-4">
        <h1 className="font-display font-extrabold text-3xl text-on-surface mt-4 mb-6">Мої плани</h1>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-16 gap-4">
            <p className="text-on-surface-variant">Ще немає планів. Створіть свій перший!</p>
            <Link
              to="/create"
              className="font-bold text-primary underline"
            >
              Створити план
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sorted.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
