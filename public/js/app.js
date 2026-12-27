import {
  addDays,
  calculateStreak,
  formatLongGermanDate,
  formatMonthYear,
  formatSchedule,
  getGreeting,
  getIsoWeekday,
  getMilestoneKicker,
  getShortWeekday,
  getWeekStart,
  getWeeklyDoneCount,
  isDueOnDate,
  toDateStr
} from './schedule.js';
import {
  generateId,
  loadData,
  saveData,
  validateBackupPayload
} from './storage.js';
import {
  FLAME_SVG,
  HABIT_COLORS,
  HABIT_ICONS,
  getColorConfig,
  getIconSvg
} from './icons.js';
import { ConfettiEngine } from './confetti.js';

const state = {
  data: loadData(),
  today: toDateStr(),
  selectedDate: toDateStr(),
  activeView: 'today',
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
  justCheckedId: null,
  celebrationTimer: null,
  noticeTimer: null,
  // Modal form state
  formScheduleType: 'daily',
  formWeekdays: [2],
  formIntervalDays: 2,
  formTimesPerWeek: 3,
  formIcon: 'sparkle',
  formColor: 'terracotta'
};

// DOM References
const el = {
  confettiCanvas: document.getElementById('confetti-canvas'),
  headerDate: document.getElementById('header-date'),
  headerGreeting: document.getElementById('header-greeting'),
  progressWrap: document.getElementById('daily-progress-wrap'),
  progressFill: document.getElementById('progress-ring-fill'),
  progressLabel: document.getElementById('progress-ring-label'),
  btnAddTop: document.getElementById('btn-add-top'),
  btnEmptyAdd: document.getElementById('btn-empty-add'),
  btnPlanAdd: document.getElementById('btn-plan-add'),

  weekStrip: document.getElementById('week-strip'),
  weekStripLabel: document.getElementById('week-strip-label'),
  btnJumpToday: document.getElementById('btn-jump-today'),

  allDoneBanner: document.getElementById('all-done-banner'),
  allDoneSub: document.getElementById('all-done-sub'),
  dueHeading: document.getElementById('due-heading'),
  dueCountBadge: document.getElementById('due-count-badge'),
  dueHabitsList: document.getElementById('due-habits-list'),
  otherHabitsSection: document.getElementById('other-habits-section'),
  otherCountBadge: document.getElementById('other-count-badge'),
  otherHabitsList: document.getElementById('other-habits-list'),
  emptyState: document.getElementById('empty-state'),

  // Stats
  statBestStreak: document.getElementById('stat-best-streak'),
  statBestStreakUnit: document.getElementById('stat-best-streak-unit'),
  statTotalCheckins: document.getElementById('stat-total-checkins'),
  statWeekCheckins: document.getElementById('stat-week-checkins'),
  calPrev: document.getElementById('cal-prev'),
  calNext: document.getElementById('cal-next'),
  calMonthTitle: document.getElementById('cal-month-title'),
  calGrid: document.getElementById('cal-grid'),
  statsHabitsList: document.getElementById('stats-habits-list'),

  // Plan
  planHabitsList: document.getElementById('plan-habits-list'),
  iosInstallCard: document.getElementById('ios-install-card'),
  btnExportData: document.getElementById('btn-export-data'),
  inputImportData: document.getElementById('input-import-data'),

  // Navigation
  navItems: document.querySelectorAll('.nav-item'),
  views: {
    today: document.getElementById('view-today'),
    stats: document.getElementById('view-stats'),
    plan: document.getElementById('view-plan')
  },

  // Celebration Toast
  celebrationToast: document.getElementById('celebration-toast'),
  celebrationKicker: document.getElementById('celebration-kicker'),
  celebrationNumber: document.getElementById('celebration-number'),
  celebrationUnit: document.getElementById('celebration-unit'),
  celebrationDetail: document.getElementById('celebration-detail'),
  celebrationClose: document.getElementById('celebration-close'),

  // Modal
  modalBackdrop: document.getElementById('habit-modal-backdrop'),
  modalTitle: document.getElementById('modal-title'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  habitForm: document.getElementById('habit-form'),
  habitIdInput: document.getElementById('habit-id'),
  habitNameInput: document.getElementById('habit-name'),
  habitNameError: document.getElementById('habit-name-error'),
  habitNoteInput: document.getElementById('habit-note'),
  scheduleTypeBtns: document.querySelectorAll('.schedule-type-btn'),
  optWeekdays: document.getElementById('schedule-opt-weekdays'),
  optInterval: document.getElementById('schedule-opt-interval'),
  optWeekly: document.getElementById('schedule-opt-weekly'),
  weekdayPills: document.querySelectorAll('.weekday-pill'),
  weekdaysError: document.getElementById('weekdays-error'),
  intervalDec: document.getElementById('interval-dec'),
  intervalInc: document.getElementById('interval-inc'),
  intervalVal: document.getElementById('interval-val'),
  weeklyDec: document.getElementById('weekly-dec'),
  weeklyInc: document.getElementById('weekly-inc'),
  weeklyVal: document.getElementById('weekly-val'),
  schedulePreview: document.getElementById('schedule-preview'),
  iconPicker: document.getElementById('icon-picker'),
  colorPicker: document.getElementById('color-picker'),
  btnDeleteHabit: document.getElementById('btn-delete-habit'),

  noticeToast: document.getElementById('notice-toast')
};

const confetti = new ConfettiEngine(el.confettiCanvas);
const RING_CIRCUMFERENCE = 2 * Math.PI * 19; // ~119.38

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showNotice(message) {
  clearTimeout(state.noticeTimer);
  el.noticeToast.textContent = message;
  el.noticeToast.classList.add('is-visible');
  state.noticeTimer = setTimeout(() => {
    el.noticeToast.classList.remove('is-visible');
  }, 2400);
}

function animateNumber(element, target) {
  const safeTarget = Math.max(0, Number(target) || 0);
  if (safeTarget <= 1) {
    element.textContent = String(safeTarget);
    return;
  }
  const duration = 520;
  const start = performance.now();
  const from = Math.max(0, safeTarget - Math.min(safeTarget, 8));

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(from + (safeTarget - from) * eased);
    element.textContent = String(val);
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = String(safeTarget);
    }
  }
  requestAnimationFrame(tick);
}

