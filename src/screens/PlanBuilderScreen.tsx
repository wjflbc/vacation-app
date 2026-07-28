import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import TopNav from '../components/TopNav';
import BottomNav from '../components/BottomNav';
import BreakdownOptionCard from '../components/BreakdownOptionCard';
import CalendarGrid from '../components/CalendarGrid';
import CalendarSummaryRow from '../components/CalendarSummaryRow';
import { useAppStore } from '../store/appStore';
import { VACATION_TYPES } from '../store/types';
import { computeBreakdownOptions } from '../utils/breakdownEngine';
import { generateId } from '../utils/uuid';
import { isPast } from '../utils/calendarUtils';

export default function PlanBuilderScreen() {
  const navigate = useNavigate();
  const { draftDays, draftVacationType, addPlan } = useAppStore();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const nextMonthDate = new Date(currentYear, currentMonth + 1, 1);
  const initMonth = nextMonthDate.getMonth();
  const initYear = nextMonthDate.getFullYear();
  const [viewMonth, setViewMonth] = useState(initMonth);
  const [viewYear, setViewYear] = useState(initYear);
  const [anchorMonth, setAnchorMonth] = useState(initMonth);
  const [anchorYear, setAnchorYear] = useState(initYear);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [optionsPage, setOptionsPage] = useState(0);
  const calendarRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLElement>(null);

  const vacationType = draftVacationType ? VACATION_TYPES.find((t) => t.id === draftVacationType) : undefined;

  const options = useMemo(() => {
    if (!vacationType) return [];
    return computeBreakdownOptions(draftDays, vacationType.id, vacationType.strategy, anchorMonth, anchorYear, startDate);
  }, [draftDays, vacationType, anchorMonth, anchorYear, startDate]);

  // Default-select the first option once options become available; reset page on options change.
  // Also auto-set startDate to the first highlighted date so the calendar shows highlights immediately.
  useEffect(() => {
    if (options.length > 0 && (!selectedOptionId || !options.find((o) => o.id === selectedOptionId))) {
      setSelectedOptionId(options[0].id);
    }
    setOptionsPage(0);
    if (!startDate && options.length > 0) {
      const first = options[0].highlightedDates[0];
      if (first) {
        setStartDate(first);
        const [y, m] = first.split('-').map(Number);
        setAnchorYear(y);
        setAnchorMonth(m - 1);
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  }, [options]);

  if (!draftDays || !draftVacationType || !vacationType) {
    return <Navigate to="/create" replace />;
  }

  const selectedOption = options.find((o) => o.id === selectedOptionId) ?? options[0];

  function handleMonthChange(y: number, m: number) {
    // Arrow navigation: only move the view, don't change anchor or startDate
    setViewYear(y);
    setViewMonth(m);
  }

  function handleDropdownMonthChange(y: number, m: number) {
    // Dropdown selection: reanchor the plan to the selected month
    setViewYear(y);
    setViewMonth(m);
    setAnchorYear(y);
    setAnchorMonth(m);
    setStartDate(null);
  }

  function handleDayClick(date: string) {
    setStartDate(date);
    // Anchor to the month of the clicked date so highlights remain visible
    const [y, m] = date.split('-').map(Number);
    setAnchorYear(y);
    setAnchorMonth(m - 1);
  }

  function buildPlan(syncedToGoogle: boolean) {
    const sorted = [...selectedOption.highlightedDates].sort();
    const planStart = sorted[0];
    const planEnd = sorted[sorted.length - 1];
    return {
      id: generateId(),
      vacationTypeId: vacationType!.id,
      vacationTypeLabel: vacationType!.label,
      vacationStrategy: vacationType!.strategy,
      ptoDays: draftDays,
      chosenOption: selectedOption,
      calendarMonth: viewMonth,
      calendarYear: viewYear,
      startDate: planStart,
      endDate: planEnd,
      createdAt: new Date().toISOString(),
      syncedToGoogle,
      status: (isPast(planStart) ? 'completed' : 'active') as 'active' | 'completed',
    };
  }

  const canSave =
    !!startDate &&
    !!selectedOption &&
    selectedOption.highlightedDates.length > 0 &&
    selectedOption.validationHint === null;

  function handleSave() {
    if (!canSave) return;
    addPlan(buildPlan(false));
    navigate('/plans');
  }

  function handleSaveWithGoogle() {
    if (!canSave) return;
    const sorted = [...selectedOption.highlightedDates].sort();
    const start = sorted[0].replace(/-/g, '');
    // end date is exclusive for Google Calendar all-day events
    const endDate = new Date(sorted[sorted.length - 1] + 'T00:00:00');
    endDate.setDate(endDate.getDate() + 1);
    const end = endDate.toISOString().slice(0, 10).replace(/-/g, '');
    const url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', vacationType!.label);
    url.searchParams.set('dates', `${start}/${end}`);
    url.searchParams.set('details', selectedOption.description);
    window.open(url.toString(), '_blank');
    addPlan(buildPlan(true));
    navigate('/plans');
  }

  const highlightedDates = selectedOption?.highlightedDates ?? [];
  const sortedHighlighted = [...highlightedDates].sort();
  const lastHighlightDate = sortedHighlighted[sortedHighlighted.length - 1];
  const lastHY = lastHighlightDate ? Number(lastHighlightDate.slice(0, 4)) : anchorYear;
  const lastHM = lastHighlightDate ? Number(lastHighlightDate.slice(5, 7)) - 1 : anchorMonth;

  const disablePrevNav =
    viewYear < currentYear || (viewYear === currentYear && viewMonth <= currentMonth);
  const disableNextNav = false;
  const showSummary = selectedOption && selectedOption.validationHint === null && selectedOption.highlightedDates.length > 0;

  return (
    <div className="min-h-screen bg-surface pb-28 pt-20">
      <TopNav />
      <main className="max-w-md mx-auto px-4">
        <section className="mt-4 mb-2 text-center">
          <h1 className="font-display font-extrabold text-3xl text-on-surface">{vacationType.label}</h1>
        </section>

        <div className="flex justify-center mb-6">
          <div className="bg-surface-container-low rounded-xl px-8 py-4 text-center">
            <div className="font-display font-extrabold text-3xl text-primary">{draftDays}</div>
            <div className="text-xs text-on-surface-variant mt-1">Днів</div>
          </div>
        </div>

        <section ref={optionsRef} className="space-y-3 mb-6">
          {Array.from({ length: Math.min(3, options.length) }, (_, i) => {
            const idx = (optionsPage * 3 + i) % options.length;
            return options[idx];
          }).map((option) => (
            <BreakdownOptionCard
              key={option.id}
              option={option}
              selected={option.id === selectedOptionId}
              onSelect={() => {
                setSelectedOptionId(option.id);
                const first = option.highlightedDates[0];
                if (first) {
                  const [y, m] = first.split('-').map(Number);
                  setViewYear(y);
                  setViewMonth(m - 1);
                }
                setTimeout(() => calendarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
              }}
            />
          ))}
          {options.length > 3 && (
            <button
              onClick={() => {
                const nextPage = optionsPage + 1;
                setOptionsPage(nextPage);
                const firstIdx = (nextPage * 3) % options.length;
                const nextOption = options[firstIdx];
                setSelectedOptionId(nextOption.id);
                const first = nextOption.highlightedDates[0];
                if (first) {
                  const [y, m] = first.split('-').map(Number);
                  setViewYear(y);
                  setViewMonth(m - 1);
                }
                setTimeout(() => optionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
              }}
              className="w-full flex items-center justify-center py-3 rounded-2xl text-sm font-semibold text-primary border border-primary/20 bg-surface-container-lowest"
            >
              Ще варіанти
            </button>
          )}
        </section>

        <div ref={calendarRef}>
        <CalendarGrid
          year={viewYear}
          month={viewMonth}
          onMonthChange={handleMonthChange}
          onDropdownMonthChange={handleDropdownMonthChange}
          highlightedDates={highlightedDates}
          strategy={selectedOption?.strategy}
          startDate={startDate}
          onDayClick={handleDayClick}
          disablePrevNav={disablePrevNav}
          disableNextNav={disableNextNav}
        />
        </div>

        {!startDate && (
          <p className="text-xs text-on-surface-variant text-center mt-2">
            Оберіть дату початку на календарі, щоб зберегти план
          </p>
        )}

        {showSummary && <CalendarSummaryRow option={selectedOption} />}

        {startDate && selectedOption?.validationHint && (
          <p className="text-sm text-on-surface-variant text-center mt-8 pt-6 border-t border-outline-variant/20">
            {selectedOption.validationHint}
          </p>
        )}

        <div className="mt-8 space-y-3">
          <button
            onClick={handleSaveWithGoogle}
            disabled={!canSave}
            className="w-full flex items-center justify-center gap-2 font-bold text-lg rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              height: '64px',
              color: '#f7f9ff',
              background: canSave ? 'linear-gradient(135deg, #3d618a 0%, #abcffe 100%)' : '#dee3e7',
              boxShadow: canSave ? '0 20px 40px -10px rgba(61,97,138,0.3)' : 'none',
            }}
          >
            <span className="material-symbols-outlined">event_available</span>
            Додати в Google Календар
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="w-full flex items-center justify-center gap-2 font-bold text-lg rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              height: '64px',
              border: '2px solid rgba(61,97,138,0.2)',
              color: '#3d618a',
              background: 'transparent',
            }}
          >
            Зберегти
          </button>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
