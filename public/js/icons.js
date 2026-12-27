export const HABIT_COLORS = [
  { id: 'terracotta', label: 'Terracotta', color: '#DC6444', bg: '#FDECE6' },
  { id: 'sage', label: 'Salbei', color: '#2F855A', bg: '#E3F4EB' },
  { id: 'amber', label: 'Bernstein', color: '#D68A1E', bg: '#FEF2DA' },
  { id: 'rose', label: 'Koralle', color: '#CE4B6E', bg: '#FCEAF0' },
  { id: 'ocean', label: 'Ozean', color: '#2A7D9B', bg: '#E4F3F8' },
  { id: 'berry', label: 'Beere', color: '#7A549E', bg: '#F0EAF7' }
];

export const HABIT_ICONS = [
  {
    id: 'sparkle',
    label: 'Fitness',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="M18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/></svg>`
  },
  {
    id: 'hoop',
    label: 'Hula-Hoop',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="13.5" rx="9" ry="4.2"/><circle cx="12" cy="6.5" r="2.2"/><path d="M9.5 11.5c1.5-.8 3.5-.8 5 0"/><path d="M10.2 17.5l-.7 3.5M13.8 17.5l.7 3.5"/></svg>`
  },
  {
    id: 'dumbbell',
    label: 'Kraft',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 7.5v9M17.5 7.5v9M4 9.5v5M20 9.5v5M6.5 12h11"/></svg>`
  },
  {
    id: 'yoga',
    label: 'Yoga & Pilates',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2.2"/><path d="M4.5 13.5c2.2-2.2 4.7-3.3 7.5-3.3s5.3 1.1 7.5 3.3"/><path d="M12 10.2v5.3"/><path d="M7.5 18.5c1.5-1.5 3-2.5 4.5-2.5s3 1 4.5 2.5"/></svg>`
  },
  {
    id: 'run',
    label: 'Laufen',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="5" r="2"/><path d="M7 10.5l3.5-1.5 2.5 2 3-1 2 2"/><path d="M12.5 11l-2.5 4.5-4 1.5"/><path d="M11 15.5l4 1.5 1.5 4"/></svg>`
  },
  {
    id: 'bike',
    label: 'Radfahren',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="16.5" r="3.5"/><circle cx="18" cy="16.5" r="3.5"/><path d="M6 16.5l4-7h4.5l3.5 7M10 9.5l2.5 7H6"/><path d="M13.5 6.5h2.5"/></svg>`
  },
  {
    id: 'stretch',
    label: 'Dehnen',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M6 8l6 3 6-3"/><path d="M12 11v5"/><path d="M8.5 20l3.5-4 3.5 4"/></svg>`
  },
  {
    id: 'heart',
    label: 'Cardio',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8.1 3.7 5 6.9 5c1.9 0 3.5 1 4.4 2.4h1.4C13.6 6 15.2 5 17.1 5c3.2 0 5.3 3.1 4.1 6.3-1.7 4.4-9.2 9.2-9.2 9.2z"/></svg>`
  },
  {
    id: 'walk',
    label: 'Spazieren',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="5" r="2"/><path d="M9 12l2.5-2.5 2.5 2 3 1"/><path d="M12 10.5l-1 5.5-2.5 4"/><path d="M11.5 15.5l3.5 2.5 1 3"/></svg>`
  },
  {
    id: 'swim',
    label: 'Schwimmen',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="7.5" r="2"/><path d="M5 13l5-3 4 2.5"/><path d="M3 17.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"/><path d="M3 20.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"/></svg>`
  },
  {
    id: 'dance',
    label: 'Tanzen',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`
  },
  {
    id: 'sun',
    label: 'Morgenroutine',
    svg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`
  }
];

export function getColorConfig(colorId) {
  return HABIT_COLORS.find((c) => c.id === colorId) || HABIT_COLORS[0];
}

export function getIconSvg(iconId) {
  const found = HABIT_ICONS.find((i) => i.id === iconId) || HABIT_ICONS[0];
  return found.svg;
}

export const FLAME_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12.7 2.2c.3 2.5-.9 4.5-2.4 6.1C8.8 9.9 7.5 11.4 7.5 14c0 2.5 2 4.5 4.5 4.5s4.5-2 4.5-4.5c0-1.9-.8-3.5-2-4.7-.1 1.3-.7 2.2-1.7 2.6.6-1.9.7-4.5-.1-9.7z"/></svg>`;