function showCelebration(habit, streakInfo) {
  clearTimeout(state.celebrationTimer);

  const flame = el.celebrationToast.querySelector('.celebration-flame');
  flame.style.animation = 'none';
  void flame.offsetWidth;
  flame.style.animation = '';

  const kicker = habit.scheduleType === 'weekly_goal' && streakInfo.weeklyProgress.done < streakInfo.weeklyProgress.target
    ? 'Super gemacht!'
    : getMilestoneKicker(streakInfo.celebrationNumber);

  el.celebrationKicker.textContent = kicker;
  el.celebrationUnit.textContent = streakInfo.celebrationUnit;
  el.celebrationDetail.textContent = streakInfo.celebrationDetail;

  el.celebrationToast.setAttribute('aria-hidden', 'false');
  el.celebrationToast.classList.add('is-visible');
  animateNumber(el.celebrationNumber, streakInfo.celebrationNumber);

  state.celebrationTimer = setTimeout(() => {
    hideCelebration();
  }, 3800);
}

function hideCelebration() {
  clearTimeout(state.celebrationTimer);
  el.celebrationToast.classList.remove('is-visible');
  el.celebrationToast.setAttribute('aria-hidden', 'true');
}

function getDayStatus(dateStr) {
  const habits = state.data.habits;
  if (habits.length === 0) return 'none';
  const due = habits.filter((h) => isDueOnDate(h, dateStr));
  const doneDue = due.filter((h) => (h.completedDates || []).includes(dateStr));
  const anyDone = habits.some((h) => (h.completedDates || []).includes(dateStr));

  if (due.length > 0 && doneDue.length >= due.length) return 'complete';
  if (doneDue.length > 0 || anyDone) return 'partial';
  return 'none';
}

/* -------------------------------------------------------------------------- */
/* Rendering                                                                  */
/* -------------------------------------------------------------------------- */

