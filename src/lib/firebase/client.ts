import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  onSnapshot,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics';
import { getMessaging, isSupported as isMessagingSupported, type Messaging } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) {
    return null;
  }
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;
  const app = getFirebaseApp();
  if (!app) return null;
  const supported = await isAnalyticsSupported();
  return supported ? getAnalytics(app) : null;
}

export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === 'undefined') return null;
  const app = getFirebaseApp();
  if (!app) return null;
  const supported = await isMessagingSupported();
  return supported ? getMessaging(app) : null;
}

export interface RealtimeOrderSnapshot {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  trackingNumber?: string | null;
  courierName?: string | null;
  updatedAt?: string;
}

export interface RealtimeInventorySnapshot {
  variantId: string;
  quantityAvailable: number;
  isLowStock: boolean;
  updatedAt?: string;
}

export function subscribeToOrderUpdates(
  orderId: string,
  onUpdate: (data: RealtimeOrderSnapshot) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    return () => {};
  }
  return onSnapshot(doc(db, 'orders', orderId), (snap) => {
    if (snap.exists()) {
      onUpdate(snap.data() as RealtimeOrderSnapshot);
    }
  });
}

export function subscribeToInventory(
  variantId: string,
  onUpdate: (data: RealtimeInventorySnapshot) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db) {
    return () => {};
  }
  return onSnapshot(doc(db, 'inventory', variantId), (snap) => {
    if (snap.exists()) {
      onUpdate(snap.data() as RealtimeInventorySnapshot);
    }
  });
}
