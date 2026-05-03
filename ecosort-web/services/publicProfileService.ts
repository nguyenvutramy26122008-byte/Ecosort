import { db } from './firebaseConfig';
import { doc, increment, setDoc } from 'firebase/firestore';

interface PublicProfileBasics {
  displayName?: string | null;
  photoURL?: string | null;
}

interface PublicProfileTotals {
  pointsDelta?: number;
  scansDelta?: number;
  currentStreak?: number;
  weeklyPoints?: number;
  weeklyPointsKey?: string;
  monthlyPoints?: number;
  monthlyPointsKey?: string;
}

export function getPublicProfileRef(uid: string) {
  return doc(db, 'users', uid, 'public', 'profile');
}

export async function syncPublicProfileBasics(
  uid: string,
  profile: PublicProfileBasics
): Promise<void> {
  if (!uid) return;

  await setDoc(
    getPublicProfileRef(uid),
    {
      uid,
      displayName: profile.displayName || 'An danh',
      photoURL: profile.photoURL || '',
      totalPoints: 0,
      totalScans: 0,
    },
    { merge: true }
  );
}

export async function syncPublicProfileTotals(
  uid: string,
  totals: PublicProfileTotals
): Promise<void> {
  if (!uid) return;

  const update: Record<string, unknown> = { uid };

  if (totals.pointsDelta) {
    update.totalPoints = increment(totals.pointsDelta);
  }
  if (totals.scansDelta) {
    update.totalScans = increment(totals.scansDelta);
  }
  if (typeof totals.currentStreak === 'number') {
    update.currentStreak = totals.currentStreak;
  }
  if (typeof totals.weeklyPoints === 'number') {
    update.weeklyPoints = totals.weeklyPoints;
  }
  if (typeof totals.weeklyPointsKey === 'string') {
    update.weeklyPointsKey = totals.weeklyPointsKey;
  }
  if (typeof totals.monthlyPoints === 'number') {
    update.monthlyPoints = totals.monthlyPoints;
  }
  if (typeof totals.monthlyPointsKey === 'string') {
    update.monthlyPointsKey = totals.monthlyPointsKey;
  }

  if (Object.keys(update).length === 1) return;

  await setDoc(getPublicProfileRef(uid), update, { merge: true });
}