function renderHeader() {
  state.today = toDateStr();
  const isToday = state.selectedDate === state.today;
  el.headerDate.textContent = formatLongGermanDate(state.selectedDate);

  if (state.activeView === 'stats') {
    el.headerGreeting.textContent = 'Dein Fortschritt';
  } else if (state.activeView === 'plan') {
    el.headerGreeting.textContent = 'Trainingsplan';
  } else {
    el.headerGreeting.textContent = isToday ? getGreeting() : 'Rückblick';
  }

  const habits = state.data.habits;
  const due = habits.filter((h) => isDueOnDate(h, state.selectedDate));
  const doneCount = due.filter((h) => (h.completedDates || []).includes(state.selectedDate)).length;
  const total = due.length;
  const ratio = total > 0 ? Math.min(1, doneCount / total) : 0;

  el.progressFill.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  el.progressFill.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - ratio)}`;
  el.progressLabel.textContent = `${doneCount}/${total}`;
  el.progressWrap.classList.toggle('is-complete', total > 0 && doneCount >= total);
}

function renderWeekStrip() {
  const today = state.today;
  const days = [];
  for (let i = -6; i <= 0; i++) {
    days.push(addDays(today, i));
  }

  el.btnJumpToday.classList.toggle('is-hidden', state.selectedDate === today);
  el.weekStripLabel.textContent = state.selectedDate === today ? 'Letzte 7 Tage' : formatLongGermanDate(state.selectedDate);

  el.weekStrip.innerHTML = days
    .map((dateStr) => {
      const status = getDayStatus(dateStr);
      const isSelected = dateStr === state.selectedDate;
      const isToday = dateStr === today;
      const dayNum = Number(dateStr.split('-')[2]);
      const classes = [
        'day-pill',
        isSelected ? 'is-selected' : '',
        isToday ? 'is-today' : '',
        status === 'complete' ? 'has-complete' : status === 'partial' ? 'has-partial' : ''
      ]
        .filter(Boolean)
        .join(' ');

      return `
        <button type="button" class="${classes}" data-date="${dateStr}" role="tab" aria-selected="${isSelected}">
          <span class="day-pill-name">${getShortWeekday(dateStr)}</span>
          <span class="day-pill-num">${dayNum}</span>
          <span class="day-pill-dot" aria-hidden="true"></span>
        </button>
      `;
    })
    .join('');
}

function renderHabitCard(habit, { isOptional = false } = {}) {
  const dateStr = state.selectedDate;
  const isDone = (habit.completedDates || []).includes(dateStr);
  const colorCfg = getColorConfig(habit.color);
  const streak = calculateStreak(habit, dateStr);
  const justChecked = state.justCheckedId === habit.id;

  const scheduleLabel = formatSchedule(habit);
  let metaParts = [scheduleLabel];
  if (habit.scheduleType === 'weekly_goal') {
    const doneWeek = getWeeklyDoneCount(habit, dateStr);
    metaParts = [`${doneWeek}/${habit.timesPerWeek} diese Woche`];
  }
  if (habit.note) {
    metaParts.push(habit.note);
  }

  const showStreakBadge = streak.current > 0;
  const cardClasses = [
    'habit-card',
    isDone ? 'is-done' : '',
    isOptional ? 'is-optional' : '',
    justChecked ? 'is-just-checked' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <article
      class="${cardClasses}"
      data-habit-id="${escapeHtml(habit.id)}"
      style="--habit-color: ${colorCfg.color}; --habit-bg: ${colorCfg.bg};"
    >
      <div class="habit-icon-badge" aria-hidden="true">
        ${getIconSvg(habit.icon)}
      </div>
      <div class="habit-body" data-action="edit" data-habit-id="${escapeHtml(habit.id)}" role="button" tabindex="0" aria-label="${escapeHtml(habit.name)} bearbeiten">
        <div class="habit-title-row">
          <h3 class="habit-name">${escapeHtml(habit.name)}</h3>
        </div>
        <p class="habit-meta">${escapeHtml(metaParts.join(' · '))}</p>
        ${
          showStreakBadge
            ? `<span class="habit-streak-pill ${isDone ? 'is-done-streak' : ''}">${FLAME_SVG} ${escapeHtml(streak.label)}</span>`
            : ''
        }
      </div>
      <button
        type="button"
        class="habit-check-btn ${isDone ? 'is-checked' : ''}"
        data-action="toggle"
        data-habit-id="${escapeHtml(habit.id)}"
        aria-pressed="${isDone}"
        aria-label="${escapeHtml(habit.name)} ${isDone ? 'als offen markieren' : 'abhaken'}"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path class="check-path" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </button>
    </article>
  `;
}

