import { useState } from 'react';

export function useCalendarGrid(initialYear?: number, initialMonth?: number) {
  const now = new Date();
  const [year, setYear] = useState(initialYear ?? now.getFullYear());
  const [month, setMonth] = useState(initialMonth ?? now.getMonth());

  function changeMonth(y: number, m: number) {
    setYear(y);
    setMonth(m);
  }

  return { year, month, changeMonth };
}
