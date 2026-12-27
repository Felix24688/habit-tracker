import { toDateStr } from './schedule.js';

const STORAGE_KEY = 'habitflow_data_v1';

function createStarterData() {
  const today = toDateStr();
  return {
    version: 1,
    habits: [
      {
        id: 'starter-daily-fitness',
        name: 'Tägliche Fitness-Übung',
        note: '15 Min. Bewegung & Mobility',
        icon: 'sparkle',
        color: 'terracotta',
        scheduleType: 'daily',
        weekdays: [1, 2, 3, 4, 5, 6, 7],
        intervalDays: 2,
        timesPerWeek: 3,
        startDate: today,
        createdAt: today,
        completedDates: []
      },
      {
        id: 'starter-tuesday-hoop',
        name: 'Hula-Hoop',
        note: '20 Min. mit Lieblingsmusik',
        icon: 'hoop',
        color: 'amber',
        scheduleType: 'weekdays',
        weekdays: [2], // Jeden Dienstag
        intervalDays: 2,
        timesPerWeek: 1,
        startDate: today,
        createdAt: today,
        completedDates: []
      }
    ]
  };
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const starter = createStarterData();
      saveData(starter);
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.habits)) {
      const starter = createStarterData();
      saveData(starter);
      return starter;
    }
    return parsed;
  } catch {
    return createStarterData();
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Could not save data to localStorage:', err);
  }
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `habit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function validateBackupPayload(obj) {
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.habits)) {
    return null;
  }
  const cleanHabits = obj.habits
    .filter((h) => h && typeof h.name === 'string' && h.name.trim().length > 0)
    .map((h) => ({
      id: typeof h.id === 'string' ? h.id : generateId(),
      name: h.name.trim().slice(0, 60),
      note: typeof h.note === 'string' ? h.note.trim().slice(0, 60) : '',
      icon: typeof h.icon === 'string' ? h.icon : 'sparkle',
      color: typeof h.color === 'string' ? h.color : 'terracotta',
      scheduleType: ['daily', 'weekdays', 'interval', 'weekly_goal'].includes(h.scheduleType)
        ? h.scheduleType
        : 'daily',
      weekdays: Array.isArray(h.weekdays) ? h.weekdays.filter((d) => d >= 1 && d <= 7) : [2],
      intervalDays: Math.min(30, Math.max(2, Number(h.intervalDays) || 2)),
      timesPerWeek: Math.min(7, Math.max(1, Number(h.timesPerWeek) || 3)),
      startDate: typeof h.startDate === 'string' ? h.startDate : toDateStr(),
      createdAt: typeof h.createdAt === 'string' ? h.createdAt : toDateStr(),
      completedDates: Array.isArray(h.completedDates)
        ? [...new Set(h.completedDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort()
        : []
    }));

  return {
    version: 1,
    habits: cleanHabits
  };
}
