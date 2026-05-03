import { useState, useEffect } from 'react';
import { auth, db, googleProvider } from '../services/firebaseConfig';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  getLocalScanHistory,
  loadScanHistory,
  migrateLocalScansToFirestore,
} from '../services/scanHistoryService';
import { getPublicProfileRef } from '../services/publicProfileService';
import { useScanStore } from '../store/scanStore';

export interface AuthUser extends User {
  role?: 'admin' | 'user';
}

interface AuthActionResult {
  error?: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !currentUser.isAnonymous) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const publicProfileRef = getPublicProfileRef(currentUser.uid);
          const userSnap = await getDoc(userRef);
          const batch = writeBatch(db);

          if (!userSnap.exists()) {
            batch.set(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              photoURL: currentUser.photoURL,
              location: 'Hải Phòng',
              totalPoints: 0,
              totalScans: 0,
              totalCO2Saved: 0,
              role: 'user',
              createdAt: serverTimestamp(),
              lastActive: serverTimestamp(),
            });
            batch.set(
              publicProfileRef,
              {
                uid: currentUser.uid,
                displayName: currentUser.displayName || 'Ẩn danh',
                photoURL: currentUser.photoURL || '',
                totalPoints: 0,
                totalScans: 0,
              },
              { merge: true }
            );
          } else {
            const existingData = userSnap.data();
            batch.set(
              userRef,
              {
                displayName: currentUser.displayName,
                email: currentUser.email,
                photoURL: currentUser.photoURL,
                lastActive: serverTimestamp(),
              },
              { merge: true }
            );
            batch.set(
              publicProfileRef,
              {
                uid: currentUser.uid,
                displayName: currentUser.displayName || 'Ẩn danh',
                photoURL: currentUser.photoURL || '',
                totalPoints: existingData.totalPoints ?? 0,
                totalScans: existingData.totalScans ?? 0,
                currentStreak: existingData.currentStreak ?? 0,
              },
              { merge: true }
            );
          }

          await batch.commit();

          const latestUserSnap = await getDoc(userRef);
          const latestUserData = latestUserSnap.data();
          const firebasePoints =
            typeof latestUserData?.totalPoints === 'number' ? latestUserData.totalPoints : 0;

          if (firebasePoints === 0 && getLocalScanHistory().length > 0) {
            await migrateLocalScansToFirestore(currentUser.uid);
          }

          const authUser = currentUser as AuthUser;
          authUser.role = latestUserData?.role === 'admin' ? 'admin' : 'user';
          setUser(authUser);
          useScanStore.getState().setScanHistory(await loadScanHistory());
        } catch (error) {
          console.error('Error updating user document:', error);
          setUser(currentUser as AuthUser);
        }
      } else {
        setUser(currentUser as AuthUser);
        useScanStore.getState().setScanHistory(getLocalScanHistory());
      }

      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async (): Promise<AuthActionResult | void> => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Lỗi đăng nhập Google:', error);
      const code = (error as { code?: string }).code ?? 'unknown';

      if (code === 'auth/popup-blocked') {
        return { error: 'Trình duyệt đã chặn popup. Vui lòng cho phép popup và thử lại.' };
      }
      if (code === 'auth/cancelled-popup-request') {
        return { error: 'Đăng nhập đã bị huỷ.' };
      }
      return { error: 'Đăng nhập thất bại. Thử lại nhé!' };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Lỗi đăng xuất:', error);
    }
  };

  return {
    user,
    isLoading,
    isLoggedIn: !!user,
    isAdmin: user?.role === 'admin',
    loginWithGoogle,
    logout,
  };
}
