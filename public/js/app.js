import {
  addDays,
  calculateStreak,
  formatGoalValue,
  formatLongGermanDate,
  formatMonthYear,
  formatSchedule,
  formatWeekRange,
  getGoalExtensionSuggestions,
  getGoalPresets,
  getGoalUnitLabel,
  getGreeting,
  getIsoWeekNumber,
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
import {
  evaluateBadges,
  renderBadgeMedallionSvg
} from './badges.js';
import { ConfettiEngine } from './confetti.js';

const WEEK_PAST_COUNT = 12;
const WEEK_FUTURE_COUNT = 6;
const TOTAL_WEEKS = WEEK_PAST_COUNT + 1 + WEEK_FUTURE_COUNT;
const TODAY_WEEK_INDEX = WEEK_PAST_COUNT;

const state = {
  data: loadData(),
  today: toDateStr(),
  selectedDate: toDateStr(),
  visibleWeekIndex: TODAY_WEEK_INDEX,
  carouselAnchorToday: null,
  carouselScrollTimer: null,
  isProgrammaticScroll: false,
  programmaticScrollTimer: null,
  updateAvailable: false,
  swRegistration: null,
  activeView: 'today',
  badgeFilter: 'all',
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
  justCheckedId: null,
  celebrationTimer: null,
  noticeTimer: null,
  // Habit modal form state
  formScheduleType: 'daily',
  formWeekdays: [2],
  formIntervalDays: 2,
  formTimesPerWeek: 3,
  formStreakGoal: 7,
  formIcon: 'sparkle',
  formColor: 'terracotta',
  // Goal reached modal state
  goalModalHabitId: null,
  goalModalSelectedTarget: null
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

  weekCarousel: document.getElementById('week-carousel'),
  weekStripLabel: document.getElementById('week-strip-label'),
  btnWeekPrev: document.getElementById('btn-week-prev'),
  btnWeekNext: document.getElementById('btn-week-next'),
  btnJumpToday: document.getElementById('btn-jump-today'),

  allDoneBanner: document.getElementById('all-done-banner'),
  allDoneSub: document.getElementById('all-done-sub'),
  futureDayBanner: document.getElementById('future-day-banner'),
  futureDayText: document.getElementById('future-day-text'),
  dueHeading: document.getElementById('due-heading'),
  dueCountBadge: document.getElementById('due-count-badge'),
  dueHabitsList: document.getElementById('due-habits-list'),
  otherHabitsSection: document.getElementById('other-habits-section'),
  otherSectionHint: document.getElementById('other-section-hint'),
  otherCountBadge: document.getElementById('other-count-badge'),
  otherHabitsList: document.getElementById('other-habits-list'),
  emptyState: document.getElementById('empty-state'),

  // Stats & Badges
  statBestStreak: document.getElementById('stat-best-streak'),
  statBestStreakUnit: document.getElementById('stat-best-streak-unit'),
  statTotalCheckins: document.getElementById('stat-total-checkins'),
  statBadgesCount: document.getElementById('stat-badges-count'),
  badgesProgressPill: document.getElementById('badges-progress-pill'),
  badgeFilterBtns: document.querySelectorAll('.badge-filter-btn'),
  badgesGrid: document.getElementById('badges-grid'),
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
  appUpdateCard: document.getElementById('app-update-card'),
  updateStatusPill: document.getElementById('update-status-pill'),
  updateCardText: document.getElementById('update-card-text'),
  btnForceUpdate: document.getElementById('btn-force-update'),

  // Navigation
  navItems: document.querySelectorAll('.nav-item'),
  navPlan: document.getElementById('nav-plan'),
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
  celebrationBadgeHint: document.getElementById('celebration-badge-hint'),
  celebrationClose: document.getElementById('celebration-close'),

  // Add/Edit Habit Modal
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
  goalFormGroup: document.getElementById('goal-form-group'),
  goalPresets: document.getElementById('goal-presets'),
  habitGoalCustom: document.getElementById('habit-goal-custom'),
  goalCustomUnit: document.getElementById('goal-custom-unit'),
  iconPicker: document.getElementById('icon-picker'),
  colorPicker: document.getElementById('color-picker'),
  btnDeleteHabit: document.getElementById('btn-delete-habit'),

  // Goal Reached Modal
  goalModalBackdrop: document.getElementById('goal-modal-backdrop'),
  goalModalSummary: document.getElementById('goal-modal-summary'),
  goalExtendOptions: document.getElementById('goal-extend-options'),
  goalExtendCustom: document.getElementById('goal-extend-custom'),
  goalExtendUnit: document.getElementById('goal-extend-unit'),
  btnGoalExtend: document.getElementById('btn-goal-extend'),
  btnGoalFinish: document.getElementById('btn-goal-finish'),

  // Badge Detail Modal
  badgeModalBackdrop: document.getElementById('badge-modal-backdrop'),
  btnCloseBadgeModal: document.getElementById('btn-close-badge-modal'),
  btnBadgeDone: document.getElementById('btn-badge-done'),
  badgeDetailArt: document.getElementById('badge-detail-art'),
  badgeDetailTier: document.getElementById('badge-detail-tier'),
  badgeDetailTitle: document.getElementById('badge-detail-title'),
  badgeDetailDesc: document.getElementById('badge-detail-desc'),
  badgeDetailProgressFill: document.getElementById('badge-detail-progress-fill'),
  badgeDetailStatus: document.getElementById('badge-detail-status'),

  noticeToast: document.getElementById('notice-toast')
};

const confetti = new ConfettiEngine(el.confettiCanvas);
const RING_CIRCUMFERENCE = 2 * Math.PI * 19; // ~119.38

const TARGET_SVG = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>`;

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
  }, 2600);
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

function showCelebration(habit, streakInfo, newlyUnlockedBadges = []) {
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

  if (newlyUnlockedBadges.length > 0) {
    const names = newlyUnlockedBadges.map((b) => b.title).join(', ');
    el.celebrationBadgeHint.textContent =
      newlyUnlockedBadges.length === 1
        ? `Neues Badge freigeschaltet: ${names}`
        : `Neue Badges freigeschaltet: ${names}`;
    el.celebrationBadgeHint.classList.remove('is-hidden');
  } else {
    el.celebrationBadgeHint.classList.add('is-hidden');
  }

  el.celebrationToast.setAttribute('aria-hidden', 'false');
  el.celebrationToast.classList.add('is-visible');
  animateNumber(el.celebrationNumber, streakInfo.celebrationNumber);

  state.celebrationTimer = setTimeout(() => {
    hideCelebration();
  }, newlyUnlockedBadges.length > 0 ? 4600 : 3800);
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
  if (dateStr > state.today) {
    return due.length > 0 ? 'scheduled' : 'none';
  }
  const doneDue = due.filter((h) => (h.completedDates || []).includes(dateStr));
  const anyDone = habits.some((h) => (h.completedDates || []).includes(dateStr));

  if (due.length > 0 && doneDue.length >= due.length) return 'complete';
  if (doneDue.length > 0 || anyDone) return 'partial';
  return 'none';
}

function getMondayForWeekIndex(weekIdx) {
  const todayMonday = getWeekStart(state.today);
  const weekOffset = weekIdx - TODAY_WEEK_INDEX;
  return addDays(todayMonday, weekOffset * 7);
}

function getWeekIndexForDate(dateStr) {
  const todayMonday = getWeekStart(state.today);
  const dateMonday = getWeekStart(dateStr);
  const diffDays = Math.round(
    (new Date(`${dateMonday}T12:00:00`) - new Date(`${todayMonday}T12:00:00`)) / 86400000
  );
  const weekOffset = Math.round(diffDays / 7);
  return Math.max(0, Math.min(TOTAL_WEEKS - 1, TODAY_WEEK_INDEX + weekOffset));
}

function syncBadgesState() {
  const evaluated = evaluateBadges(state.data, state.today);
  const prevSet = new Set(state.data.unlockedBadges || []);
  const newlyUnlocked = [];

  for (const badge of evaluated) {
    if (badge.unlocked && !prevSet.has(badge.id)) {
      prevSet.add(badge.id);
      newlyUnlocked.push(badge);
    }
  }

  if (newlyUnlocked.length > 0) {
    state.data.unlockedBadges = [...prevSet];
    saveData(state.data);
  }
  return { evaluated, newlyUnlocked };
}

/* -------------------------------------------------------------------------- */
/* Rendering: Header & Swipeable Mon–Sun Week Carousel                        */
/* -------------------------------------------------------------------------- */

function renderHeader() {
  state.today = toDateStr();
  const isToday = state.selectedDate === state.today;
  const isFuture = state.selectedDate > state.today;
  el.headerDate.textContent = formatLongGermanDate(state.selectedDate);

  if (state.activeView === 'stats') {
    el.headerGreeting.textContent = 'Dein Fortschritt';
  } else if (state.activeView === 'plan') {
    el.headerGreeting.textContent = 'Trainingsplan';
  } else if (isFuture) {
    el.headerGreeting.textContent = 'Wochenplan';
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

function updateWeekHeaderMeta() {
  const mondayStr = getMondayForWeekIndex(state.visibleWeekIndex);
  const kw = getIsoWeekNumber(mondayStr);
  el.weekStripLabel.textContent = `KW ${kw} · ${formatWeekRange(mondayStr)}`;
  const showTodayBtn = state.selectedDate !== state.today || state.visibleWeekIndex !== TODAY_WEEK_INDEX;
  el.btnJumpToday.classList.toggle('is-hidden', !showTodayBtn);
  el.btnWeekPrev.disabled = state.visibleWeekIndex <= 0;
  el.btnWeekNext.disabled = state.visibleWeekIndex >= TOTAL_WEEKS - 1;
}

function findNearestSlideIndex() {
  const slides = el.weekCarousel.children;
  if (!slides.length) return state.visibleWeekIndex;
  const currentLeft = el.weekCarousel.scrollLeft;
  let bestIdx = state.visibleWeekIndex;
  let bestDist = Infinity;
  for (let i = 0; i < slides.length; i++) {
    const dist = Math.abs(slides[i].offsetLeft - currentLeft);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function scrollCarouselToIndex(weekIdx, smooth = false) {
  if (el.weekCarousel.clientWidth === 0) return;
  const targetSlide = el.weekCarousel.children[weekIdx];
  if (!targetSlide) return;

  const targetLeft = targetSlide.offsetLeft;
  clearTimeout(state.programmaticScrollTimer);
  clearTimeout(state.carouselScrollTimer);
  state.isProgrammaticScroll = true;

  if (!smooth) {
    // Temporarily disable scroll-snap so iOS Safari never fights programmatic scrollLeft
    el.weekCarousel.classList.add('is-no-snap');
    el.weekCarousel.scrollLeft = targetLeft;
    requestAnimationFrame(() => {
      el.weekCarousel.scrollLeft = targetLeft;
      requestAnimationFrame(() => {
        el.weekCarousel.classList.remove('is-no-snap');
        state.isProgrammaticScroll = false;
      });
    });
  } else {
    el.weekCarousel.scrollTo({
      left: targetLeft,
      behavior: 'smooth'
    });
    state.programmaticScrollTimer = setTimeout(() => {
      state.isProgrammaticScroll = false;
    }, 450);
  }
}

function buildDayPillClasses(dateStr) {
  const status = getDayStatus(dateStr);
  const isSelected = dateStr === state.selectedDate;
  const isToday = dateStr === state.today;
  const isFuture = dateStr > state.today;

  return [
    'day-pill',
    isSelected ? 'is-selected' : '',
    isToday ? 'is-today' : '',
    isFuture ? 'is-future' : '',
    status === 'complete'
      ? 'has-complete'
      : status === 'partial'
        ? 'has-partial'
        : status === 'scheduled'
          ? 'has-scheduled'
          : ''
  ]
    .filter(Boolean)
    .join(' ');
}

function renderWeekCarousel({ jumpToSelectedWeek = false, smooth = false } = {}) {
  const today = state.today;
  const needsRebuild = state.carouselAnchorToday !== today || el.weekCarousel.children.length !== TOTAL_WEEKS;

  if (needsRebuild) {
    let slidesHtml = '';
    for (let w = 0; w < TOTAL_WEEKS; w++) {
      const mondayStr = getMondayForWeekIndex(w);
      let pillsHtml = '';
      for (let d = 0; d < 7; d++) {
        const dateStr = addDays(mondayStr, d);
        const isSelected = dateStr === state.selectedDate;
        const dayNum = Number(dateStr.split('-')[2]);
        const classes = buildDayPillClasses(dateStr);

        pillsHtml += `
          <button type="button" class="${classes}" data-date="${dateStr}" role="tab" aria-selected="${isSelected}" aria-label="${formatLongGermanDate(dateStr)}">
            <span class="day-pill-name">${getShortWeekday(dateStr)}</span>
            <span class="day-pill-num">${dayNum}</span>
            <span class="day-pill-dot" aria-hidden="true"></span>
          </button>
        `;
      }
      slidesHtml += `<div class="week-slide" data-week-index="${w}">${pillsHtml}</div>`;
    }
    el.weekCarousel.innerHTML = slidesHtml;
    state.carouselAnchorToday = today;
    scrollCarouselToIndex(state.visibleWeekIndex, false);
  } else {
    // Update existing day pills in-place so scrollLeft NEVER resets on iOS Safari!
    const pills = el.weekCarousel.querySelectorAll('.day-pill');
    for (const pill of pills) {
      const dateStr = pill.dataset.date;
      pill.className = buildDayPillClasses(dateStr);
      pill.setAttribute('aria-selected', String(dateStr === state.selectedDate));
    }
    if (jumpToSelectedWeek) {
      scrollCarouselToIndex(state.visibleWeekIndex, smooth);
    }
  }

  updateWeekHeaderMeta();
}

/* -------------------------------------------------------------------------- */
/* Rendering: Today / Habit Cards                                             */
/* -------------------------------------------------------------------------- */

function renderHabitCard(habit, { isOptional = false, isFuture = false } = {}) {
  const dateStr = state.selectedDate;
  const isDone = (habit.completedDates || []).includes(dateStr);
  const colorCfg = getColorConfig(habit.color);
  const streakRefDate = isFuture ? state.today : dateStr;
  const streak = calculateStreak(habit, streakRefDate);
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

  const hasGoal = habit.streakGoal > 0;
  const goalReached = hasGoal && streak.current >= habit.streakGoal;
  const goalPct = hasGoal ? Math.min(100, Math.round((streak.current / habit.streakGoal) * 100)) : 0;

  const cardClasses = [
    'habit-card',
    isDone ? 'is-done' : '',
    isOptional ? 'is-optional' : '',
    justChecked ? 'is-just-checked' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const goalPillHtml = hasGoal
    ? `<button type="button" class="habit-goal-pill ${goalReached ? 'is-reached' : ''}" data-action="edit-goal" data-habit-id="${escapeHtml(habit.id)}" title="Streak-Ziel anpassen">
         ${TARGET_SVG} ${goalReached ? `Ziel ${formatGoalValue(habit, habit.streakGoal)} erreicht` : `Ziel: ${streak.current}/${formatGoalValue(habit, habit.streakGoal)}`}
       </button>`
    : `<button type="button" class="habit-goal-pill is-set-cta" data-action="edit-goal" data-habit-id="${escapeHtml(habit.id)}" title="Streak-Ziel festlegen">
         ${TARGET_SVG} Ziel setzen
       </button>`;

  const chipsHtml = `
    <div class="habit-chips-row">
      ${
        streak.current > 0
          ? `<span class="habit-streak-pill ${isDone ? 'is-done-streak' : ''}">${FLAME_SVG} ${escapeHtml(streak.label)}</span>`
          : ''
      }
      ${goalPillHtml}
    </div>
    ${
      hasGoal
        ? `<div class="habit-goal-bar" aria-hidden="true"><div class="habit-goal-bar-fill ${goalReached ? 'is-reached' : ''}" style="width: ${goalPct}%"></div></div>`
        : ''
    }
  `;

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
        ${chipsHtml}
      </div>
      <button
        type="button"
        class="habit-check-btn ${isDone ? 'is-checked' : ''} ${isFuture ? 'is-future-preview' : ''}"
        data-action="toggle"
        data-habit-id="${escapeHtml(habit.id)}"
        aria-pressed="${isDone}"
        aria-label="${escapeHtml(habit.name)} ${isFuture ? 'geplant' : isDone ? 'als offen markieren' : 'abhaken'}"
      >
        ${
          isFuture
            ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 1.5"/></svg>`
            : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="check-path" d="M5 12.5l4.5 4.5L19 7.5" /></svg>`
        }
      </button>
    </article>
  `;
}

