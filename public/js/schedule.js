const WEEKDAY_SHORT = {
  1: 'Mo',
  2: 'Di',
  3: 'Mi',
  4: 'Do',
  5: 'Fr',
  6: 'Sa',
  7: 'So'
};

const WEEKDAY_FULL = {
  1: 'Montag',
  2: 'Dienstag',
  3: 'Mittwoch',
  4: 'Donnerstag',
  5: 'Freitag',
  6: 'Samstag',
  7: 'Sonntag'
};

const MONTH_NAMES = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
];

export function toDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(dateStr, delta) {
  const dt = parseDateStr(dateStr);
  dt.setDate(dt.getDate() + delta);
  return toDateStr(dt);
}

export function daysBetween(startStr, endStr) {
  const a = parseDateStr(startStr);
  const b = parseDateStr(endStr);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/** ISO weekday: 1 = Montag ... 7 = Sonntag */
export function getIsoWeekday(dateStr) {
  const day = parseDateStr(dateStr).getDay();
  return day === 0 ? 7 : day;
}

/** Returns Monday YYYY-MM-DD of the ISO week containing dateStr */
export function getWeekStart(dateStr) {
  const wd = getIsoWeekday(dateStr);
  return addDays(dateStr, -(wd - 1));
}

export function formatLongGermanDate(dateStr) {
  const dt = parseDateStr(dateStr);
  const wd = WEEKDAY_FULL[getIsoWeekday(dateStr)];
  const day = dt.getDate();
  const month = MONTH_NAMES[dt.getMonth()];
  return `${wd}, ${day}. ${month}`;
}

export function formatMonthYear(year, monthIndex) {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function getShortWeekday(dateStr) {
  return WEEKDAY_SHORT[getIsoWeekday(dateStr)];
}

export function getGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 11) return 'Guten Morgen';
  if (h < 17) return 'Dein Training';
  return 'Schönen Abend';
}

export function formatSchedule(habit) {
  switch (habit.scheduleType) {
    case 'daily':
      return 'Täglich';
    case 'weekdays': {
      const days = [...(habit.weekdays || [])].sort((a, b) => a - b);
      if (days.length === 0) return 'Wochentage';
      if (days.length === 7) return 'Täglich';
      if (days.length === 1) return `Jeden ${WEEKDAY_FULL[days[0]]}`;
      const labels = days.map((d) => WEEKDAY_SHORT[d]);
      const last = labels.pop();
      return `Jeden ${labels.join(', ')} & ${last}`;
    }
    case 'interval':
      return `Alle ${habit.intervalDays || 2} Tage`;
    case 'weekly_goal':
      return `${habit.timesPerWeek || 3}× pro Woche`;
    default:
      return 'Täglich';
  }
}

export function getWeeklyDoneCount(habit, dateStr) {
  const weekStart = getWeekStart(dateStr);
  const weekEnd = addDays(weekStart, 6);
  const completed = habit.completedDates || [];
  return completed.filter((d) => d >= weekStart && d <= weekEnd).length;
}

/**
 * Determines whether a habit is scheduled on a given date.
 * For weekly_goal, it is considered active on dateStr if the goal for that week
 * hasn't been reached yet OR if it was completed on dateStr.
 */
export function isDueOnDate(habit, dateStr) {
  switch (habit.scheduleType) {
    case 'daily':
      return true;
    case 'weekdays': {
      const days = habit.weekdays || [];
      return days.includes(getIsoWeekday(dateStr));
    }
    case 'interval': {
      const n = Math.max(2, Number(habit.intervalDays) || 2);
      const anchor = habit.startDate || habit.createdAt || dateStr;
      const diff = daysBetween(anchor, dateStr);
      return ((diff % n) + n) % n === 0;
    }
    case 'weekly_goal': {
      const completed = habit.completedDates || [];
      if (completed.includes(dateStr)) return true;
      const doneThisWeek = getWeeklyDoneCount(habit, dateStr);
      return doneThisWeek < (habit.timesPerWeek || 3);
    }
    default:
      return true;
  }
}

function isFixedDueDay(habit, dateStr) {
  if (habit.scheduleType === 'daily') return true;
  if (habit.scheduleType === 'weekdays') {
    return (habit.weekdays || []).includes(getIsoWeekday(dateStr));
  }
  if (habit.scheduleType === 'interval') {
    const n = Math.max(2, Number(habit.intervalDays) || 2);
    const anchor = habit.startDate || habit.createdAt || dateStr;
    const diff = daysBetween(anchor, dateStr);
    return ((diff % n) + n) % n === 0;
  }
  return false;
}