function renderTodayView() {
  const habits = state.data.habits;
  const dateStr = state.selectedDate;
  const isToday = dateStr === state.today;

  if (habits.length === 0) {
    el.emptyState.classList.remove('is-hidden');
    el.allDoneBanner.classList.add('is-hidden');
    el.dueHabitsList.innerHTML = '';
    el.otherHabitsSection.classList.add('is-hidden');
    el.dueCountBadge.textContent = '0';
    return;
  }

  el.emptyState.classList.add('is-hidden');

  const dueHabits = [];
  const otherHabits = [];

  for (const habit of habits) {
    if (isDueOnDate(habit, dateStr)) {
      dueHabits.push(habit);
    } else {
      otherHabits.push(habit);
    }
  }

  // Sort unchecked first so what's still open stays effortless to tap
  const sortDoneLast = (a, b) => {
    const aDone = (a.completedDates || []).includes(dateStr) ? 1 : 0;
    const bDone = (b.completedDates || []).includes(dateStr) ? 1 : 0;
    return aDone - bDone;
  };

  dueHabits.sort(sortDoneLast);

  el.dueHeading.textContent = isToday ? 'Heute dran' : 'An diesem Tag dran';
  el.dueCountBadge.textContent = String(dueHabits.length);

  if (dueHabits.length > 0) {
    el.dueHabitsList.innerHTML = dueHabits.map((h) => renderHabitCard(h)).join('');
  } else {
    el.dueHabitsList.innerHTML = `
      <div class="card-panel" style="margin-bottom:0; text-align:center;">
        <p class="panel-text">Heute ist ein entspannter Pausentag – keine festen Trainings geplant.</p>
      </div>
    `;
  }

  const allDueCompleted =
    dueHabits.length > 0 &&
    dueHabits.every((h) => (h.completedDates || []).includes(dateStr));

  el.allDoneBanner.classList.toggle('is-hidden', !allDueCompleted);
  if (allDueCompleted) {
    el.allDoneSub.textContent = isToday
      ? 'Stark durchgezogen – genieße das gute Gefühl.'
      : 'Alle geplanten Trainings an diesem Tag erledigt.';
  }

  if (otherHabits.length > 0) {
    el.otherHabitsSection.classList.remove('is-hidden');
    el.otherCountBadge.textContent = String(otherHabits.length);
    el.otherHabitsList.innerHTML = otherHabits
      .map((h) => renderHabitCard(h, { isOptional: true }))
      .join('');
  } else {
    el.otherHabitsSection.classList.add('is-hidden');
  }

  state.justCheckedId = null;
}