function renderTodayView() {
  const habits = state.data.habits;
  const dateStr = state.selectedDate;
  const isToday = dateStr === state.today;
  const isFuture = dateStr > state.today;

  if (habits.length === 0) {
    el.emptyState.classList.remove('is-hidden');
    el.allDoneBanner.classList.add('is-hidden');
    el.futureDayBanner.classList.add('is-hidden');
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

  const sortDoneLast = (a, b) => {
    const aDone = (a.completedDates || []).includes(dateStr) ? 1 : 0;
    const bDone = (b.completedDates || []).includes(dateStr) ? 1 : 0;
    return aDone - bDone;
  };
  dueHabits.sort(sortDoneLast);

  el.dueHeading.textContent = isToday
    ? 'Heute dran'
    : isFuture
      ? 'Geplant für diesen Tag'
      : 'An diesem Tag dran';
  el.dueCountBadge.textContent = String(dueHabits.length);

  el.futureDayBanner.classList.toggle('is-hidden', !isFuture);
  if (isFuture) {
    el.futureDayText.textContent = `Vorschau für ${formatLongGermanDate(dateStr)} – Abhaken ist am jeweiligen Tag möglich.`;
  }

  if (dueHabits.length > 0) {
    el.dueHabitsList.innerHTML = dueHabits
      .map((h) => renderHabitCard(h, { isFuture }))
      .join('');
  } else {
    el.dueHabitsList.innerHTML = `
      <div class="card-panel" style="margin-bottom:0; text-align:center;">
        <p class="panel-text">${isFuture ? 'Für diesen Tag ist entspannte Pause eingeplant.' : 'Heute ist ein entspannter Pausentag – keine festen Trainings geplant.'}</p>
      </div>
    `;
  }

  const allDueCompleted =
    !isFuture &&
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
    el.otherSectionHint.textContent = isFuture
      ? 'An diesem Tag nicht geplant – frei nach Lust & Laune.'
      : 'Heute eigentlich Pause – du kannst sie aber jederzeit als Bonus abhaken.';
    el.otherHabitsList.innerHTML = otherHabits
      .map((h) => renderHabitCard(h, { isOptional: true, isFuture }))
      .join('');
  } else {
    el.otherHabitsSection.classList.add('is-hidden');
  }

  state.justCheckedId = null;
}

