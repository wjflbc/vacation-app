import { BreakdownOption, VacationStrategy, VacationTypeId } from '../store/types';
import { toISO } from './calendarUtils';

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function parseISO(iso: string): Date {
  return new Date(iso + 'T00:00:00');
}

function snapToNextWeekday(date: Date, wd: number): Date {
  const diff = (wd - date.getDay() + 7) % 7;
  return addDays(date, diff);
}

function firstWeekdayOfAnchor(year: number, month: number, wd: number): Date {
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(year, month, 1);
  const base =
    year === now.getFullYear() && month === now.getMonth() && todayMid > monthStart
      ? todayMid
      : monthStart;
  return snapToNextWeekday(base, wd);
}

function ukr(n: number, one: string, few: string, many: string): string {
  const m = n % 100;
  const d = n % 10;
  if (m >= 11 && m <= 19) return many;
  if (d === 1) return one;
  if (d >= 2 && d <= 4) return few;
  return many;
}

// ── SPREAD (Micro + Fast) ───────────────────────────────────────────────────

type ChunkShape = {
  anchorWeekday: number;
  offsets: number[];
  daysOff: number;
  weekendDays: number;
  shortTag: string; // shown in mixed-partition labels, e.g. "(пт)" or "(пт–пн)"
  labelFn: (n: number) => string;
};