function renderStatsView() {
  const habits = state.data.habits;
  const today = state.today;
  const weekStart = getWeekStart(today);

  let bestActive = 0;
  let totalCheckins = 0;
  let weekCheckins = 0;

  const habitStats = habits.map((h) => {
    const streak = calculateStreak(h, today);
    const dates = h.completedDates || [];
    totalCheckins += dates.length;
    weekCheckins += dates.filter((d) => d >= weekStart && d <= today).length;
    if (streak.current > bestActive) bestActive = streak.current;
    return { habit: h, streak };
  });

  el.statBestStreak.textContent = String(bestActive);
  el.statBestStreakUnit.textContent = bestActive === 1 ? 'Einheit in Folge' : 'In Folge';
  el.statTotalCheckins.textContent = String(totalCheckins);
  el.statWeekCheckins.textContent = String(weekCheckins);

  // Calendar Heatmap
  const year = state.calendarYear;
  const month = state.calendarMonth;
  el.calMonthTitle.textContent = formatMonthYear(year, month);

  const firstOfMonth = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const leadingBlanks = getIsoWeekday(firstOfMonth) - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let cellsHtml = '';
  for (let i = 0; i < leadingBlanks; i++) {
    cellsHtml += `<div class="cal-cell is-empty" aria-hidden="true"></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isFuture = dateStr > today;
    const status = isFuture ? 'none' : getDayStatus(dateStr);
    const levelClass = status === 'complete' ? 'level-2' : status === 'partial' ? 'level-1' : '';
    const classes = [
      'cal-cell',
      levelClass,
      isFuture ? 'is-future' : '',
      dateStr === today ? 'is-today' : ''
    ]
      .filter(Boolean)
      .join(' ');
    cellsHtml += `<div class="${classes}" title="${formatLongGermanDate(dateStr)}">${d}</div>`;
  }
  el.calGrid.innerHTML = cellsHtml;

  // Per-Habit Streak Breakdown
  if (habitStats.length === 0) {
    el.statsHabitsList.innerHTML = `<div class="card-panel"><p class="panel-text">Lege zuerst ein Training an, um deine Streaks hier zu sehen.</p></div>`;
    return;
  }

  el.statsHabitsList.innerHTML = habitStats
    .map(({ habit, streak }) => {
      const colorCfg = getColorConfig(habit.color);
      return `
        <div class="stats-habit-row" style="--habit-color: ${colorCfg.color}; --habit-bg: ${colorCfg.bg};">
          <div class="habit-icon-badge" aria-hidden="true">${getIconSvg(habit.icon)}</div>
          <div class="stats-habit-info">
            <h3 class="stats-habit-name">${escapeHtml(habit.name)}</h3>
            <p class="stats-habit-sub">${escapeHtml(formatSchedule(habit))} · ${(habit.completedDates || []).length}× gesamt</p>
          </div>
          <div class="stats-habit-nums">
            <span class="stats-streak-big">${escapeHtml(streak.label)}</span>
            <span class="stats-best-small">Rekord: ${streak.best}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderPlanView() {
  const habits = state.data.habits;

  // Hide iOS install hint when already running as standalone installed PWA
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  el.iosInstallCard.classList.toggle('is-hidden', isStandalone);

  if (habits.length === 0) {
    el.planHabitsList.innerHTML = `
      <div class="card-panel">
        <p class="panel-text">Noch keine Trainings vorhanden. Tippe oben auf „+ Hinzufügen“.</p>
      </div>
    `;
    return;
  }

  el.planHabitsList.innerHTML = habits
    .map((habit) => {
      const colorCfg = getColorConfig(habit.color);
      const sub = [formatSchedule(habit), habit.note].filter(Boolean).join(' · ');
      return `
        <div class="plan-habit-row" style="--habit-color: ${colorCfg.color}; --habit-bg: ${colorCfg.bg};">
          <div class="habit-icon-badge" aria-hidden="true">${getIconSvg(habit.icon)}</div>
          <div class="plan-habit-info">
            <h3 class="plan-habit-name">${escapeHtml(habit.name)}</h3>
            <p class="plan-habit-sub">${escapeHtml(sub)}</p>
          </div>
          <button type="button" class="plan-edit-btn" data-action="edit" data-habit-id="${escapeHtml(habit.id)}">
            Bearbeiten
          </button>
        </div>
      `;
    })
    .join('');
}

function renderAll() {
  renderHeader();
  renderWeekStrip();
  renderTodayView();
  if (state.activeView === 'stats') renderStatsView();
  if (state.activeView === 'plan') renderPlanView();
}

/* -------------------------------------------------------------------------- */
/* Interactions                                                               */
/* -------------------------------------------------------------------------- */

function toggleHabitCompletion(habitId, triggerButton) {
  const habit = state.data.habits.find((h) => h.id === habitId);
  if (!habit) return;

  const dateStr = state.selectedDate;
  const dates = new Set(habit.completedDates || []);
  const wasDone = dates.has(dateStr);

  if (wasDone) {
    dates.delete(dateStr);
    habit.completedDates = [...dates].sort();
    saveData(state.data);
    renderAll();
    return;
  }

  // Mark as completed!
  dates.add(dateStr);
  habit.completedDates = [...dates].sort();
  state.justCheckedId = habit.id;
  saveData(state.data);

  const streakInfo = calculateStreak(habit, dateStr);
  renderAll();

  // Launch confetti from tapped button + full-screen confetti rain
  let originX = window.innerWidth / 2;
  let originY = window.innerHeight * 0.45;
  if (triggerButton) {
    const rect = triggerButton.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }
  confetti.launch(originX, originY);
  showCelebration(habit, streakInfo);
}

function switchView(viewName) {
  if (!el.views[viewName]) return;
  state.activeView = viewName;

  for (const [key, section] of Object.entries(el.views)) {
    section.classList.toggle('is-active', key === viewName);
  }
  el.navItems.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewName);
  });

  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* -------------------------------------------------------------------------- */