/**
 * Computes interval-aware current streak, best streak, and German celebration labels.
 */
export function calculateStreak(habit, refDateStr = toDateStr()) {
  const completedSet = new Set(habit.completedDates || []);
  const sortedDates = [...completedSet].sort();

  if (habit.scheduleType === 'weekly_goal') {
    const target = Math.max(1, Number(habit.timesPerWeek) || 3);
    const weekCounts = new Map();
    for (const d of sortedDates) {
      const ws = getWeekStart(d);
      weekCounts.set(ws, (weekCounts.get(ws) || 0) + 1);
    }

    const refWeekStart = getWeekStart(refDateStr);
    const doneThisWeek = weekCounts.get(refWeekStart) || 0;

    // Count consecutive completed weeks ending at refWeekStart (or prior week if current week is still in progress)
    let cursor = doneThisWeek >= target ? refWeekStart : addDays(refWeekStart, -7);
    let current = 0;
    while ((weekCounts.get(cursor) || 0) >= target) {
      current += 1;
      cursor = addDays(cursor, -7);
    }

    // Best weekly streak across history
    let best = current;
    const qualifyingWeeks = [...weekCounts.entries()]
      .filter(([, count]) => count >= target)
      .map(([ws]) => ws)
      .sort();
    let run = 0;
    let prevWeek = null;
    for (const ws of qualifyingWeeks) {
      if (prevWeek && daysBetween(prevWeek, ws) === 7) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > best) best = run;
      prevWeek = ws;
    }

    const label = current > 0
      ? `${current} ${current === 1 ? 'Woche' : 'Wochen'}`
      : `${doneThisWeek}/${target} diese Woche`;

    let celebrationNumber = current;
    let celebrationUnit = current === 1 ? 'Woche in Folge!' : 'Wochen in Folge!';
    let celebrationDetail = `${habit.name} · Wochenziel (${doneThisWeek}/${target}) erreicht`;

    if (doneThisWeek < target) {
      celebrationNumber = doneThisWeek;
      celebrationUnit = `von ${target} diese Woche!`;
      celebrationDetail = current > 0
        ? `${habit.name} · Aktueller Streak: ${current} ${current === 1 ? 'Woche' : 'Wochen'}`
        : `${habit.name} · Noch ${target - doneThisWeek} bis zum Wochenziel`;
    }

    return {
      current,
      best,
      label,
      celebrationNumber,
      celebrationUnit,
      celebrationDetail,
      weeklyProgress: { done: doneThisWeek, target }
    };
  }

  // Daily, Weekdays, and Every-N-Days schedules
  const isDaily = habit.scheduleType === 'daily' ||
    (habit.scheduleType === 'weekdays' && (habit.weekdays || []).length === 7);

  let current = 0;
  let cursor = refDateStr;

  // If refDateStr is completed, count it immediately (even if it's a bonus non-scheduled day)
  if (completedSet.has(cursor)) {
    current = 1;
    cursor = addDays(cursor, -1);
  } else if (isFixedDueDay(habit, cursor)) {
    // Today is due and not checked yet: preserve active streak up to previous due date
    cursor = addDays(cursor, -1);
  }

  // Walk backward through scheduled due days (max 3650 days ~10 years)
  for (let steps = 0; steps < 3650; steps++) {
    if (isFixedDueDay(habit, cursor)) {
      if (completedSet.has(cursor)) {
        current += 1;
      } else {
        break;
      }
    }
    cursor = addDays(cursor, -1);
  }

  // Compute all-time best streak
  let best = current;
  if (sortedDates.length > 0) {
    const firstDate = sortedDates[0];
    const lastDate = sortedDates[sortedDates.length - 1] > refDateStr
      ? sortedDates[sortedDates.length - 1]
      : refDateStr;
    const span = Math.min(3650, Math.max(0, daysBetween(firstDate, lastDate)));
    let run = 0;
    for (let i = 0; i <= span; i++) {
      const d = addDays(firstDate, i);
      const done = completedSet.has(d);
      if (isFixedDueDay(habit, d)) {
        if (done) {
          run += 1;
          if (run > best) best = run;
        } else {
          run = 0;
        }
      } else if (done) {
        // Bonus day keeps streak alive and adds +1
        run += 1;
        if (run > best) best = run;
      }
    }
  }

  if (isDaily) {
    return {
      current,
      best,
      label: current === 1 ? '1 Tag' : `${current} Tage`,
      celebrationNumber: Math.max(1, current),
      celebrationUnit: current === 1 ? 'Tag in Folge!' : 'Tage in Folge!',
      celebrationDetail: `${habit.name}${best > 1 && current >= best ? ' · Neuer Rekord!' : ''}`
    };
  }

  return {
    current,
    best,
    label: `${current}× in Folge`,
    celebrationNumber: Math.max(1, current),
    celebrationUnit: '× in Folge!',
    celebrationDetail: `${habit.name} · ${formatSchedule(habit)}${best > 1 && current >= best ? ' · Rekord!' : ''}`
  };
}

