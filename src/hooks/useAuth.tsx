import { useEffect, useState } from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

type UserProfile = {
  firstName: string;
  lastName: string;
  email: string;
};

type UseAuthReturn = {
  isLoading: boolean;
  user: FirebaseAuthTypes.User | null;
  profile: UserProfile | null;
};

export function useAuth(): UseAuthReturn {
  const [initializing, setInitializing] = useState<boolean>(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged((user) => {
      setUser(user);
      if (initializing) {
        setInitializing(false);
      }
    });
    return subscriber; 
  }, [initializing]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    const unsubscribe = firestore()
      .collection('users')
      .doc(user.uid)
      .onSnapshot(
        (documentSnapshot) => {
          if (documentSnapshot.exists()) {
            setProfile(documentSnapshot.data() as UserProfile);
          } else {
            
            setProfile({
              firstName: user.displayName?.split(' ')[0] || '',
              lastName: user.displayName?.split(' ')[1] || '',
              email: user.email || '',
            });
          }
        },
        (error) => {
          console.error('Firestore profile listener error:', error);
        }
      );

    return () => unsubscribe();
  }, [user]);

  return {
    isLoading: initializing,
    user,
    profile,
  };
}
