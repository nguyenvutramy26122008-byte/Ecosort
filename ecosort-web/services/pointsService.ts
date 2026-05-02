import { db } from './firebaseConfig';
import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  increment as firestoreIncrement,
} from 'firebase/firestore';
import { syncPublicProfileTotals } from './publicProfileService';

/**
 * Point values for different actions
 */
export const POINTS = {
  SCAN_SUCCESS: 10,
  VIOLATION_REPORT: 50,
  UPVOTE_RECEIVED: 5,
  VIOLATION_RESOLVED: 30,
} as const;

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  totalPoints: number;
  totalScans: number;
}

function getLocalPoints(): number {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem('ecosort_local_points') || '0', 10);
}

/**
 * Add points to a user's total in Firestore
 */
export async function addPoints(
  userId: string, 
  amount: number, 
  reason: string
): Promise<void> {
  if (!userId || amount <= 0) return;

  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      totalPoints: firestoreIncrement(amount),
    }, { merge: true });
    await syncPublicProfileTotals(userId, { pointsDelta: amount });

    // Also store in localStorage for offline display
    if (typeof window !== 'undefined') {
      const key = 'ecosort_local_points';
      const current = parseInt(localStorage.getItem(key) || '0', 10);
      localStorage.setItem(key, String(current + amount));
    }

    // Log the action for debugging
    if (process.env.NODE_ENV !== 'production') {
      console.log(`+${amount} points (${reason}) for user ${userId}`);
    }
  } catch (error) {
    console.error('Failed to add points:', error);
  }
}

/**
 * Get user points from Firestore
 */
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
    // Fallback to localStorage
    return getLocalPoints();
  }
}

export async function getLeaderboard(limitCount: number = 10): Promise<LeaderboardEntry[]> {
  const leaderboardQuery = query(
    collectionGroup(db, 'public'),
    orderBy('totalPoints', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(leaderboardQuery);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const uid = docSnap.ref.parent.parent?.id || (data.uid as string) || docSnap.id;

    return {
      uid,
      displayName: (data.displayName as string) || 'Người dùng ẩn danh',
      photoURL: (data.photoURL as string) || '',
      totalPoints: (data.totalPoints as number) || 0,
      totalScans: (data.totalScans as number) || 0,
    };
  });
}
