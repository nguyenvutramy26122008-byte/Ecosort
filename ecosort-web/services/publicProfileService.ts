import { db } from './firebaseConfig';
import { doc, increment, setDoc } from 'firebase/firestore';

interface PublicProfileBasics {
  displayName?: string | null;
  photoURL?: string | null;
}

interface PublicProfileTotals {
  pointsDelta?: number;
  scansDelta?: number;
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
      displayName: profile.displayName || 'Ẩn danh',
      photoURL: profile.photoURL || '',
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

  if (Object.keys(update).length === 1) return;

  await setDoc(getPublicProfileRef(uid), update, { merge: true });
}
