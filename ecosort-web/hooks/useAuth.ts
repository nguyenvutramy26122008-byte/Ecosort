import { useState, useEffect } from 'react';
import { auth, googleProvider } from '../services/firebaseConfig';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';

export interface AuthUser extends User {
  role?: 'admin' | 'user';
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // Create/update Firestore profile for Google users
      if (currentUser && !currentUser.isAnonymous) {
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

            // Set user with role
            const authUser = currentUser as AuthUser;
            authUser.role = isFirstUser ? 'admin' : 'user';
            setUser(authUser);
          } else {
            await setDoc(userRef, {
              displayName: currentUser.displayName,
              photoURL: currentUser.photoURL,
              lastActive: serverTimestamp()
            }, { merge: true });

            // Read role from Firestore document
            const authUser = currentUser as AuthUser;
            authUser.role = userSnap.data().role || 'user';
            setUser(authUser);
          }
        } catch (error) {
          console.error("Error updating user document:", error);
          setUser(currentUser as AuthUser);
        }
      } else {
        setUser(currentUser as AuthUser);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Lỗi đăng nhập Google:", error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Lỗi đăng xuất:", error);
    }
  };

  return {
    user,
    isLoading,
    isLoggedIn: !!user,
    isAdmin: user?.role === 'admin',
    loginWithGoogle,
    logout
  };
}