/* -------------------------------------------------------------------------- */
/* Rendering: Stats, Virtual Badges & Clickable Calendar                      */
/* -------------------------------------------------------------------------- */

function renderBadgesSection(evaluatedBadges) {
  const unlockedCount = evaluatedBadges.filter((b) => b.unlocked).length;
  el.statBadgesCount.textContent = `${unlockedCount}/${evaluatedBadges.length}`;
  el.badgesProgressPill.textContent = `${unlockedCount} / ${evaluatedBadges.length}`;

  el.badgeFilterBtns.forEach((btn) => {
    const active = btn.dataset.badgeFilter === state.badgeFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const filtered = evaluatedBadges.filter((b) => {
    if (state.badgeFilter === 'unlocked') return b.unlocked;
    if (state.badgeFilter === 'locked') return !b.unlocked;
    return true;
  });

  if (filtered.length === 0) {
    el.badgesGrid.innerHTML = `<p class="badges-empty-msg">${
      state.badgeFilter === 'unlocked'
        ? 'Noch kein Badge freigeschaltet – hake dein erstes Training ab!'
        : 'Unglaublich – du hast schon alle Badges freigeschaltet!'
    }</p>`;
    return;
  }

  el.badgesGrid.innerHTML = filtered
    .map((badge) => {
      const progressText = badge.unlocked
        ? badge.tierMeta.label
        : `${badge.current}/${badge.target}`;
      return `
        <button
          type="button"
          class="badge-card ${badge.unlocked ? 'is-unlocked' : 'is-locked'}"
          data-action="open-badge"
          data-badge-id="${escapeHtml(badge.id)}"
          aria-label="${escapeHtml(badge.title)} – ${badge.unlocked ? 'Freigeschaltet' : `${badge.current} von ${badge.target}`}"
        >
          ${renderBadgeMedallionSvg(badge, badge.unlocked, 58)}
          <span class="badge-card-title">${escapeHtml(badge.title)}</span>
          <span class="badge-card-sub">${escapeHtml(progressText)}</span>
          ${
            !badge.unlocked
              ? `<div class="badge-mini-bar" aria-hidden="true"><div class="badge-mini-bar-fill" style="width:${badge.percent}%"></div></div>`
              : ''
          }
        </button>
      `;
    })
    .join('');
}

function renderStatsView() {
  const habits = state.data.habits;
  const today = state.today;

  let bestActive = 0;
  let totalCheckins = 0;

  const habitStats = habits.map((h) => {
    const streak = calculateStreak(h, today);
    const dates = h.completedDates || [];
    totalCheckins += dates.length;
    if (streak.current > bestActive) bestActive = streak.current;
    return { habit: h, streak };
  });

  el.statBestStreak.textContent = String(bestActive);
  el.statBestStreakUnit.textContent = bestActive === 1 ? 'Einheit in Folge' : 'In Folge';
  el.statTotalCheckins.textContent = String(totalCheckins);

  // Badges Showcase
  const { evaluated } = syncBadgesState();
  renderBadgesSection(evaluated);

  // Monthly Calendar Heatmap (clickable day buttons!)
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
      'is-clickable',
      levelClass,
      isFuture ? 'is-future' : '',
      dateStr === today ? 'is-today' : ''
    ]
      .filter(Boolean)
      .join(' ');
    cellsHtml += `<button type="button" class="${classes}" data-cal-date="${dateStr}" title="${formatLongGermanDate(dateStr)} öffnen">${d}</button>`;
  }
  el.calGrid.innerHTML = cellsHtml;

  // Per-Habit Streak & Goal Breakdown (clickable to edit/set goal!)
  if (habitStats.length === 0) {
    el.statsHabitsList.innerHTML = `<div class="card-panel"><p class="panel-text">Lege zuerst ein Training an, um deine Streaks hier zu sehen.</p></div>`;
    return;
  }

  el.statsHabitsList.innerHTML = habitStats
    .map(({ habit, streak }) => {
      const colorCfg = getColorConfig(habit.color);
      const goalText = habit.streakGoal > 0
        ? ` · Ziel: ${streak.current}/${formatGoalValue(habit, habit.streakGoal)}`
        : ' · Ziel setzen';
      return `
        <button type="button" class="stats-habit-row is-clickable" data-action="edit-goal" data-habit-id="${escapeHtml(habit.id)}" style="--habit-color: ${colorCfg.color}; --habit-bg: ${colorCfg.bg};">
          <div class="habit-icon-badge" aria-hidden="true">${getIconSvg(habit.icon)}</div>
          <div class="stats-habit-info">
            <h3 class="stats-habit-name">${escapeHtml(habit.name)}</h3>
            <p class="stats-habit-sub">${escapeHtml(formatSchedule(habit))}${escapeHtml(goalText)}</p>
          </div>
          <div class="stats-habit-nums">
            <span class="stats-streak-big">${escapeHtml(streak.label)}</span>
            <span class="stats-best-small">Rekord: ${streak.best}</span>
          </div>
        </button>
      `;
    })
    .join('');
}

