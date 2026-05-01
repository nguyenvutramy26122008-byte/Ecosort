import { useState, useEffect } from 'react';
import { auth, googleProvider } from '../services/firebaseConfig';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  signInAnonymously,
  linkWithPopup,
  User 
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // If no user at all, sign in anonymously
      if (!currentUser) {
        try {
          const cred = await signInAnonymously(auth);
          setUser(cred.user);
        } catch (error) {
          console.error('Anonymous sign-in failed:', error);
          setUser(null);
        }
        setIsLoading(false);
        return;
      }

      setUser(currentUser);
      
      // Only create Firestore profile for non-anonymous users
      if (!currentUser.isAnonymous) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            // Check if this is the first user
            const usersRef = collection(db, 'users');
            const q = query(usersRef, limit(1));
            const usersSnapshot = await getDocs(q);
            const isFirstUser = usersSnapshot.empty;
            
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              photoURL: currentUser.photoURL,
              location: 'Hải Phòng',
              totalPoints: 0,
              totalScans: 0,
              totalCO2Saved: 0,
              role: isFirstUser ? 'admin' : 'user',
              createdAt: serverTimestamp(),
              lastActive: serverTimestamp()
            });
          } else {
            await setDoc(userRef, {
              lastActive: serverTimestamp()
            }, { merge: true });
          }
        } catch (error) {
          console.error("Error updating user document:", error);
        }
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    try {
      const currentUser = auth.currentUser;
      // If currently anonymous, link the anonymous account with Google
      // so we preserve the anonymous userId's data
      if (currentUser && currentUser.isAnonymous) {
        try {
          await linkWithPopup(currentUser, googleProvider);
          return;
        } catch (linkError: unknown) {
          // If linking fails (e.g. account already exists), fall back to regular sign-in
          const fbError = linkError as { code?: string };
          if (fbError.code === 'auth/credential-already-in-use') {
            await signInWithPopup(auth, googleProvider);
            return;
          }
          throw linkError;
        }
      }
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Lỗi đăng nhập Google:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // After sign out, onAuthStateChanged will trigger anonymous sign-in
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
    }
  };

  return {
    user,
    isLoading,
    isAnonymous: user?.isAnonymous ?? true,
    loginWithGoogle,
    logout
  };
}