/* Modal: Add / Edit Habit                                                    */
/* -------------------------------------------------------------------------- */

function buildPickers() {
  el.iconPicker.innerHTML = HABIT_ICONS.map(
    (icon) => `
      <button type="button" class="icon-choice" data-icon="${icon.id}" title="${icon.label}" aria-label="${icon.label}">
        ${icon.svg}
      </button>
    `
  ).join('');

  el.colorPicker.innerHTML = HABIT_COLORS.map(
    (c) => `
      <button type="button" class="color-choice" data-color="${c.id}" style="background:${c.color};" title="${c.label}" aria-label="${c.label}"></button>
    `
  ).join('');
}

function syncModalFormUI() {
  el.scheduleTypeBtns.forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.schedule === state.formScheduleType);
  });

  el.optWeekdays.classList.toggle('is-hidden', state.formScheduleType !== 'weekdays');
  el.optInterval.classList.toggle('is-hidden', state.formScheduleType !== 'interval');
  el.optWeekly.classList.toggle('is-hidden', state.formScheduleType !== 'weekly_goal');

  el.weekdayPills.forEach((pill) => {
    const day = Number(pill.dataset.day);
    pill.classList.toggle('is-selected', state.formWeekdays.includes(day));
  });

  el.intervalVal.textContent = `${state.formIntervalDays} Tage`;
  el.weeklyVal.textContent = `${state.formTimesPerWeek}× / Woche`;

  el.iconPicker.querySelectorAll('.icon-choice').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.icon === state.formIcon);
  });

  el.colorPicker.querySelectorAll('.color-choice').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.color === state.formColor);
  });

  const previewText = formatSchedule({
    scheduleType: state.formScheduleType,
    weekdays: state.formWeekdays,
    intervalDays: state.formIntervalDays,
    timesPerWeek: state.formTimesPerWeek
  });
  el.schedulePreview.textContent = `Wiederholt sich: ${previewText}`;
}

function openHabitModal(habitId = null) {
  el.habitNameError.classList.add('is-hidden');
  el.weekdaysError.classList.add('is-hidden');

  const existing = habitId ? state.data.habits.find((h) => h.id === habitId) : null;

  if (existing) {
    el.modalTitle.textContent = 'Training bearbeiten';
    el.habitIdInput.value = existing.id;
    el.habitNameInput.value = existing.name;
    el.habitNoteInput.value = existing.note || '';
    state.formScheduleType = existing.scheduleType || 'daily';
    state.formWeekdays = [...(existing.weekdays || [2])];
    state.formIntervalDays = existing.intervalDays || 2;
    state.formTimesPerWeek = existing.timesPerWeek || 3;
    state.formIcon = existing.icon || 'sparkle';
    state.formColor = existing.color || 'terracotta';
    el.btnDeleteHabit.classList.remove('is-hidden');
  } else {
    el.modalTitle.textContent = 'Neues Training';
    el.habitIdInput.value = '';
    el.habitNameInput.value = '';
    el.habitNoteInput.value = '';
    state.formScheduleType = 'weekdays';
    state.formWeekdays = [2]; // Dienstag voreingestellt als hilfreiches Beispiel
    state.formIntervalDays = 2;
    state.formTimesPerWeek = 3;
    state.formIcon = 'hoop';
    state.formColor = 'terracotta';
    el.btnDeleteHabit.classList.add('is-hidden');
  }

  syncModalFormUI();
  el.modalBackdrop.classList.add('is-open');
  el.modalBackdrop.setAttribute('aria-hidden', 'false');
  setTimeout(() => el.habitNameInput.focus(), 180);
}