export function getMilestoneKicker(streakNum) {
  if (streakNum >= 30) return 'Legendärer Lauf!';
  if (streakNum >= 14) return 'Unaufhaltbar!';
  if (streakNum >= 7) return 'Mega Serie!';
  if (streakNum >= 3) return 'Du bist im Flow!';
  if (streakNum === 2) return 'Drangeblieben!';
  return 'Starker Start!';
}

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
  'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'
];

/** Returns ISO 8601 calendar week number (1..53) */
export function getIsoWeekNumber(dateStr) {
  const dt = parseDateStr(dateStr);
  const day = dt.getDay() || 7;
  dt.setDate(dt.getDate() + 4 - day);
  const yearStart = new Date(dt.getFullYear(), 0, 1, 12, 0, 0, 0);
  return Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
}

/** Formats a Mon–Sun range nicely in German, e.g. "28. Dez – 3. Jan" or "21.–27. Dez" */
export function formatWeekRange(mondayStr) {
  const sundayStr = addDays(mondayStr, 6);
  const mon = parseDateStr(mondayStr);
  const sun = parseDateStr(sundayStr);
  if (mon.getMonth() === sun.getMonth()) {
    return `${mon.getDate()}.–${sun.getDate()}. ${MONTH_SHORT[sun.getMonth()]}`;
  }
  return `${mon.getDate()}. ${MONTH_SHORT[mon.getMonth()]} – ${sun.getDate()}. ${MONTH_SHORT[sun.getMonth()]}`;
}

export function getGoalUnitLabel(habit, value = 2) {
  const isDaily = habit.scheduleType === 'daily' ||
    (habit.scheduleType === 'weekdays' && (habit.weekdays || []).length === 7);
  if (habit.scheduleType === 'weekly_goal') {
    return value === 1 ? 'Woche' : 'Wochen';
  }
  if (isDaily) {
    return value === 1 ? 'Tag' : 'Tage';
  }
  return '×';
}

export function formatGoalValue(habit, value) {
  const unit = getGoalUnitLabel(habit, value);
  return unit === '×' ? `${value}×` : `${value} ${unit}`;
}

export function getGoalPresets(scheduleType, weekdays = []) {
  const isDaily = scheduleType === 'daily' || (scheduleType === 'weekdays' && weekdays.length === 7);
  if (scheduleType === 'weekly_goal') return [4, 8, 12, 26];
  if (isDaily) return [7, 14, 21, 30, 60, 100];
  return [4, 8, 12, 20, 30];
}

export function getGoalExtensionSuggestions(habit, currentGoal) {
  const base = Math.max(1, Number(currentGoal) || 7);
  const isDaily = habit.scheduleType === 'daily' ||
    (habit.scheduleType === 'weekdays' && (habit.weekdays || []).length === 7);

  if (habit.scheduleType === 'weekly_goal') {
    const candidates = [base + 2, base + 4, base + 8, base * 2];
    return [...new Set(candidates.filter((n) => n > base))].slice(0, 3);
  }
  if (isDaily) {
    const milestones = [7, 14, 21, 30, 50, 66, 100, 150, 200, 365];
    const nextMilestones = milestones.filter((m) => m > base);
    if (nextMilestones.length >= 3) return nextMilestones.slice(0, 3);
    return [base + 7, base + 14, base + 30];
  }
  const milestones = [4, 8, 12, 20, 30, 50, 100];
  const nextMilestones = milestones.filter((m) => m > base);
  if (nextMilestones.length >= 3) return nextMilestones.slice(0, 3);
  return [base + 4, base + 8, base + 12];
}