function renderUpdateUI() {
  const ready = state.updateAvailable;
  if (el.appUpdateCard) {
    el.appUpdateCard.classList.toggle('is-update-ready', ready);
  }
  if (el.updateStatusPill) {
    el.updateStatusPill.classList.toggle('is-hidden', !ready);
  }
  if (el.updateCardText) {
    el.updateCardText.textContent = ready
      ? 'Eine neue Version von HabitFlow wurde im Hintergrund gefunden. Tippe unten zum Aktualisieren – deine Trainings, Streaks und Badges bleiben erhalten.'
      : 'Lädt die neueste Version der App neu und leert den Zwischenspeicher. Deine Trainings, Streaks und Badges bleiben vollständig erhalten.';
  }
  if (el.btnForceUpdate && !el.btnForceUpdate.disabled) {
    el.btnForceUpdate.classList.toggle('btn-primary', ready);
    el.btnForceUpdate.classList.toggle('btn-secondary', !ready);
    el.btnForceUpdate.textContent = ready
      ? 'Update verfügbar – aktualisieren'
      : 'App aktualisieren';
  }
  if (el.navPlan) {
    el.navPlan.classList.toggle('has-update-dot', ready);
  }
}

function markUpdateAvailable() {
  if (state.updateAvailable) return;
  state.updateAvailable = true;
  renderUpdateUI();
}

