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
  { id: 'bin', label: 'Chọn thùng compost 50-100L' },
  { id: 'location', label: 'Đặt ở nơi thoáng khí, tránh mưa trực tiếp' },
  { id: 'base-layer', label: 'Lớp đầu tiên: vỏ trứng, lá khô, giấy vụn' },
  { id: 'add-organic', label: 'Thêm rác hữu cơ hàng ngày' },
  { id: 'first-turn', label: 'Đảo phân lần đầu sau 1 tuần' },
  { id: 'check-heat', label: 'Kiểm tra độ ẩm và nhiệt độ định kỳ' },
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
    `Đảo phân vào ngày thứ ${Math.max(7, Math.ceil(progress.daysPassed / 7) * 7)} của chu kỳ`,
    'Thêm rác hữu cơ như vỏ rau củ, vỏ trứng, bã cà phê',
    'Kiểm tra độ ẩm: nắm lại thấy ẩm nhưng không chảy nước',
  ];

  if (progress.daysPassed > 21) {
    tasks.push('Bổ sung vật liệu khô như lá khô, giấy vụn nếu đống compost quá ướt');
  }

  return tasks;
}
