import { db } from './firebaseConfig';
import { doc, setDoc, increment as firestoreIncrement, getDoc } from 'firebase/firestore';

/**
 * Point values for different actions
 */
export const POINTS = {
  SCAN_SUCCESS: 10,
  VIOLATION_REPORT: 50,
  UPVOTE_RECEIVED: 5,
  VIOLATION_RESOLVED: 30,
} as const;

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

    // Also store in localStorage for offline display
    const key = 'ecosort_local_points';
    const current = parseInt(localStorage.getItem(key) || '0', 10);
    localStorage.setItem(key, String(current + amount));

    // Log the action for debugging
    console.log(`+${amount} points (${reason}) for user ${userId}`);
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
    return parseInt(localStorage.getItem('ecosort_local_points') || '0', 10);
  }
}
