import {
  addDays,
  calculateStreak,
  getWeekStart,
  isDueOnDate,
  toDateStr
} from './schedule.js';

export const TIER_META = {
  bronze: { label: 'Bronze', accent: '#C47A45', bg: '#FBECE2', ring1: '#E8A572', ring2: '#A85E2B' },
  silver: { label: 'Silber', accent: '#627385', bg: '#EDF2F6', ring1: '#C8D4DF', ring2: '#6C7D8F' },
  gold: { label: 'Gold', accent: '#C68612', bg: '#FEF4DC', ring1: '#FAD56B', ring2: '#C78412' },
  platinum: { label: 'Platin', accent: '#277B5B', bg: '#E3F5ED', ring1: '#5AD1A4', ring2: '#1F6D4F' }
};

export const BADGE_DEFINITIONS = [
  {
    id: 'first-spark',
    title: 'Erster Funken',
    subtitle: 'Allererstes Training geschafft',
    description: 'Du hast dein allererstes Training abgehakt. Jeder große Weg beginnt mit genau diesem ersten Schritt!',
    tier: 'bronze',
    icon: 'spark',
    target: 1,
    unit: 'Training',
    evaluate: (ctx) => ({ current: Math.min(ctx.totalCheckins, 1), target: 1, unlocked: ctx.totalCheckins >= 1 })
  },
  {
    id: 'streak-3',
    title: 'Im Flow',
    subtitle: '3er Streak erreicht',
    description: 'Drei Einheiten in Folge durchgezogen! Dein Rhythmus nimmt spürbar Fahrt auf.',
    tier: 'bronze',
    icon: 'flame',
    target: 3,
    unit: 'Streak',
    evaluate: (ctx) => ({ current: Math.min(ctx.maxBestStreak, 3), target: 3, unlocked: ctx.maxBestStreak >= 3 })
  },
  {
    id: 'streak-7',
    title: 'Wochen-Kriegerin',
    subtitle: '7er Streak gemeistert',
    description: 'Sieben Einheiten am Stück! Eine ganze Woche voller Fokus, Energie und Disziplin.',
    tier: 'silver',
    icon: 'crown',
    target: 7,
    unit: 'Streak',
    evaluate: (ctx) => ({ current: Math.min(ctx.maxBestStreak, 7), target: 7, unlocked: ctx.maxBestStreak >= 7 })
  },
  {
    id: 'perfect-week',
    title: 'Perfekte Woche',
    subtitle: 'Mo–So komplett erledigt',
    description: 'Alle geplanten Trainings einer kompletten Kalenderwoche (Montag bis Sonntag) zu 100 % geschafft!',
    tier: 'silver',
    icon: 'calendar',
    target: 1,
    unit: 'Woche',
    evaluate: (ctx) => ({ current: ctx.hasPerfectWeek ? 1 : 0, target: 1, unlocked: ctx.hasPerfectWeek })
  },
  {
    id: 'goal-crusher',
    title: 'Ziel-Knackerin',
    subtitle: 'Streak-Ziel erreicht',
    description: 'Du hast ein selbst gesetztes Streak-Ziel erfolgreich geknackt. Starke Willenskraft!',
    tier: 'gold',
    icon: 'target',
    target: 1,
    unit: 'Ziel',
    evaluate: (ctx) => ({ current: Math.min(ctx.achievedGoalsCount, 1), target: 1, unlocked: ctx.achievedGoalsCount >= 1 })
  },
  {
    id: 'streak-14',
    title: 'Zwei-Wochen-Feuer',
    subtitle: '14er Streak erreicht',
    description: 'Vierzehn Einheiten in Folge! Aus erster Motivation ist längst echte Gewohnheit geworden.',
    tier: 'gold',
    icon: 'bolt',
    target: 14,
    unit: 'Streak',
    evaluate: (ctx) => ({ current: Math.min(ctx.maxBestStreak, 14), target: 14, unlocked: ctx.maxBestStreak >= 14 })
  },
  {
    id: 'streak-21',
    title: '21-Tage-Magie',
    subtitle: '21er Streak gemeistert',
    description: 'Einundzwanzig Einheiten am Stück – dein Körper und Kopf lieben diesen neuen Rhythmus!',
    tier: 'gold',
    icon: 'sun',
    target: 21,
    unit: 'Streak',
    evaluate: (ctx) => ({ current: Math.min(ctx.maxBestStreak, 21), target: 21, unlocked: ctx.maxBestStreak >= 21 })
  },
  {
    id: 'streak-30',
    title: 'Monats-Legende',
    subtitle: '30er Streak geknackt',
    description: 'Dreißig Einheiten in Folge ohne Unterbrechung! Eine absolute Spitzenleistung.',
    tier: 'platinum',
    icon: 'trophy',
    target: 30,
    unit: 'Streak',
    evaluate: (ctx) => ({ current: Math.min(ctx.maxBestStreak, 30), target: 30, unlocked: ctx.maxBestStreak >= 30 })
  },
  {
    id: 'allrounder',
    title: 'Allrounderin',
    subtitle: '3+ Trainings im Plan',
    description: 'Abwechslung macht stark: Du hast mindestens drei verschiedene Trainings in deinem Plan.',
    tier: 'bronze',
    icon: 'layers',
    target: 3,
    unit: 'Trainings',
    evaluate: (ctx) => ({ current: Math.min(ctx.habitCount, 3), target: 3, unlocked: ctx.habitCount >= 3 })
  },
  {
    id: 'bonus-star',
    title: 'Bonus-Stern',
    subtitle: 'Extra-Training am Pausentag',
    description: 'Du hast an einem eigentlichen Pausentag freiwillig eine Bonus-Einheit durchgezogen!',
    tier: 'silver',
    icon: 'star',
    target: 1,
    unit: 'Bonus',
    evaluate: (ctx) => ({ current: Math.min(ctx.bonusCheckins, 1), target: 1, unlocked: ctx.bonusCheckins >= 1 })
  },
  {
    id: 'club-25',
    title: '25er Club',
    subtitle: '25 Trainings gesamt',
    description: 'Fünfundzwanzig abgehakte Trainings insgesamt – was für eine beeindruckende Konstanz!',
    tier: 'gold',
    icon: 'medal',
    target: 25,
    unit: 'Trainings',
    evaluate: (ctx) => ({ current: Math.min(ctx.totalCheckins, 25), target: 25, unlocked: ctx.totalCheckins >= 25 })
  },
  {
    id: 'club-50',
    title: '50er Club',
    subtitle: '50 Trainings gesamt',
    description: 'Fünfzig absolvierte Trainings! Du bist komplett unaufhaltbar auf Kurs.',
    tier: 'platinum',
    icon: 'diamond',
    target: 50,
    unit: 'Trainings',
    evaluate: (ctx) => ({ current: Math.min(ctx.totalCheckins, 50), target: 50, unlocked: ctx.totalCheckins >= 50 })
  }
];