// All viable calendar placements per chunk size (PTO days × weekday anchor → total days off block).
// First entry = primary (used for non-uniform partitions). All entries shown for uniform partitions.
const CHUNK_SHAPES: Record<number, ChunkShape[]> = {
  // 1 PTO day
  1: [
    { anchorWeekday: 5, offsets: [0, 1, 2],   daysOff: 3, weekendDays: 2, shortTag: '(пт)', labelFn: n => `${n} вільн${ukr(n, 'а', 'і', 'их')} п'ятниц${ukr(n, 'я', 'і', 'ь')}` },
    { anchorWeekday: 1, offsets: [-2, -1, 0],  daysOff: 3, weekendDays: 2, shortTag: '(пн)', labelFn: n => `${n} вільн${ukr(n, 'ий', 'і', 'их')} понеділ${ukr(n, 'ок', 'ки', 'ків')}` },
  ],
  // 2 PTO days
  2: [
    { anchorWeekday: 5, offsets: [0, 1, 2, 3], daysOff: 4, weekendDays: 2, shortTag: '(пт–пн)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (пт–пн)` },
    { anchorWeekday: 4, offsets: [0, 1, 2, 3], daysOff: 4, weekendDays: 2, shortTag: '(чт–нд)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (чт–нд)` },
  ],
  // 3 PTO days — 4 placements: 3 consecutive + 2 bridge (straddle the weekend)
  3: [
    { anchorWeekday: 3, offsets: [0, 1, 2, 3, 4],    daysOff: 5, weekendDays: 2, shortTag: '(ср–нд)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (ср–нд)` },
    { anchorWeekday: 1, offsets: [-2, -1, 0, 1, 2],  daysOff: 5, weekendDays: 2, shortTag: '(сб–ср)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (сб–ср)` },
    { anchorWeekday: 4, offsets: [0, 1, 2, 3, 4],    daysOff: 5, weekendDays: 2, shortTag: '(чт–пн)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (чт–пн)` },
    { anchorWeekday: 5, offsets: [0, 1, 2, 3, 4],    daysOff: 5, weekendDays: 2, shortTag: '(пт–вт)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (пт–вт)` },
  ],
  // 4 PTO days
  4: [
    { anchorWeekday: 4, offsets: [0, 1, 2, 3, 4, 5], daysOff: 6, weekendDays: 2, shortTag: '(чт–вт)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (чт–вт)` },
    { anchorWeekday: 2, offsets: [0, 1, 2, 3, 4, 5], daysOff: 6, weekendDays: 2, shortTag: '(вт–нд)', labelFn: n => `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} (вт–нд)` },
  ],
  // 5 PTO days = full week
  5: [
    { anchorWeekday: 1, offsets: [-2, -1, 0, 1, 2, 3, 4, 5, 6], daysOff: 9, weekendDays: 4, shortTag: '(тиждень)', labelFn: n => `${n} ${ukr(n, 'повний тиждень', 'повних тижні', 'повних тижнів')}` },
  ],
};

// Chunk gap between consecutive trips in calendar days
const CHUNK_GAP = 14;

// Generate all distinct partitions of `n` into parts in [minPart, maxPart] (non-decreasing order)
function genPartitions(n: number, minPart: number, maxPart: number): number[][] {
  const results: number[][] = [];
  function go(rem: number, minAllowed: number, cur: number[]) {
    if (rem === 0) { results.push([...cur]); return; }
    if (results.length >= 60) return;
    for (let s = minAllowed; s <= Math.min(maxPart, rem); s++) {
      cur.push(s);
      go(rem - s, s, cur);
      cur.pop();
    }
  }
  go(n, minPart, []);
  return results;
}

// shapeIdx applies to chunks whose size === partition[0] (the primary size).
// Other sizes always use variant 0. This lets non-uniform partitions vary the primary chunk's shape.
function buildPartitionDates(
  partition: number[],
  baseDate: Date,
  shapeIdx = 0,
): { dates: string[]; totalDaysOff: number; weekendDays: number } {
  const all: string[] = [];
  let totalDaysOff = 0, weekendDays = 0;
  let cur = baseDate;
  const primarySize = partition[0];

  for (const size of partition) {
    const shapes = CHUNK_SHAPES[size] ?? CHUNK_SHAPES[1];
    const si = size === primarySize ? Math.min(shapeIdx, shapes.length - 1) : 0;
    const shape = shapes[si];
    const anchor = snapToNextWeekday(cur, shape.anchorWeekday);
    shape.offsets.forEach(off => all.push(toISO(addDays(anchor, off))));
    totalDaysOff += shape.daysOff;
    weekendDays += shape.weekendDays;
    cur = addDays(anchor, Math.max(...shape.offsets) + 1 + CHUNK_GAP);
  }

  return { dates: [...new Set(all)].sort(), totalDaysOff, weekendDays };
}

function partitionLabel(partition: number[], shapeIdx = 0): string {
  const size = partition[0];
  const allSame = partition.every(s => s === size);
  if (partition.length === 1 || allSame) {
    const shapes = CHUNK_SHAPES[size] ?? CHUNK_SHAPES[1];
    const shape = shapes[Math.min(shapeIdx, shapes.length - 1)];
    return shape.labelFn(partition.length);
  }
  // Mixed sizes: same template as uniform — N відпусток (tag)
  const n = partition.length;
  const shapes = CHUNK_SHAPES[size] ?? CHUNK_SHAPES[1];
  const tag = shapes[Math.min(shapeIdx, shapes.length - 1)].shortTag;
  return `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} ${tag}`;
}

function partitionDesc(partition: number[], totalDaysOff: number, ptoDays: number): string {
  const n = partition.length;
  const allSame = partition.every(s => s === partition[0]);
  let chunkStr: string;
  if (allSame) {
    chunkStr = `по ${partition[0]} ${ukr(partition[0], 'день', 'дні', 'днів')}`;
  } else {
    // Group consecutive equal sizes: e.g. [2,2,2,4] → "12×2 дн + 1×4 дн"
    const groups: string[] = [];
    let i = 0;
    while (i < partition.length) {
      let j = i;
      while (j < partition.length && partition[j] === partition[i]) j++;
      const count = j - i;
      groups.push(count > 1 ? `${count}×${partition[i]} дн` : `${partition[i]} дн`);
      i = j;
    }
    chunkStr = groups.join(' + ');
  }
  return `${n} ${ukr(n, 'відпустка', 'відпустки', 'відпусток')} ${chunkStr} — разом ${totalDaysOff} вільн${ukr(totalDaysOff, 'ий день', 'их дні', 'их днів')} при ${ptoDays} дн${ukr(ptoDays, 'і', 'ях', 'ях')} відпустки.`;
}

// Micro: show all partitions into 1–3; Fast: show all partitions into 3–5
const TYPE_RANGE: Partial<Record<VacationTypeId, [number, number]>> = {
  micro: [1, 2],
  quick: [2, 4],
};

function computeSpreadOptions(
  ptoDays: number,
  typeId: VacationTypeId,
  month: number,
  year: number,
  startDate: string | null,
): BreakdownOption[] {
  const range = TYPE_RANGE[typeId];
  if (!range) return [];

  const [minChunk, maxChunk] = range;
  const partitions = genPartitions(ptoDays, minChunk, maxChunk);
  if (partitions.length === 0) return [];

  const baseDate = startDate
    ? parseISO(startDate)
    : new Date(year, month, 1);

  const opts: BreakdownOption[] = [];

  for (const partition of partitions) {
    const numShapes = CHUNK_SHAPES[partition[0]]?.length ?? 1;

    const isSolid = partition.length === 1;
    for (let si = 0; si < numShapes; si++) {
      const { dates, totalDaysOff, weekendDays } = buildPartitionDates(partition, baseDate, si);
      opts.push({
        id: `opt_${opts.length}`,
        label: partitionLabel(partition, si),
        description: partitionDesc(partition, totalDaysOff, ptoDays),
        strategy: isSolid ? 'cluster' : 'spread',
        distributionLabel: isSolid ? 'Суцільна' : 'Поділена',
        ptoDaysUsed: ptoDays,
        totalDaysOff,
        weekendDaysIncluded: weekendDays,
        highlightedDates: dates,
        validationHint: null,
        isBestFit: false,
      });
    }
  }

  // isBestFit: primary shape (si=0) of the uniform partition with the largest chunk size
  const uniformSizes = partitions.filter(p => p.every(s => s === p[0])).map(p => p[0]);
  const bestSize = uniformSizes.length > 0 ? Math.max(...uniformSizes) : 0;
  const bestPartition = partitions.find(p => p.every(s => s === p[0]) && p[0] === bestSize);
  const bestLabel = bestPartition ? partitionLabel(bestPartition, 0) : opts[0]?.label;
  let marked = false;
  for (const o of opts) {
    if (!marked && o.label === bestLabel) { o.isBestFit = true; marked = true; }
  }
  if (!marked && opts.length) opts[0].isBestFit = true;

  return opts;
}

// ── CLUSTER (Full + Deep) ───────────────────────────────────────────────────

// Build highlighted dates for a block of `ptoDays` working days starting on `anchor` (Monday).
// Includes the preceding Sat+Sun and the following Sat+Sun.
function buildBlock(anchor: Date, ptoDays: number): string[] {
  const dates: string[] = [];

  // Preceding Sat + Sun (anchor is Monday)
  dates.push(toISO(addDays(anchor, -2)));
  dates.push(toISO(addDays(anchor, -1)));

  let d = new Date(anchor);
  let used = 0;
  let lastPTO: Date = d;
  while (used < ptoDays) {
    const dow = d.getDay();
    dates.push(toISO(d));
    if (dow !== 0 && dow !== 6) {
      used++;
      lastPTO = d;
    }
    if (used < ptoDays) d = addDays(d, 1);
  }

  // Following Sat + Sun if block ends on Friday
  if (lastPTO.getDay() === 5) {
    dates.push(toISO(addDays(lastPTO, 1)));
    dates.push(toISO(addDays(lastPTO, 2)));
  }

  return [...new Set(dates)].sort();
}

// Find the Monday that starts `gapWeeks` weeks after the last PTO day of a block.
function nextBlockStart(anchor: Date, ptoDays: number, gapWeeks: number): Date {
  let d = new Date(anchor);
  let used = 0;
  let lastPTO = d;
  while (used < ptoDays) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) { used++; lastPTO = d; }
    if (used < ptoDays) d = addDays(d, 1);
  }
  // Next Monday after last PTO + gap
  const afterBlock = snapToNextWeekday(addDays(lastPTO, 1), 1);
  return addDays(afterBlock, gapWeeks * 7);
}

// Split `total` days into `n` parts as evenly as possible.
function splitEvenly(total: number, n: number): number[] {
  const base = Math.floor(total / n);
  const rem = total % n;
  return Array.from({ length: n }, (_, i) => base + (i < rem ? 1 : 0));
}

function computeClusterOptions(
  ptoDays: number,
  typeId: VacationTypeId,
  month: number,
  year: number,
  startDate: string | null,
): BreakdownOption[] {
  // Full: ideal block size 6–10 PTO days, max 2 blocks
  // Deep: ideal block size 11–21+ PTO days, max 3 blocks
  const isDeep = typeId === 'deep';
  const minPerBlock = isDeep ? 11 : 6;
  const maxBlocks = isDeep ? 3 : 2;
  const gapWeeks = isDeep ? 4 : 3;

  // Determine which block counts are feasible
  const feasibleCounts: number[] = [];
  for (let n = 1; n <= maxBlocks; n++) {
    if (Math.floor(ptoDays / n) >= minPerBlock) feasibleCounts.push(n);
  }
  if (feasibleCounts.length === 0) feasibleCounts.push(1); // always show at least 1-block option

  const baseAnchor = startDate
    ? snapToNextWeekday(parseISO(startDate), 1)
    : firstWeekdayOfAnchor(year, month, 1);

  const opts: BreakdownOption[] = [];

  for (const numBlocks of feasibleCounts) {
    const sizes = splitEvenly(ptoDays, numBlocks);

    const allDates: string[] = [];
    let totalDaysOff = 0;
    let anchor = baseAnchor;

    for (let b = 0; b < numBlocks; b++) {
      const blockDates = buildBlock(anchor, sizes[b]);
      blockDates.forEach(d => allDates.push(d));
      totalDaysOff += blockDates.length;
      if (b < numBlocks - 1) {
        anchor = nextBlockStart(anchor, sizes[b], gapWeeks);
      }
    }

    const label = numBlocks === 1
      ? `${ptoDays}-денна відпустка`
      : numBlocks === 2
        ? `2 відпустки (${sizes[0]}+${sizes[1]} ${ukr(sizes[0], 'день', 'дні', 'днів')})`
        : `3 відпустки (~${Math.floor(ptoDays / 3)} ${ukr(Math.floor(ptoDays / 3), 'день', 'дні', 'днів')} кожна)`;

    const desc = numBlocks === 1
      ? `${ptoDays} ${ukr(ptoDays, 'день відпустки', 'дні відпустки', 'днів відпустки')} одним блоком — ${totalDaysOff} ${ukr(totalDaysOff, 'вільний день', 'вільних дні', 'вільних днів')} поспіль.`
      : `${numBlocks} блоки по ${sizes.join(' і ')} ${ukr(sizes[0], 'день', 'дні', 'днів')} відпустки — разом ${totalDaysOff} ${ukr(totalDaysOff, 'вільний день', 'вільних дні', 'вільних днів')}.`;

    // isBestFit: option where each block fits the ideal size range
    const allInRange = sizes.every(s => s >= minPerBlock && s <= (isDeep ? 999 : 10));
    const isBestFit = allInRange;

    opts.push({
      id: `opt_${opts.length}`,
      label,
      description: desc,
      strategy: 'cluster',
      distributionLabel: numBlocks === 1 ? 'Суцільна' : 'Поділена',
      ptoDaysUsed: ptoDays,
      totalDaysOff,
      weekendDaysIncluded: totalDaysOff - ptoDays,
      highlightedDates: [...new Set(allDates)].sort(),
      validationHint: null,
      isBestFit,
    });
  }

  // Ensure exactly one isBestFit — keep the first matching one, clear the rest
  let foundBest = false;
  for (const o of opts) {
    if (o.isBestFit && !foundBest) { foundBest = true; }
    else { o.isBestFit = false; }
  }
  if (!foundBest && opts.length > 0) opts[0].isBestFit = true;

  return opts;
}

// ── Public entry point ──────────────────────────────────────────────────────

export function computeBreakdownOptions(
  ptoDays: number,
  vacationTypeId: VacationTypeId,
  strategy: VacationStrategy,
  month: number,
  year: number,
  startDate: string | null = null,
): BreakdownOption[] {
  if (strategy === 'spread') {
    return computeSpreadOptions(ptoDays, vacationTypeId, month, year, startDate);
  }
  return computeClusterOptions(ptoDays, vacationTypeId, month, year, startDate);
}