function renderPlanView() {
  const habits = state.data.habits;

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  el.iosInstallCard.classList.toggle('is-hidden', isStandalone);
  renderUpdateUI();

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
      const goalInfo = habit.streakGoal > 0 ? `Ziel: ${formatGoalValue(habit, habit.streakGoal)}` : '';
      const sub = [formatSchedule(habit), goalInfo, habit.note].filter(Boolean).join(' · ');
      return `
        <div class="plan-habit-row" style="--habit-color: ${colorCfg.color}; --habit-bg: ${colorCfg.bg};">
          <div class="habit-icon-badge" aria-hidden="true">${getIconSvg(habit.icon)}</div>
          <div class="plan-habit-info" data-action="edit" data-habit-id="${escapeHtml(habit.id)}" role="button" tabindex="0">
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

function renderAll(carouselOptions = {}) {
  renderHeader();
  renderWeekCarousel(carouselOptions);
  renderTodayView();
  if (state.activeView === 'stats') renderStatsView();
  if (state.activeView === 'plan') renderPlanView();
}

/* -------------------------------------------------------------------------- */
/* Interactions: Check-in, Goal Celebration, Badges                           */
/* -------------------------------------------------------------------------- */

function toggleHabitCompletion(habitId, triggerButton) {
  const habit = state.data.habits.find((h) => h.id === habitId);
  if (!habit) return;

  const dateStr = state.selectedDate;
  if (dateStr > state.today) {
    showNotice('Zukünftige Tage kannst du erst am jeweiligen Tag abhaken.');
    return;
  }

  const dates = new Set(habit.completedDates || []);
  const wasDone = dates.has(dateStr);

  if (wasDone) {
    dates.delete(dateStr);
    habit.completedDates = [...dates].sort();
    saveData(state.data);
    renderAll();
    return;
  }

  // Mark as completed
  dates.add(dateStr);
  habit.completedDates = [...dates].sort();
  state.justCheckedId = habit.id;

  const streakInfo = calculateStreak(habit, dateStr);
  const reachedGoalNow =
    habit.streakGoal > 0 &&
    streakInfo.current >= habit.streakGoal &&
    !(habit.celebratedGoals || []).includes(habit.streakGoal);

  if (reachedGoalNow) {
    habit.celebratedGoals = [...new Set([...(habit.celebratedGoals || []), habit.streakGoal])];
  }

  saveData(state.data);
  const { newlyUnlocked } = syncBadgesState();
  renderAll();

  if (reachedGoalNow) {
    hideCelebration();
    confetti.launchGrandCelebration();
    openGoalReachedModal(habit, streakInfo);
    return;
  }

  // Launch confetti from tapped button + full-screen confetti rain
  let originX = window.innerWidth / 2;
  let originY = window.innerHeight * 0.45;
  if (triggerButton) {
    const rect = triggerButton.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }
  confetti.launch(originX, originY);
  showCelebration(habit, streakInfo, newlyUnlocked);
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
  if (viewName === 'today') {
    requestAnimationFrame(() => scrollCarouselToIndex(state.visibleWeekIndex, false));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function jumpToDate(dateStr, smoothCarousel = true) {
  state.selectedDate = dateStr;
  state.visibleWeekIndex = getWeekIndexForDate(dateStr);
  if (state.activeView !== 'today') {
    switchView('today');
    requestAnimationFrame(() => scrollCarouselToIndex(state.visibleWeekIndex, false));
  } else {
    renderAll({ jumpToSelectedWeek: true, smooth: smoothCarousel });
  }
}

/* -------------------------------------------------------------------------- */
/* Modal: Streak Goal Reached & Extension                                     */
/* -------------------------------------------------------------------------- */

function openGoalReachedModal(habit, streakInfo) {
  clearTimeout(state.noticeTimer);
  el.noticeToast.classList.remove('is-visible');

  state.goalModalHabitId = habit.id;
  const currentGoal = habit.streakGoal;
  const suggestions = getGoalExtensionSuggestions(habit, currentGoal);
  state.goalModalSelectedTarget = suggestions[0];

  const unitLabel = getGoalUnitLabel(habit, 2);
  el.goalModalSummary.textContent = `${formatGoalValue(habit, streakInfo.current)} in Folge bei „${habit.name}“!`;
  el.goalExtendUnit.textContent = unitLabel === '×' ? '× in Folge' : unitLabel;
  el.goalExtendCustom.value = '';
  el.goalExtendCustom.min = String(currentGoal + 1);

  el.goalExtendOptions.innerHTML = suggestions
    .map((val, idx) => {
      const delta = val - currentGoal;
      return `
        <button type="button" class="goal-extend-chip ${idx === 0 ? 'is-selected' : ''}" data-extend-val="${val}">
          <strong>${escapeHtml(formatGoalValue(habit, val))}</strong>
          <span>+${delta} mehr</span>
        </button>
      `;
    })
    .join('');

  el.goalModalBackdrop.classList.add('is-open');
  el.goalModalBackdrop.setAttribute('aria-hidden', 'false');
}

function closeGoalReachedModal() {
  el.goalModalBackdrop.classList.remove('is-open');
  el.goalModalBackdrop.setAttribute('aria-hidden', 'true');
  state.goalModalHabitId = null;
}

function handleExtendGoal() {
  const habit = state.data.habits.find((h) => h.id === state.goalModalHabitId);
  if (!habit) {
    closeGoalReachedModal();
    return;
  }

  const customRaw = Number(el.goalExtendCustom.value);
  const target = Number.isFinite(customRaw) && customRaw > habit.streakGoal
    ? Math.min(999, Math.round(customRaw))
    : state.goalModalSelectedTarget;

  if (!target || target <= habit.streakGoal) {
    showNotice(`Bitte wähle ein Ziel größer als ${habit.streakGoal}.`);
    el.goalExtendCustom.focus();
    return;
  }

  habit.streakGoal = target;
  saveData(state.data);
  closeGoalReachedModal();
  renderAll();
  confetti.launch(window.innerWidth / 2, window.innerHeight * 0.4);
  showNotice(`Neues Ziel: ${formatGoalValue(habit, target)} – weiter so!`);
}

/* -------------------------------------------------------------------------- */
/* Modal: Badge Detail                                                        */
/* -------------------------------------------------------------------------- */

function openBadgeDetailModal(badgeId) {
  const { evaluated } = syncBadgesState();
  const badge = evaluated.find((b) => b.id === badgeId);
  if (!badge) return;

  el.badgeDetailArt.innerHTML = renderBadgeMedallionSvg(badge, badge.unlocked, 108);
  el.badgeDetailTier.textContent = badge.tierMeta.label;
  el.badgeDetailTier.style.background = badge.unlocked ? badge.tierMeta.bg : 'var(--bg-subtle)';
  el.badgeDetailTier.style.color = badge.unlocked ? badge.tierMeta.accent : 'var(--ink-muted)';

  el.badgeDetailTitle.textContent = badge.title;
  el.badgeDetailDesc.textContent = badge.description;

  el.badgeDetailProgressFill.style.width = `${badge.percent}%`;
  el.badgeDetailProgressFill.classList.toggle('is-unlocked', badge.unlocked);

  if (badge.unlocked) {
    el.badgeDetailStatus.textContent = `Freigeschaltet! (${badge.target}/${badge.target})`;
  } else {
    const remaining = Math.max(0, badge.target - badge.current);
    el.badgeDetailStatus.textContent = `Fortschritt: ${badge.current} / ${badge.target} · Noch ${remaining} bis zum Badge`;
  }

  el.badgeModalBackdrop.classList.add('is-open');
  el.badgeModalBackdrop.setAttribute('aria-hidden', 'false');

  if (badge.unlocked) {
    confetti.launch(window.innerWidth / 2, window.innerHeight * 0.35);
  }
}

function closeBadgeDetailModal() {
  el.badgeModalBackdrop.classList.remove('is-open');
  el.badgeModalBackdrop.setAttribute('aria-hidden', 'true');
}

/* -------------------------------------------------------------------------- */
/* Modal: Add / Edit Habit (incl. Streak-Ziel)                                */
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

function renderGoalPresetsUI() {
  const tempHabit = {
    scheduleType: state.formScheduleType,
    weekdays: state.formWeekdays
  };
  const presets = getGoalPresets(state.formScheduleType, state.formWeekdays);
  const unit = getGoalUnitLabel(tempHabit, 2);
  el.goalCustomUnit.textContent = unit === '×' ? '× in Folge' : unit;

  const chips = [
    { value: 0, label: 'Keins' },
    ...presets.map((n) => ({ value: n, label: formatGoalValue(tempHabit, n) }))
  ];

  el.goalPresets.innerHTML = chips
    .map(
      (chip) => `
        <button type="button" class="goal-preset-btn ${state.formStreakGoal === chip.value ? 'is-selected' : ''}" data-goal-preset="${chip.value}">
          ${escapeHtml(chip.label)}
        </button>
      `
    )
    .join('');

  el.habitGoalCustom.value = state.formStreakGoal > 0 ? String(state.formStreakGoal) : '';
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

  renderGoalPresetsUI();
}

function openHabitModal(habitId = null, { focusGoal = false } = {}) {
  el.habitNameError.classList.add('is-hidden');
  el.weekdaysError.classList.add('is-hidden');

  const existing = habitId ? state.data.habits.find((h) => h.id === habitId) : null;

  if (existing) {
    el.modalTitle.textContent = focusGoal ? 'Streak-Ziel anpassen' : 'Training bearbeiten';
    el.habitIdInput.value = existing.id;
    el.habitNameInput.value = existing.name;
    el.habitNoteInput.value = existing.note || '';
    state.formScheduleType = existing.scheduleType || 'daily';
    state.formWeekdays = [...(existing.weekdays || [2])];
    state.formIntervalDays = existing.intervalDays || 2;
    state.formTimesPerWeek = existing.timesPerWeek || 3;
    state.formStreakGoal = existing.streakGoal || 0;
    state.formIcon = existing.icon || 'sparkle';
    state.formColor = existing.color || 'terracotta';
    el.btnDeleteHabit.classList.remove('is-hidden');
  } else {
    el.modalTitle.textContent = 'Neues Training';
    el.habitIdInput.value = '';
    el.habitNameInput.value = '';
    el.habitNoteInput.value = '';
    state.formScheduleType = 'weekdays';
    state.formWeekdays = [2];
    state.formIntervalDays = 2;
    state.formTimesPerWeek = 3;
    state.formStreakGoal = 4;
    state.formIcon = 'hoop';
    state.formColor = 'terracotta';
    el.btnDeleteHabit.classList.add('is-hidden');
  }

  syncModalFormUI();
  el.modalBackdrop.classList.add('is-open');
  el.modalBackdrop.setAttribute('aria-hidden', 'false');

  setTimeout(() => {
    if (focusGoal) {
      el.goalFormGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.habitGoalCustom.focus();
    } else {
      el.habitNameInput.focus();
    }
  }, 220);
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

  const rawGoal = Number(el.habitGoalCustom.value);
  const streakGoal = Number.isFinite(rawGoal) && rawGoal > 0
    ? Math.min(999, Math.round(rawGoal))
    : 0;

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
      target.streakGoal = streakGoal;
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
      streakGoal,
      celebratedGoals: [],
      startDate: state.selectedDate || today,
      createdAt: today,
      completedDates: []
    });
    showNotice('Neues Training angelegt');
  }

  saveData(state.data);
  const { newlyUnlocked } = syncBadgesState();
  closeHabitModal();
  renderAll();
  if (newlyUnlocked.length > 0) {
    showNotice(`Neues Badge freigeschaltet: ${newlyUnlocked[0].title}!`);
  }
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
      syncBadgesState();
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

async function handleForceUpdate() {
  if (navigator.onLine === false) {
    showNotice('Offline – bitte zuerst Internetverbindung herstellen.');
    return;
  }

  const btn = el.btnForceUpdate;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Aktualisiere…';
  }

  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    }
  } catch (err) {
    console.warn('Cache/SW reset warning:', err);
  }

  const url = new URL(window.location.href);
  url.searchParams.set('_u', String(Date.now()));
  window.location.replace(url.toString());
}

/* -------------------------------------------------------------------------- */
/* Event Wiring & PWA Service Worker                                          */
/* -------------------------------------------------------------------------- */

function bindEvents() {
  // Navigation
  el.navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Clickable header progress ring -> Fortschritt tab
  el.progressWrap.addEventListener('click', () => switchView('stats'));

  // Add buttons
  el.btnAddTop.addEventListener('click', () => openHabitModal());
  el.btnEmptyAdd.addEventListener('click', () => openHabitModal());
  el.btnPlanAdd.addEventListener('click', () => openHabitModal());

  // Swipeable Mon–Sun Week Carousel
  const handleCarouselScrollEnd = () => {
    if (state.isProgrammaticScroll || el.weekCarousel.clientWidth === 0) return;
    const snappedIdx = findNearestSlideIndex();
    if (snappedIdx !== state.visibleWeekIndex) {
      state.visibleWeekIndex = snappedIdx;
      updateWeekHeaderMeta();
    }
  };

  el.weekCarousel.addEventListener('scroll', () => {
    if (state.isProgrammaticScroll || el.weekCarousel.clientWidth === 0) return;
    clearTimeout(state.carouselScrollTimer);
    state.carouselScrollTimer = setTimeout(handleCarouselScrollEnd, 140);
  }, { passive: true });

  if ('onscrollend' in window) {
    el.weekCarousel.addEventListener('scrollend', () => {
      clearTimeout(state.carouselScrollTimer);
      handleCarouselScrollEnd();
    }, { passive: true });
  }

  el.btnWeekPrev.addEventListener('click', () => {
    if (state.visibleWeekIndex <= 0) return;
    state.visibleWeekIndex -= 1;
    scrollCarouselToIndex(state.visibleWeekIndex, true);
    updateWeekHeaderMeta();
  });

  el.btnWeekNext.addEventListener('click', () => {
    if (state.visibleWeekIndex >= TOTAL_WEEKS - 1) return;
    state.visibleWeekIndex += 1;
    scrollCarouselToIndex(state.visibleWeekIndex, true);
    updateWeekHeaderMeta();
  });

  el.weekCarousel.addEventListener('click', (e) => {
    const pill = e.target.closest('.day-pill');
    if (!pill) return;
    state.selectedDate = pill.dataset.date;
    state.visibleWeekIndex = getWeekIndexForDate(state.selectedDate);
    renderAll();
  });

  el.btnJumpToday.addEventListener('click', () => {
    jumpToDate(toDateStr(), true);
  });

  // Badge Filter Pills
  el.badgeFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.badgeFilter = btn.dataset.badgeFilter;
      renderStatsView();
    });
  });

  // Clickable Stat Summary Tiles -> smooth scroll to section
  document.querySelectorAll('.stat-tile[data-scroll-target]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const target = document.getElementById(tile.dataset.scrollTarget);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Clickable Monthly Calendar Days -> jump straight to that day on Heute tab
  el.calGrid.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-cal-date]');
    if (!cell) return;
    jumpToDate(cell.dataset.calDate, false);
  });

  // Global Delegated Actions (Habits, Goals, Badges)
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-action="toggle"]');
    if (toggleBtn) {
      e.stopPropagation();
      toggleHabitCompletion(toggleBtn.dataset.habitId, toggleBtn);
      return;
    }

    const editGoalEl = e.target.closest('[data-action="edit-goal"]');
    if (editGoalEl) {
      e.stopPropagation();
      openHabitModal(editGoalEl.dataset.habitId, { focusGoal: true });
      return;
    }

    const editEl = e.target.closest('[data-action="edit"]');
    if (editEl) {
      openHabitModal(editEl.dataset.habitId);
      return;
    }

    const badgeBtn = e.target.closest('[data-action="open-badge"]');
    if (badgeBtn) {
      openBadgeDetailModal(badgeBtn.dataset.badgeId);
    }
  });

  // Celebration Toast dismiss (or jump to Fortschritt if badge hint clicked)
  el.celebrationClose.addEventListener('click', (e) => {
    e.stopPropagation();
    hideCelebration();
  });
  el.celebrationBadgeHint.addEventListener('click', (e) => {
    e.stopPropagation();
    hideCelebration();
    switchView('stats');
  });
  el.celebrationToast.addEventListener('click', () => hideCelebration());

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

  // Add/Edit Habit Modal controls
  el.btnCloseModal.addEventListener('click', closeHabitModal);
  el.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.modalBackdrop) closeHabitModal();
  });

  // Goal Reached Modal controls
  el.goalExtendOptions.addEventListener('click', (e) => {
    const chip = e.target.closest('.goal-extend-chip');
    if (!chip) return;
    state.goalModalSelectedTarget = Number(chip.dataset.extendVal);
    el.goalExtendCustom.value = '';
    el.goalExtendOptions.querySelectorAll('.goal-extend-chip').forEach((c) => {
      c.classList.toggle('is-selected', c === chip);
    });
  });

  el.goalExtendCustom.addEventListener('input', () => {
    if (el.goalExtendCustom.value.trim()) {
      el.goalExtendOptions.querySelectorAll('.goal-extend-chip').forEach((c) => {
        c.classList.remove('is-selected');
      });
    }
  });

  el.btnGoalExtend.addEventListener('click', handleExtendGoal);
  el.btnGoalFinish.addEventListener('click', closeGoalReachedModal);
  el.goalModalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.goalModalBackdrop) closeGoalReachedModal();
  });

  // Badge Detail Modal controls
  el.btnCloseBadgeModal.addEventListener('click', closeBadgeDetailModal);
  el.btnBadgeDone.addEventListener('click', closeBadgeDetailModal);
  el.badgeModalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.badgeModalBackdrop) closeBadgeDetailModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (el.modalBackdrop.classList.contains('is-open')) closeHabitModal();
    if (el.goalModalBackdrop.classList.contains('is-open')) closeGoalReachedModal();
    if (el.badgeModalBackdrop.classList.contains('is-open')) closeBadgeDetailModal();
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

  // Goal Presets & Custom Goal Input
  el.goalPresets.addEventListener('click', (e) => {
    const btn = e.target.closest('.goal-preset-btn');
    if (!btn) return;
    state.formStreakGoal = Number(btn.dataset.goalPreset) || 0;
    renderGoalPresetsUI();
  });

  el.habitGoalCustom.addEventListener('input', () => {
    const val = Number(el.habitGoalCustom.value);
    state.formStreakGoal = Number.isFinite(val) && val > 0 ? Math.min(999, Math.round(val)) : 0;
    el.goalPresets.querySelectorAll('.goal-preset-btn').forEach((btn) => {
      btn.classList.toggle('is-selected', Number(btn.dataset.goalPreset) === state.formStreakGoal);
    });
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

  // Backup export, import & manual app update
  el.btnExportData.addEventListener('click', handleExportBackup);
  el.inputImportData.addEventListener('change', handleImportBackup);
  el.btnForceUpdate.addEventListener('click', handleForceUpdate);

  // Re-align snapped carousel on resize, initial load, and iOS pageshow resume
  const realignCarousel = () => {
    if (state.activeView === 'today') {
      scrollCarouselToIndex(state.visibleWeekIndex, false);
    }
  };
  window.addEventListener('resize', realignCarousel);
  window.addEventListener('load', realignCarousel);
  window.addEventListener('pageshow', realignCarousel);

  // Refresh automatically on day rollover and check silently for PWA updates when returning from background
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const nowStr = toDateStr();
      if (nowStr !== state.today) {
        state.today = nowStr;
        state.selectedDate = nowStr;
        state.visibleWeekIndex = TODAY_WEEK_INDEX;
        renderAll({ jumpToSelectedWeek: true });
      } else {
        realignCarousel();
      }
      if (navigator.onLine !== false && state.swRegistration) {
        state.swRegistration.update().catch(() => {});
      }
    }
  });
}

function cleanUpdateQueryParam() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('_u')) {
    url.searchParams.delete('_u');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    showNotice('App wurde aktualisiert');
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  // Snapshot the controller that was already active when this page loaded.
  // On a fresh load (or right after "App aktualisieren"), this is null.
  let activeController = navigator.serviceWorker.controller;
  let initialInstallWorker = null;

  // Because sw.js calls skipWaiting() + clients.claim(), a newly deployed version
  // activates immediately and fires controllerchange while this page still runs old assets.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const nextController = navigator.serviceWorker.controller;
    if (!activeController) {
      // First-time claim right after fresh install or force-update reload: NOT an update!
      activeController = nextController;
      return;
    }
    if (nextController && nextController !== activeController && nextController !== initialInstallWorker) {
      activeController = nextController;
      markUpdateAvailable();
    }
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        state.swRegistration = reg;

        if (reg.waiting && activeController) {
          markUpdateAvailable();
        }

        // Record the initial installing worker so its install -> activate -> clients.claim()
        // lifecycle is never mistaken for a newer background update.
        if (!activeController && reg.installing) {
          initialInstallWorker = reg.installing;
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;

          if (!activeController && !initialInstallWorker) {
            initialInstallWorker = newWorker;
            return;
          }

          if (newWorker === initialInstallWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && activeController) {
              markUpdateAvailable();
            }
          });
        });

        // Trigger a quiet background check once on startup when online
        if (navigator.onLine !== false) {
          reg.update().catch(() => {});
        }
      })
      .catch((err) => {
        console.warn('Service Worker registration skipped:', err);
      });
  });
}

cleanUpdateQueryParam();
buildPickers();
bindEvents();
syncBadgesState();
renderAll({ jumpToSelectedWeek: true });
renderUpdateUI();
registerServiceWorker();