function closeHabitModal() {
  el.modalBackdrop.classList.remove('is-open');
  el.modalBackdrop.setAttribute('aria-hidden', 'true');
}

function handleSaveHabit(event) {
  event.preventDefault();
  const name = el.habitNameInput.value.trim();
  const note = el.habitNoteInput.value.trim();

  if (!name) {
    el.habitNameError.classList.remove('is-hidden');
    el.habitNameInput.focus();
    return;
  }
  el.habitNameError.classList.add('is-hidden');

  if (state.formScheduleType === 'weekdays' && state.formWeekdays.length === 0) {
    el.weekdaysError.classList.remove('is-hidden');
    return;
  }
  el.weekdaysError.classList.add('is-hidden');

  const editId = el.habitIdInput.value;
  if (editId) {
    const target = state.data.habits.find((h) => h.id === editId);
    if (target) {
      target.name = name;
      target.note = note;
      target.scheduleType = state.formScheduleType;
      target.weekdays = [...state.formWeekdays].sort((a, b) => a - b);
      target.intervalDays = state.formIntervalDays;
      target.timesPerWeek = state.formTimesPerWeek;
      target.icon = state.formIcon;
      target.color = state.formColor;
    }
    showNotice('Training aktualisiert');
  } else {
    const today = toDateStr();
    state.data.habits.push({
      id: generateId(),
      name,
      note,
      icon: state.formIcon,
      color: state.formColor,
      scheduleType: state.formScheduleType,
      weekdays: [...state.formWeekdays].sort((a, b) => a - b),
      intervalDays: state.formIntervalDays,
      timesPerWeek: state.formTimesPerWeek,
      startDate: state.selectedDate || today,
      createdAt: today,
      completedDates: []
    });
    showNotice('Neues Training angelegt');
  }

  saveData(state.data);
  closeHabitModal();
  renderAll();
}

function handleDeleteHabit() {
  const editId = el.habitIdInput.value;
  if (!editId) return;
  const target = state.data.habits.find((h) => h.id === editId);
  if (!target) return;

  const confirmed = window.confirm(`„${target.name}“ wirklich löschen? Alle bisherigen Einträge dafür gehen verloren.`);
  if (!confirmed) return;

  state.data.habits = state.data.habits.filter((h) => h.id !== editId);
  saveData(state.data);
  closeHabitModal();
  renderAll();
  showNotice('Training gelöscht');
}

/* -------------------------------------------------------------------------- */
/* Backup Export & Import                                                     */
/* -------------------------------------------------------------------------- */

