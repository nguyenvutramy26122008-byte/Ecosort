import { db } from './firebaseConfig';
import {
  addDoc,
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';

export const POINTS = {
  SCAN_SUCCESS: 5,
  SCAN_DAILY_CAP: 50,
  VIOLATION_REPORT: 50,
  VIOLATION_APPROVED_BONUS: 10,
  STREAK_3: 30,
  STREAK_7: 70,
  STREAK_14: 140,
  STREAK_30: 300,
  STREAK_100: 100,
  STREAK_200: 200,
  STREAK_300: 300,
  STREAK_365: 500,
} as const;

export const STREAK_MILESTONES = [
  { days: 3, badge: 'Mam xanh', points: POINTS.STREAK_3 },
  { days: 7, badge: 'Nguoi quen viec', points: POINTS.STREAK_7 },
  { days: 14, badge: 'Chien si xanh', points: POINTS.STREAK_14 },
  { days: 30, badge: 'Nguoi bao ve moi truong', points: POINTS.STREAK_30 },
  { days: 100, badge: 'Anh hung xanh', points: POINTS.STREAK_100 },
  { days: 200, badge: 'Huyen thoai xanh', points: POINTS.STREAK_200 },
  { days: 300, badge: 'Vua tai che', points: POINTS.STREAK_300 },
  { days: 365, badge: 'Chien binh Trai Dat', points: POINTS.STREAK_365 },
] as const;

export type LeaderboardPeriod = 'week' | 'month' | 'all';
export type PointsHistoryStatus = 'confirmed' | 'pending';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  totalPoints: number;
  totalScans: number;
  currentStreak: number;
  weeklyPoints: number;
  monthlyPoints: number;
}

export interface ScanRewardResult {
  scanPointsAwarded: number;
  milestoneBonus: number;
  currentStreak: number;
  longestStreak: number;
  shieldUsed: boolean;
  remainingShields: number;
  reachedDailyCap: boolean;
  awardedMilestoneBadge: string | null;
}

function getLocalPoints(): number {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem('ecosort_local_points') || '0', 10);
}

function saveLocalPoints(value: number) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('ecosort_local_points', String(Math.max(value, 0)));
}

export function getVietnamDateKey(date = new Date()): string {
  return date.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}

export function getVietnamMonthKey(date = new Date()): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date);
  const year = fmt.find((part) => part.type === 'year')?.value ?? '1970';
  const month = fmt.find((part) => part.type === 'month')?.value ?? '01';
  return `${year}-${month}`;
}

