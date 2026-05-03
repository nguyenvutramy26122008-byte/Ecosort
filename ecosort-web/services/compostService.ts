export interface CompostChecklistItem {
  id: string;
  label: string;
}

export interface CompostState {
  active: boolean;
  startDate: number | null;
  completedChecklistIds: string[];
}

const STORAGE_KEY = 'ecosort_compost_state';
const COMPOST_DURATION_DAYS = 90;

export const COMPOST_CHECKLIST: CompostChecklistItem[] = [
  { id: 'bin', label: 'Chon thung compost 50-100L' },
  { id: 'location', label: 'Dat o noi thoang khi, tranh mua truc tiep' },
  { id: 'base-layer', label: 'Lop dau tien: vo trung, la kho, giay vu' },
  { id: 'add-organic', label: 'Them rac huu co hang ngay' },
  { id: 'first-turn', label: 'Dao phan lan dau sau 1 tuan' },
  { id: 'check-heat', label: 'Kiem tra do am va nhiet do dinh ky' },
];

function getDefaultState(): CompostState {
  return {
    active: false,
    startDate: null,
    completedChecklistIds: [],
  };
}

export function getCompostState(): CompostState {
  if (typeof window === 'undefined') return getDefaultState();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as CompostState;
    return {
      active: Boolean(parsed.active),
      startDate: typeof parsed.startDate === 'number' ? parsed.startDate : null,
      completedChecklistIds: Array.isArray(parsed.completedChecklistIds) ? parsed.completedChecklistIds : [],
    };
  } catch {
    return getDefaultState();
  }
}

export function saveCompostState(state: CompostState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function startCompost(): CompostState {
  const state: CompostState = {
    active: true,
    startDate: Date.now(),
    completedChecklistIds: ['bin', 'location', 'base-layer'],
  };
  saveCompostState(state);
  return state;
}

export function toggleChecklistItem(id: string): CompostState {
  const state = getCompostState();
  const set = new Set(state.completedChecklistIds);
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
  const next = { ...state, completedChecklistIds: Array.from(set) };
  saveCompostState(next);
  return next;
}

export function resetCompost(): CompostState {
  const state = getDefaultState();
  saveCompostState(state);
  return state;
}

export function getCompostProgress(state: CompostState, now = Date.now()) {
  if (!state.active || !state.startDate) {
    return {
      daysPassed: 0,
      daysRemaining: COMPOST_DURATION_DAYS,
      progressPercent: 0,
      isComplete: false,
    };
  }

  const daysPassed = Math.max(0, Math.floor((now - state.startDate) / 86400000));
  const boundedDays = Math.min(daysPassed, COMPOST_DURATION_DAYS);
  const daysRemaining = Math.max(COMPOST_DURATION_DAYS - daysPassed, 0);

  return {
    daysPassed,
    daysRemaining,
    progressPercent: Math.round((boundedDays / COMPOST_DURATION_DAYS) * 100),
    isComplete: daysPassed >= COMPOST_DURATION_DAYS,
  };
}

export function getWeeklyCompostTasks(state: CompostState) {
  const progress = getCompostProgress(state);
  if (!state.active || !state.startDate) {
    return [];
  }

  const tasks = [
    `Dao phan vao ngay thu ${Math.max(7, Math.ceil(progress.daysPassed / 7) * 7)} cua chu ky`,
    'Them rac huu co nhu vo rau cu, vo trung, ba ca phe',
    'Kiem tra do am: nam lai thay am nhung khong chay nuoc',
  ];

  if (progress.daysPassed > 21) {
    tasks.push('Bo sung vat lieu kho nhu la kho, giay vu neu dong compost qua uot');
  }

  return tasks;
}