function handleExportBackup() {
  const payload = JSON.stringify(state.data, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `habitflow-backup-${toDateStr()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showNotice('Backup heruntergeladen');
}

function handleImportBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const validated = validateBackupPayload(parsed);
      if (!validated) {
        showNotice('Ungültige Backup-Datei');
        return;
      }
      state.data = validated;
      saveData(state.data);
      renderAll();
      showNotice(`${validated.habits.length} Trainings wiederhergestellt`);
    } catch {
      showNotice('Backup konnte nicht gelesen werden');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

/* -------------------------------------------------------------------------- */
/* Event Wiring & PWA Service Worker                                          */
/* -------------------------------------------------------------------------- */

function bindEvents() {
  // Navigation
  el.navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Add buttons
  el.btnAddTop.addEventListener('click', () => openHabitModal());
  el.btnEmptyAdd.addEventListener('click', () => openHabitModal());
  el.btnPlanAdd.addEventListener('click', () => openHabitModal());

  // Week strip selection
  el.weekStrip.addEventListener('click', (e) => {
    const pill = e.target.closest('.day-pill');
    if (!pill) return;
    state.selectedDate = pill.dataset.date;
    renderAll();
  });

  el.btnJumpToday.addEventListener('click', () => {
    state.selectedDate = toDateStr();
    renderAll();
  });

  // Habit Card Actions (delegated across Today & Plan)
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-action="toggle"]');
    if (toggleBtn) {
      e.stopPropagation();
      toggleHabitCompletion(toggleBtn.dataset.habitId, toggleBtn);
      return;
    }

    const editEl = e.target.closest('[data-action="edit"]');
    if (editEl) {
      openHabitModal(editEl.dataset.habitId);
    }
  });

  // Celebration Toast dismiss
  el.celebrationClose.addEventListener('click', hideCelebration);
  el.celebrationToast.addEventListener('click', (e) => {
    if (e.target !== el.celebrationClose) hideCelebration();
  });

  // Calendar month navigation
  el.calPrev.addEventListener('click', () => {
    state.calendarMonth -= 1;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear -= 1;
    }
    renderStatsView();
  });

  el.calNext.addEventListener('click', () => {
    state.calendarMonth += 1;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear += 1;
    }
    renderStatsView();
  });

  // Modal controls
  el.btnCloseModal.addEventListener('click', closeHabitModal);
  el.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.modalBackdrop) closeHabitModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && el.modalBackdrop.classList.contains('is-open')) {
      closeHabitModal();
    }
  });

  el.habitForm.addEventListener('submit', handleSaveHabit);
  el.btnDeleteHabit.addEventListener('click', handleDeleteHabit);

  // Schedule type selection
  el.scheduleTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.formScheduleType = btn.dataset.schedule;
      el.weekdaysError.classList.add('is-hidden');
      syncModalFormUI();
    });
  });

  // Weekday toggles
  el.weekdayPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const day = Number(pill.dataset.day);
      if (state.formWeekdays.includes(day)) {
        state.formWeekdays = state.formWeekdays.filter((d) => d !== day);
      } else {
        state.formWeekdays = [...state.formWeekdays, day].sort((a, b) => a - b);
      }
      el.weekdaysError.classList.add('is-hidden');
      syncModalFormUI();
    });
  });

  // Steppers
  el.intervalDec.addEventListener('click', () => {
    state.formIntervalDays = Math.max(2, state.formIntervalDays - 1);
    syncModalFormUI();
  });
  el.intervalInc.addEventListener('click', () => {
    state.formIntervalDays = Math.min(14, state.formIntervalDays + 1);
    syncModalFormUI();
  });
  el.weeklyDec.addEventListener('click', () => {
    state.formTimesPerWeek = Math.max(1, state.formTimesPerWeek - 1);
    syncModalFormUI();
  });
  el.weeklyInc.addEventListener('click', () => {
    state.formTimesPerWeek = Math.min(6, state.formTimesPerWeek + 1);
    syncModalFormUI();
  });

  // Icon & color pickers
  el.iconPicker.addEventListener('click', (e) => {
    const choice = e.target.closest('.icon-choice');
    if (!choice) return;
    state.formIcon = choice.dataset.icon;
    syncModalFormUI();
  });

  el.colorPicker.addEventListener('click', (e) => {
    const choice = e.target.closest('.color-choice');
    if (!choice) return;
    state.formColor = choice.dataset.color;
    syncModalFormUI();
  });

  // Backup export & import
  el.btnExportData.addEventListener('click', handleExportBackup);
  el.inputImportData.addEventListener('change', handleImportBackup);

  // Refresh automatically if day rolls over while PWA was backgrounded on iOS
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const nowStr = toDateStr();
      if (nowStr !== state.today) {
        state.today = nowStr;
        state.selectedDate = nowStr;
        renderAll();
      }
    }
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker registration skipped:', err);
      });
    });
  }
}

buildPickers();
bindEvents();
renderAll();
registerServiceWorker();