const BADGE_ICON_PATHS = {
  spark: `<path d="M12 3l2.1 5.2L19.3 10.3l-5.2 2.1L12 17.6l-2.1-5.2L4.7 10.3l5.2-2.1L12 3z" fill="currentColor"/>`,
  flame: `<path d="M12.6 2.6c.4 2.8-1 4.9-2.7 6.6C8.3 10.9 7 12.6 7 15.2c0 2.9 2.2 5.2 5 5.2s5-2.3 5-5.2c0-2.1-.9-3.9-2.2-5.2-.2 1.4-.8 2.4-1.9 2.9.6-2.1.7-4.9-.3-10.3z" fill="currentColor"/>`,
  crown: `<path d="M3.5 17.5L5 7.5l4.5 4 2.5-5 2.5 5 4.5-4 1.5 10h-17z" fill="currentColor"/><rect x="4" y="19" width="16" height="2" rx="1" fill="currentColor"/>`,
  calendar: `<rect x="4" y="5" width="16" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 3v4M16 3v4M4 10h16M9 14.5l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  target: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>`,
  bolt: `<path d="M13.5 2.5L5.5 13h5.5l-1 8.5L18.5 11H13l.5-8.5z" fill="currentColor"/>`,
  sun: `<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M2.5 12H5M19 12h2.5M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill="currentColor"/><path d="M7 6H4.5a1.5 1.5 0 0 0-1.5 1.5v1A3.5 3.5 0 0 0 6.5 12H7M17 6h2.5A1.5 1.5 0 0 1 21 7.5v1a3.5 3.5 0 0 1-3.5 3.5H17M12 14v4M8.5 20h7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
  layers: `<path d="M12 3.5L3.5 8 12 12.5 20.5 8 12 3.5z" fill="currentColor"/><path d="M3.5 12.2L12 16.7l8.5-4.5M3.5 16.2L12 20.7l8.5-4.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
  star: `<path d="M12 2.8l2.8 5.7 6.3.9-4.5 4.4 1.1 6.2L12 17l-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 2.8z" fill="currentColor"/>`,
  medal: `<path d="M8 3h8l-2 6h-4L8 3z" fill="currentColor" opacity="0.6"/><circle cx="12" cy="14.5" r="5.8" fill="currentColor"/>`,
  diamond: `<path d="M6.5 4.5h11l3 5L12 20.5 3.5 9.5l3-5z" fill="currentColor"/>`
};

/**
 * Renders a sculpted hexagonal medallion SVG inspired by Apple Fitness / Duolingo badges.
 */
