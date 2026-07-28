import { useNavigate } from 'react-router-dom';
import TopNav from '../components/TopNav';
import BottomNav from '../components/BottomNav';
import VacationTypeCard from '../components/VacationTypeCard';
import { useAppStore } from '../store/appStore';
import { VACATION_TYPES } from '../store/types';

export default function CreateScreen() {
  const navigate = useNavigate();
  const { draftDays, draftVacationType, setDraftDays, setDraftVacationType } = useAppStore();

  const trackPercent = ((draftDays - 1) / 49) * 100;

  function handleSubmit() {
    if (!draftVacationType) return;
    navigate('/plan-builder');
  }

  return (
    <div className="min-h-screen bg-surface pb-28 pt-20">
      <TopNav />
      <main className="max-w-md mx-auto px-4">
        <div className="mt-4 mb-6 rounded-2xl bg-primary/6 border border-primary/10 px-5 py-4 flex gap-3 items-start">
          <span className="material-symbols-outlined text-primary text-2xl mt-0.5 shrink-0">tips_and_updates</span>
          <div>
            <p className="font-semibold text-on-surface text-sm leading-snug">Як це працює</p>
            <ol className="mt-1.5 space-y-0.5 text-xs text-on-surface-variant leading-relaxed list-none">
              <li>① Виберіть кількість днів відпустки</li>
              <li>② Оберіть тип відновлення під ваш стан</li>
              <li>③ Отримайте готовий графік і збережіть у календар</li>
            </ol>
          </div>
        </div>

        <section className="mb-8 text-center">
          <h1 className="font-display font-extrabold text-3xl text-on-surface">Ваше відновлення починається тут</h1>
        </section>

        <section className="mb-8">
          <div className="flex flex-col items-center mb-4">
            <span className="font-display font-extrabold text-on-surface" style={{ fontSize: '64px' }}>
              {draftDays}
            </span>
          </div>
          <div
            className="relative"
            style={{
              background: `linear-gradient(to right, #3d618a 0%, #abcffe ${trackPercent}%, #dee3e7 ${trackPercent}%, #dee3e7 100%)`,
              borderRadius: '9999px',
            }}
          >
            <input
              type="range"
              min={1}
              max={50}
              step={1}
              value={draftDays}
              onChange={(e) => setDraftDays(Number(e.target.value))}
              className="relative bg-transparent"
              style={{ background: 'transparent' }}
            />
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant mt-2">
            <span>1 день</span>
            <span>50 днів</span>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display font-bold text-lg text-on-surface mb-4">Тип відновлення</h2>
          <div className="grid grid-cols-2 gap-4">
            {VACATION_TYPES.map((type) => (
              <VacationTypeCard
                key={type.id}
                type={type}
                selected={draftVacationType === type.id}
                onSelect={() => setDraftVacationType(type.id)}
              />
            ))}
          </div>
        </section>

        <button
          onClick={handleSubmit}
          disabled={!draftVacationType}
          className="w-full flex items-center justify-center gap-2 font-bold text-lg rounded-full"
          style={{
            height: '64px',
            color: draftVacationType ? '#f7f9ff' : '#5a6064',
            background: draftVacationType
              ? 'linear-gradient(135deg, #3d618a 0%, #abcffe 100%)'
              : '#dee3e7',
            boxShadow: draftVacationType ? '0 20px 40px -10px rgba(61,97,138,0.3)' : 'none',
          }}
        >
          Скласти план
          <span className="material-symbols-outlined">auto_awesome</span>
        </button>
      </main>
      <BottomNav />
    </div>
  );
}
