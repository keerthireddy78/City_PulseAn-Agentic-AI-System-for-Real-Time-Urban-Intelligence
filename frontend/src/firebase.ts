import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyDPulVWu0SN5fDJ01MNXNehKRTAuFbYOFQ",
  authDomain: "city-pulse-3e42f.firebaseapp.com",
  projectId: "city-pulse-3e42f",
  storageBucket: "city-pulse-3e42f.firebasestorage.app",
  messagingSenderId: "436514028836",
  appId: "1:436514028836:web:295970a934355d6c5407b1",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Single global to avoid “already exists” on HMR
declare global {
  // eslint-disable-next-line no-var
  var __TRINETRA_AUTH__: ReturnType<typeof getAuth> | undefined;
}

if (!global.__TRINETRA_AUTH__) {
  if (Platform.OS === 'android' || Platform.OS === 'ios') {
    try {
      global.__TRINETRA_AUTH__ = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      global.__TRINETRA_AUTH__ = getAuth(app);
    }
  } else {
    global.__TRINETRA_AUTH__ = getAuth(app);
  }
}

export const auth = global.__TRINETRA_AUTH__!;
export const db = getFirestore(app);
export const storage = getStorage(app);