export function renderBadgeMedallionSvg(badge, unlocked, size = 62) {
  const tier = TIER_META[badge.tier] || TIER_META.bronze;
  const gradId = `bg-${badge.id}-${size}-${unlocked ? 'on' : 'off'}`;
  const strokeId = `st-${badge.id}-${size}-${unlocked ? 'on' : 'off'}`;
  const iconSvg = BADGE_ICON_PATHS[badge.icon] || BADGE_ICON_PATHS.star;

  if (!unlocked) {
    return `
      <svg viewBox="0 0 80 80" width="${size}" height="${size}" class="badge-medallion-svg is-locked" aria-hidden="true">
        <path d="M40 5 L70 22 L70 58 L40 75 L10 58 L10 22 Z" fill="#EDE8E0" stroke="#D5CEC3" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M40 11 L64 25 L64 55 L40 69 L16 55 L16 25 Z" fill="#F5F1EB" stroke="#DFD8CD" stroke-width="1.4" stroke-linejoin="round"/>
        <g transform="translate(22, 22) scale(1.5)" color="#AEA79C">
          ${iconSvg}
        </g>
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 80 80" width="${size}" height="${size}" class="badge-medallion-svg is-unlocked" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${tier.ring1}"/>
          <stop offset="100%" stop-color="${tier.ring2}"/>
        </linearGradient>
        <linearGradient id="${strokeId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1"/>
        </linearGradient>
      </defs>
      <path d="M40 4 L71 21.5 L71 58.5 L40 76 L9 58.5 L9 21.5 Z" fill="url(#${gradId})" stroke="${tier.ring2}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M40 10 L65 24.5 L65 55.5 L40 70 L15 55.5 L15 24.5 Z" fill="none" stroke="url(#${strokeId})" stroke-width="2" stroke-linejoin="round"/>
      <g transform="translate(22, 22) scale(1.5)" color="#FFFFFF">
        ${iconSvg}
      </g>
    </svg>
  `;
}

function checkHasPerfectWeek(habits, todayStr) {
  if (!habits.length) return false;
  const allDates = new Set();
  for (const h of habits) {
    for (const d of h.completedDates || []) {
      allDates.add(d);
    }
  }
  if (allDates.size === 0) return false;

  const candidateWeeks = new Set();
  for (const d of allDates) {
    candidateWeeks.add(getWeekStart(d));
  }

  for (const weekStart of candidateWeeks) {
    const weekEnd = addDays(weekStart, 6);
    if (weekEnd > todayStr) continue; // Only completed weeks count for a full Mon-Sun perfect week

    let anyDueInWeek = false;
    let allMet = true;

    for (const habit of habits) {
      const created = habit.createdAt || weekStart;
      if (created > weekEnd) continue;

      const completedSet = new Set(habit.completedDates || []);
      if (habit.scheduleType === 'weekly_goal') {
        anyDueInWeek = true;
        let doneCount = 0;
        for (let i = 0; i < 7; i++) {
          if (completedSet.has(addDays(weekStart, i))) doneCount += 1;
        }
        if (doneCount < (habit.timesPerWeek || 3)) {
          allMet = false;
          break;
        }
      } else {
        for (let i = 0; i < 7; i++) {
          const dayStr = addDays(weekStart, i);
          if (isDueOnDate(habit, dayStr)) {
            anyDueInWeek = true;
            if (!completedSet.has(dayStr)) {
              allMet = false;
              break;
            }
          }
        }
        if (!allMet) break;
      }
    }

    if (anyDueInWeek && allMet) return true;
  }

  return false;
}

export function evaluateBadges(data, todayStr = toDateStr()) {
  const habits = data.habits || [];
  let totalCheckins = 0;
  let maxBestStreak = 0;
  let bonusCheckins = 0;
  let achievedGoalsCount = 0;

  for (const habit of habits) {
    const dates = habit.completedDates || [];
    totalCheckins += dates.length;
    const streak = calculateStreak(habit, todayStr);
    if (streak.best > maxBestStreak) maxBestStreak = streak.best;
    if (streak.current > maxBestStreak) maxBestStreak = streak.current;

    if (Array.isArray(habit.celebratedGoals) && habit.celebratedGoals.length > 0) {
      achievedGoalsCount += habit.celebratedGoals.length;
    } else if (habit.streakGoal > 0 && streak.best >= habit.streakGoal) {
      achievedGoalsCount += 1;
    }

    if (habit.scheduleType === 'weekdays' || habit.scheduleType === 'interval') {
      for (const d of dates) {
        if (!isDueOnDate(habit, d)) {
          bonusCheckins += 1;
        }
      }
    }
  }

  const ctx = {
    habitCount: habits.length,
    totalCheckins,
    maxBestStreak,
    bonusCheckins,
    achievedGoalsCount,
    hasPerfectWeek: checkHasPerfectWeek(habits, todayStr)
  };

  return BADGE_DEFINITIONS.map((def) => {
    const res = def.evaluate(ctx);
    return {
      ...def,
      tierMeta: TIER_META[def.tier],
      current: res.current,
      target: res.target,
      unlocked: res.unlocked,
      percent: Math.min(100, Math.round((res.current / Math.max(1, res.target)) * 100))
    };
  });
}
