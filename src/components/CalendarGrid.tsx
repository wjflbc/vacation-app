import { useEffect, useRef, useState } from 'react';
import { buildMonthGrid, isPast, isToday } from '../utils/calendarUtils';
import { VacationStrategy } from '../store/types';

const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const MONTH_NAMES_UK = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
];

interface CalendarGridProps {
  year: number;
  month: number;
  onMonthChange?: (year: number, month: number) => void;
  onDropdownMonthChange?: (year: number, month: number) => void;
  highlightedDates?: string[];
  strategy?: VacationStrategy;
  rangeBands?: string[][];
  spreadHighlights?: string[];
  dotDates?: Record<string, number>;
  startDate?: string | null;
  onDayClick?: (date: string) => void;
  disablePrevNav?: boolean;
  disableNextNav?: boolean;
}

export default function CalendarGrid({
  year,
  month,
  onMonthChange,
  onDropdownMonthChange,
  highlightedDates = [],
  strategy,
  rangeBands = [],
  spreadHighlights = [],
  dotDates = {},
  startDate = null,
  onDayClick,
  disablePrevNav = false,
  disableNextNav = false,
}: CalendarGridProps) {
  const now = new Date();
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();

  const cells = buildMonthGrid(year, month);

  // ---------- Month/year picker ----------
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(year);
  const pickerRef = useRef<HTMLDivElement>(null);

  // sync picker year when external year changes
  useEffect(() => {
    setPickerYear(year);
  }, [year]);

  // close on outside click
  useEffect(() => {
    if (!pickerOpen) return;
    function handleClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [pickerOpen]);

  function openPicker() {
    if (!onMonthChange) return;
    setPickerYear(year);
    setPickerOpen(true);
  }

  function selectMonth(y: number, m: number) {
    setPickerOpen(false);
    if (onDropdownMonthChange) onDropdownMonthChange(y, m);
    else onMonthChange?.(y, m);
  }

  function isMonthDisabled(y: number, m: number) {
    // never navigate before the current month
    if (y < todayYear) return true;
    if (y === todayYear && m < todayMonth) return true;
    return false;
  }

  // ---------- Navigation ----------
  function goPrev() {
    if (!onMonthChange || disablePrevNav) return;
    const m = month === 0 ? 11 : month - 1;
    const y = month === 0 ? year - 1 : year;
    onMonthChange(y, m);
  }

  function goNext() {
    if (!onMonthChange) return;
    const m = month === 11 ? 0 : month + 1;
    const y = month === 11 ? year + 1 : year;
    onMonthChange(y, m);
  }

  // ---------- Highlight sets ----------
  const highlightSet = new Set(highlightedDates);
  const spreadSet = new Set(spreadHighlights);

  let clusterFirst: string | null = null;
  let clusterLast: string | null = null;
  if (strategy === 'cluster' && highlightedDates.length > 0) {
    const sorted = [...highlightedDates].sort();
    clusterFirst = sorted[0];
    clusterLast = sorted[sorted.length - 1];
  }

  const bandFirst = new Set<string>();
  const bandLast = new Set<string>();
  const bandMid = new Set<string>();
  rangeBands.forEach((dates) => {
    if (dates.length === 0) return;
    const sorted = [...dates].sort();
    bandFirst.add(sorted[0]);
    bandLast.add(sorted[sorted.length - 1]);
    sorted.slice(1, -1).forEach((d) => bandMid.add(d));
  });

  function isHighlighted(date: string): boolean {
    if (strategy === 'spread' && highlightSet.has(date)) return true;
    if (strategy === 'cluster' && highlightSet.has(date)) return true;
    return false;
  }

  function isDayPast(date: string): boolean {
    return isPast(date);
  }

  function getCellClasses(date: string, isCurrentMonth: boolean): string {
    const base = 'relative flex items-center justify-center h-10 w-10 mx-auto text-sm font-medium transition-colors';

    if (!isCurrentMonth) {
      return `${base} text-outline/30 pointer-events-none`;
    }

    const past = isDayPast(date);
    const isStart = date === startDate;

    const ring = isStart
      ? isHighlighted(date)
        ? ' ring-2 ring-primary ring-offset-2'
        : ' ring-2 ring-primary ring-offset-1'
      : '';

    // Highlighted dates always render their colour even if past (read-only plans)
    if (strategy === 'spread' && highlightSet.has(date)) {
      const opacity = past ? ' opacity-50' : '';
      return `${base} rounded-lg font-bold text-on-primary bg-gradient-to-br from-primary to-primary-container${ring}${opacity}`;
    }

    if (strategy === 'cluster' && highlightSet.has(date)) {
      const opacity = past ? ' opacity-50' : '';
      if (date === clusterFirst) {
        return `${base} rounded-l-full font-bold text-on-primary bg-gradient-to-br from-primary to-primary-container${ring}${opacity}`;
      }
      if (date === clusterLast) {
        return `${base} rounded-r-full font-bold text-on-primary bg-gradient-to-br from-primary to-primary-container${ring}${opacity}`;
      }
      return `${base} bg-primary-container/40 font-bold text-on-primary-container${ring}${opacity}`;
    }

    if (spreadSet.has(date)) {
      const opacity = past ? ' opacity-50' : '';
      return `${base} rounded-lg font-bold text-on-primary bg-gradient-to-br from-primary to-primary-container${opacity}`;
    }

    if (bandFirst.has(date)) {
      return `${base} rounded-l-full font-bold text-on-primary-container bg-primary-container`;
    }
    if (bandLast.has(date)) {
      return `${base} rounded-r-full font-bold text-on-primary-container bg-primary-container`;
    }
    if (bandMid.has(date)) {
      return `${base} bg-primary-container/40 font-bold text-on-primary-container`;
    }

    if (isStart) {
      return `${base} rounded-lg bg-surface-container-low text-on-surface ring-2 ring-primary ring-offset-1`;
    }

    // Past dates — not clickable, muted
    if (past) {
      return `${base} text-outline/40 pointer-events-none`;
    }

    if (onDayClick) {
      return `${base} rounded-lg bg-surface-container-low text-on-surface cursor-pointer hover:bg-surface-container`;
    }

    return `${base} text-on-surface`;
  }

  function showDot(date: string, isCurrentMonth: boolean): boolean {
    if (!isCurrentMonth) return false;
    return isHighlighted(date) || spreadSet.has(date);
  }

  const monthDisplayName = new Date(year, month, 1).toLocaleDateString('uk-UA', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="bg-surface-container-lowest rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goPrev}
          disabled={!onMonthChange || disablePrevNav}
          className="flex items-center justify-center h-9 w-9 rounded-full bg-surface-container-low border border-primary/10 text-primary disabled:opacity-30 shrink-0"
        >
          <span className="material-symbols-outlined">chevron_left</span>
        </button>

        {/* Month/year label — opens picker when onMonthChange provided */}
        <div className="relative" ref={pickerRef}>
          <button
            onClick={openPicker}
            disabled={!onMonthChange}
            className={`font-display font-bold text-on-surface capitalize flex items-center gap-1 px-2 py-1 rounded-lg transition-colors
              ${onMonthChange ? 'hover:bg-surface-container-low cursor-pointer' : 'cursor-default'}`}
          >
            {monthDisplayName}
            {onMonthChange && (
              <span className="material-symbols-outlined text-base text-primary leading-none">
                {pickerOpen ? 'expand_less' : 'expand_more'}
              </span>
            )}
          </button>

          {/* Dropdown picker */}
          {pickerOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 p-4 min-w-[260px]">
              {/* Year row */}
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => setPickerYear((y) => y - 1)}
                  disabled={pickerYear <= todayYear}
                  className="flex items-center justify-center h-8 w-8 rounded-full text-primary hover:bg-surface-container-low disabled:opacity-30"
                >
                  <span className="material-symbols-outlined text-base">chevron_left</span>
                </button>
                <span className="font-display font-bold text-on-surface">{pickerYear}</span>
                <button
                  onClick={() => setPickerYear((y) => y + 1)}
                  className="flex items-center justify-center h-8 w-8 rounded-full text-primary hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined text-base">chevron_right</span>
                </button>
              </div>

              {/* Month grid 4×3 */}
              <div className="grid grid-cols-3 gap-1.5">
                {MONTH_NAMES_UK.map((name, m) => {
                  const disabled = isMonthDisabled(pickerYear, m);
                  const active = pickerYear === year && m === month;
                  return (
                    <button
                      key={m}
                      onClick={() => !disabled && selectMonth(pickerYear, m)}
                      disabled={disabled}
                      className={`text-xs font-semibold py-2 rounded-lg transition-colors
                        ${active
                          ? 'text-on-primary bg-gradient-to-br from-primary to-primary-container'
                          : disabled
                          ? 'text-outline/30 cursor-default'
                          : 'text-on-surface hover:bg-surface-container-low cursor-pointer'}`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={goNext}
          disabled={!onMonthChange || disableNextNav}
          className="flex items-center justify-center h-9 w-9 rounded-full bg-surface-container-low border border-primary/10 text-primary disabled:opacity-30 shrink-0"
        >
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-y-2 text-center">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="text-xs font-bold text-on-surface-variant">
            {label}
          </div>
        ))}

        {cells.map((cell) => {
          const plansOnDay = dotDates[cell.date] ?? 0;
          const today = isToday(cell.date) && cell.isCurrentMonth;
          const past = cell.isCurrentMonth && isDayPast(cell.date);
          const clickable = cell.isCurrentMonth && !!onDayClick && !past;

          return (
            <div key={cell.date} className="py-0.5">
              <div
                className={getCellClasses(cell.date, cell.isCurrentMonth)}
                onClick={() => clickable && onDayClick?.(cell.date)}
              >
                {cell.day}
                {showDot(cell.date, cell.isCurrentMonth) && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-on-primary" />
                )}
                {!showDot(cell.date, cell.isCurrentMonth) && today && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full border border-primary" />
                )}
                {!showDot(cell.date, cell.isCurrentMonth) &&
                  !today &&
                  cell.isCurrentMonth &&
                  plansOnDay > 0 &&
                  !bandFirst.has(cell.date) &&
                  !bandLast.has(cell.date) &&
                  !bandMid.has(cell.date) && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {Array.from({ length: Math.min(plansOnDay, 3) }).map((_, i) => (
                        <span key={i} className="h-1 w-1 rounded-full bg-primary" />
                      ))}
                    </span>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