export function getVietnamWeekKey(date = new Date()): string {
  const asVN = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
  const day = asVN.getDay() || 7;
  const thursday = new Date(asVN);
  thursday.setDate(asVN.getDate() + (4 - day));
  const yearStart = new Date(thursday.getFullYear(), 0, 1);
  const week = Math.ceil((((thursday.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${thursday.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

function parseVietnamDateKey(dateKey?: string | null): Date | null {
  if (!dateKey) return null;
  const parts = dateKey.split('/');
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day);
}

function getDateDiffInDays(fromKey?: string | null, toKey?: string | null): number | null {
  const from = parseVietnamDateKey(fromKey);
  const to = parseVietnamDateKey(toKey);
  if (!from || !to) return null;
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

export async function addPoints(
  userId: string,
  amount: number,
  reason: string,
  type = 'manual',
  status: PointsHistoryStatus = 'confirmed'
): Promise<void> {
  if (!userId || amount === 0) return;

  const userRef = doc(db, 'users', userId);
  const publicRef = doc(db, 'users', userId, 'public', 'profile');
  const pointsHistoryRef = doc(collection(db, 'users', userId, 'pointsHistory'));
  const weekKey = getVietnamWeekKey();
  const monthKey = getVietnamMonthKey();

  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    const publicSnap = await transaction.get(publicRef);
    const userData = userSnap.exists() ? userSnap.data() : {};
    const publicData = publicSnap.exists() ? publicSnap.data() : {};

    const currentTotal = Number(userData.totalPoints || 0);
    const nextTotal = Math.max(currentTotal + amount, 0);

    const previousWeeklyKey = String(publicData.weeklyPointsKey || weekKey);
    const previousMonthlyKey = String(publicData.monthlyPointsKey || monthKey);
    const previousWeeklyPoints = previousWeeklyKey === weekKey ? Number(publicData.weeklyPoints || 0) : 0;
    const previousMonthlyPoints = previousMonthlyKey === monthKey ? Number(publicData.monthlyPoints || 0) : 0;
    const leaderboardDelta = amount > 0 ? amount : 0;

    transaction.set(userRef, { totalPoints: nextTotal }, { merge: true });
    transaction.set(
      publicRef,
      {
        uid: userId,
        displayName: publicData.displayName || userData.displayName || 'An danh',
        photoURL: publicData.photoURL || userData.photoURL || '',
        totalPoints: nextTotal,
        totalScans: Number(publicData.totalScans || userData.totalScans || 0),
        currentStreak: Number(publicData.currentStreak || userData.currentStreak || 0),
        weeklyPointsKey: weekKey,
        weeklyPoints: previousWeeklyPoints + leaderboardDelta,
        monthlyPointsKey: monthKey,
        monthlyPoints: previousMonthlyPoints + leaderboardDelta,
      },
      { merge: true }
    );
    transaction.set(pointsHistoryRef, {
      amount,
      reason,
      description: reason,
      type,
      status,
      createdAt: serverTimestamp(),
    });
  });

  saveLocalPoints(getLocalPoints() + amount);
}

export async function getPoints(userId: string): Promise<number> {
  if (!userId) return 0;
  try {
    const userRef = doc(db, 'users', userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data().totalPoints || 0;
    }
    return 0;
  } catch {
    return getLocalPoints();
  }
}

export async function registerScanReward(userId: string, co2SavedKg: number): Promise<ScanRewardResult> {
  const userRef = doc(db, 'users', userId);
  const publicRef = doc(db, 'users', userId, 'public', 'profile');
  const todayKey = getVietnamDateKey();
  const weekKey = getVietnamWeekKey();
  const monthKey = getVietnamMonthKey();

  const result = await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    const publicSnap = await transaction.get(publicRef);
    const userData = userSnap.exists() ? userSnap.data() : {};
    const publicData = publicSnap.exists() ? publicSnap.data() : {};

    let dailyScanPoints = Number(userData.dailyScanPoints || 0);
    const dailyScanPointsDate = String(userData.dailyScanPointsDate || '');
    if (dailyScanPointsDate !== todayKey) {
      dailyScanPoints = 0;
    }

    let currentStreak = Number(userData.currentStreak || 0);
    let longestStreak = Number(userData.longestStreak || 0);
    let streakShields = Number.isFinite(userData.streakShields) ? Number(userData.streakShields) : 3;
    let shieldsUsedThisMonth = Number(userData.shieldsUsedThisMonth || 0);
    const streakShieldMonthKey = String(userData.streakShieldMonthKey || '');
    const lastScanDate = String(userData.lastScanDate || '');
    const rewardedStreakMilestones = Array.isArray(userData.rewardedStreakMilestones)
      ? (userData.rewardedStreakMilestones as number[])
      : [];

    if (streakShieldMonthKey !== monthKey) {
      streakShields = 3;
      shieldsUsedThisMonth = 0;
    }

    const diffDays = getDateDiffInDays(lastScanDate, todayKey);
    let shieldUsed = false;
    if (!lastScanDate) {
      currentStreak = 1;
    } else if (lastScanDate === todayKey) {
      currentStreak = currentStreak || 1;
    } else if (diffDays === 1) {
      currentStreak += 1;
    } else if (diffDays === 2 && streakShields > 0) {
      streakShields -= 1;
      shieldsUsedThisMonth += 1;
      shieldUsed = true;
      currentStreak += 1;
    } else {
      currentStreak = 1;
    }

    longestStreak = Math.max(longestStreak, currentStreak);

    const reachedDailyCap = dailyScanPoints >= POINTS.SCAN_DAILY_CAP;
    const scanPointsAwarded = reachedDailyCap
      ? 0
      : Math.min(POINTS.SCAN_SUCCESS, POINTS.SCAN_DAILY_CAP - dailyScanPoints);
    dailyScanPoints += scanPointsAwarded;

    const milestone = STREAK_MILESTONES.find(
      (item) => item.days === currentStreak && !rewardedStreakMilestones.includes(item.days)
    );
    const milestoneBonus = milestone?.points ?? 0;
    const awardedMilestoneBadge = milestone?.badge ?? null;
    const positiveLeaderboardDelta = scanPointsAwarded + milestoneBonus;
    const nextTotalPoints = Number(userData.totalPoints || 0) + positiveLeaderboardDelta;

    const previousWeeklyKey = String(publicData.weeklyPointsKey || weekKey);
    const previousMonthlyKey = String(publicData.monthlyPointsKey || monthKey);
    const previousWeeklyPoints = previousWeeklyKey === weekKey ? Number(publicData.weeklyPoints || 0) : 0;
    const previousMonthlyPoints = previousMonthlyKey === monthKey ? Number(publicData.monthlyPoints || 0) : 0;

    if (milestone) {
      rewardedStreakMilestones.push(milestone.days);
    }

    transaction.set(
      userRef,
      {
        totalPoints: nextTotalPoints,
        totalScans: Number(userData.totalScans || 0) + 1,
        totalCO2Saved: Number(userData.totalCO2Saved || 0) + co2SavedKg,
        dailyScanPoints,
        dailyScanPointsDate: todayKey,
        currentStreak,
        longestStreak,
        lastScanDate: todayKey,
        streakShields,
        shieldsUsedThisMonth,
        streakShieldMonthKey: monthKey,
        lastShieldUsedDate: shieldUsed ? todayKey : userData.lastShieldUsedDate || '',
        rewardedStreakMilestones,
      },
      { merge: true }
    );

    transaction.set(
      publicRef,
      {
        uid: userId,
        displayName: publicData.displayName || userData.displayName || 'An danh',
        photoURL: publicData.photoURL || userData.photoURL || '',
        totalPoints: nextTotalPoints,
        totalScans: Number(publicData.totalScans || userData.totalScans || 0) + 1,
        currentStreak,
        weeklyPointsKey: weekKey,
        weeklyPoints: previousWeeklyPoints + positiveLeaderboardDelta,
        monthlyPointsKey: monthKey,
        monthlyPoints: previousMonthlyPoints + positiveLeaderboardDelta,
      },
      { merge: true }
    );

    if (scanPointsAwarded > 0) {
      const scanHistoryRef = doc(collection(db, 'users', userId, 'pointsHistory'));
      transaction.set(scanHistoryRef, {
        amount: scanPointsAwarded,
        reason: 'Phan loai rac thanh cong',
        description: 'Phan loai rac thanh cong',
        type: 'scan',
        status: 'confirmed',
        createdAt: serverTimestamp(),
      });
    }

    if (milestone) {
      const milestoneRef = doc(collection(db, 'users', userId, 'pointsHistory'));
      transaction.set(milestoneRef, {
        amount: milestone.points,
        reason: `Milestone streak ${milestone.days} ngay - ${milestone.badge}`,
        description: `Milestone streak ${milestone.days} ngay - ${milestone.badge}`,
        type: 'streak_milestone',
        status: 'confirmed',
        createdAt: serverTimestamp(),
      });
    }

    return {
      scanPointsAwarded,
      milestoneBonus,
      currentStreak,
      longestStreak,
      shieldUsed,
      remainingShields: streakShields,
      reachedDailyCap,
      awardedMilestoneBadge,
    };
  });

  saveLocalPoints(getLocalPoints() + result.scanPointsAwarded + result.milestoneBonus);
  return result;
}

export async function getLeaderboard(period: LeaderboardPeriod = 'all', limitCount = 10): Promise<LeaderboardEntry[]> {
  const field =
    period === 'week' ? 'weeklyPoints' : period === 'month' ? 'monthlyPoints' : 'totalPoints';

  const leaderboardQuery = query(
    collectionGroup(db, 'public'),
    orderBy(field, 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(leaderboardQuery);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const uid = docSnap.ref.parent.parent?.id || (data.uid as string) || docSnap.id;

    return {
      uid,
      displayName: (data.displayName as string) || 'Nguoi dung an danh',
      photoURL: (data.photoURL as string) || '',
      totalPoints: (data.totalPoints as number) || 0,
      totalScans: (data.totalScans as number) || 0,
      currentStreak: (data.currentStreak as number) || 0,
      weeklyPoints: (data.weeklyPoints as number) || 0,
      monthlyPoints: (data.monthlyPoints as number) || 0,
    };
  });
}

export async function getPeriodTransactionLeaderboard(
  period: Exclude<LeaderboardPeriod, 'all'>,
  limitCount = 10
): Promise<LeaderboardEntry[]> {
  const startDate = new Date();
  if (period === 'week') {
    const currentDay = startDate.getDay() || 7;
    startDate.setDate(startDate.getDate() - (currentDay - 1));
  } else {
    startDate.setDate(1);
  }
  startDate.setHours(0, 0, 0, 0);

  const pointsQuery = query(
    collectionGroup(db, 'pointsHistory'),
    where('createdAt', '>=', startDate),
    orderBy('createdAt', 'desc'),
    limit(500)
  );
  const snapshot = await getDocs(pointsQuery);
  const totals = new Map<string, number>();
  const profileMap = new Map<string, LeaderboardEntry>();

  for (const docSnap of snapshot.docs) {
    const uid = docSnap.ref.parent.parent?.id;
    if (!uid) continue;
    const amount = Number(docSnap.data().amount || 0);
    totals.set(uid, (totals.get(uid) || 0) + Math.max(amount, 0));
  }

  const publicProfiles = await getLeaderboard('all', 100);
  for (const entry of publicProfiles) {
    profileMap.set(entry.uid, entry);
  }

  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limitCount)
    .map(([uid, amount]) => {
      const profile = profileMap.get(uid);
      return {
        uid,
        displayName: profile?.displayName || 'Nguoi dung an danh',
        photoURL: profile?.photoURL || '',
        totalPoints: profile?.totalPoints || 0,
        totalScans: profile?.totalScans || 0,
        currentStreak: profile?.currentStreak || 0,
        weeklyPoints: period === 'week' ? amount : profile?.weeklyPoints || 0,
        monthlyPoints: period === 'month' ? amount : profile?.monthlyPoints || 0,
      };
    });
}

export async function appendPointsHistory(
  userId: string,
  entry: { amount: number; reason: string; type: string; status?: PointsHistoryStatus }
): Promise<void> {
  await addDoc(collection(db, 'users', userId, 'pointsHistory'), {
    amount: entry.amount,
    reason: entry.reason,
    description: entry.reason,
    type: entry.type,
    status: entry.status || 'confirmed',
    createdAt: serverTimestamp(),
  });
}
