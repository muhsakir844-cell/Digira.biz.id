import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { UserPrivateInfo, UserProfile } from '../types/digira';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  privateInfo: UserPrivateInfo | null;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  updateCustomerInfo: (info: {
    fullName: string;
    institution: string;
    whatsapp: string;
    address: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthError(null);

      if (!firebaseUser) {
        setIsAdmin(false);
        setProfile(null);
        setPrivateInfo(null);
        setAuthReady(true);
        return;
      }

      try {
        const isBootstrappedAdmin =
          Boolean(firebaseUser.emailVerified) &&
          firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

        let adminDocExists = false;
        if (!isBootstrappedAdmin) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            adminDocExists = adminSnap.exists();
          } catch {
            adminDocExists = false;
          }
        }

        const resolvedAdmin = isBootstrappedAdmin || adminDocExists;
        setIsAdmin(resolvedAdmin);

        // Ensure user profile exists
        const userRef = doc(db, 'users', firebaseUser.uid);
        let userSnap;
        try {
          userSnap = await getDoc(userRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
        }

        if (!userSnap.exists()) {
          const newProfile = {
            uid: firebaseUser.uid,
            displayName: (firebaseUser.displayName || 'Pelanggan DIGIRA').slice(0, 120),
            photoURL: (firebaseUser.photoURL || '').slice(0, 500),
            role: 'customer' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(userRef, newProfile);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}`);
          }
          setProfile({
            ...newProfile,
            role: resolvedAdmin ? 'admin' : 'customer',
          });
        } else {
          const data = userSnap.data() as UserProfile;
          setProfile({
            ...data,
            role: resolvedAdmin ? 'admin' : data.role,
          });
        }

        // Ensure private PII record exists
        const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
        let privateSnap;
        try {
          privateSnap = await getDoc(privateRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}/private/info`);
        }

        if (!privateSnap.exists()) {
          const newPrivate = {
            uid: firebaseUser.uid,
            fullName: (firebaseUser.displayName || 'Pelanggan DIGIRA').slice(0, 120),
            institution: '',
            email: (firebaseUser.email || '').slice(0, 180),
            whatsapp: '',
            address: '',
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(privateRef, newPrivate);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/private/info`);
          }
          setPrivateInfo(newPrivate);
        } else {
          setPrivateInfo(privateSnap.data() as UserPrivateInfo);
        }
      } catch (err) {
        console.error('Auth sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Gagal masuk menggunakan akun Google. Silakan coba lagi.');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateCustomerInfo = async (info: {
    fullName: string;
    institution: string;
    whatsapp: string;
    address: string;
  }) => {
    if (!user) throw new Error('Silakan masuk terlebih dahulu.');

    const cleanName = info.fullName.trim().slice(0, 120);
    const cleanInstitution = info.institution.trim().slice(0, 160);
    const cleanWhatsapp = info.whatsapp.trim().slice(0, 32);
    const cleanAddress = info.address.trim().slice(0, 400);

    const userRef = doc(db, 'users', user.uid);
    const privateRef = doc(db, 'users', user.uid, 'private', 'info');

    try {
      await updateDoc(userRef, {
        displayName: cleanName,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }

    try {
      await updateDoc(privateRef, {
        fullName: cleanName,
        institution: cleanInstitution,
        email: (user.email || privateInfo?.email || '').slice(0, 180),
        whatsapp: cleanWhatsapp,
        address: cleanAddress,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/private/info`);
    }

    setProfile((prev) => (prev ? { ...prev, displayName: cleanName } : prev));
    setPrivateInfo((prev) =>
      prev
        ? {
            ...prev,
            fullName: cleanName,
            institution: cleanInstitution,
            whatsapp: cleanWhatsapp,
            address: cleanAddress,
          }
        : prev
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        profile,
        privateInfo,
        authError,
        signingIn,
        signInWithGoogle,
        logout,
        updateCustomerInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
