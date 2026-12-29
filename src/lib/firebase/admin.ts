import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getMessaging, type Messaging } from 'firebase-admin/messaging';

function getServiceAccountConfig() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawJson) {
    try {
      return JSON.parse(rawJson);
    } catch {
      return null;
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  return null;
}

export function getFirebaseAdminApp(): App | null {
  if (getApps().length > 0) {
    return getApps()[0] ?? null;
  }

  const serviceAccount = getServiceAccountConfig();
  if (!serviceAccount) {
    return null;
  }

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

export function getAdminFirestore(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}

export function getAdminMessaging(): Messaging | null {
  const app = getFirebaseAdminApp();
  return app ? getMessaging(app) : null;
}

export async function syncOrderToFirestore(payload: {
  orderId: string;
  orderNumber: string;
  userId: string | null;
  status: string;
  paymentStatus: string;
  trackingNumber?: string | null;
  courierName?: string | null;
}): Promise<boolean> {
  const db = getAdminFirestore();
  if (!db) return false;

  await db
    .collection('orders')
    .doc(payload.orderId)
    .set(
      {
        ...payload,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  return true;
}

export async function syncInventoryToFirestore(payload: {
  variantId: string;
  quantityAvailable: number;
  lowStockThreshold: number;
}): Promise<boolean> {
  const db = getAdminFirestore();
  if (!db) return false;

  await db
    .collection('inventory')
    .doc(payload.variantId)
    .set(
      {
        variantId: payload.variantId,
        quantityAvailable: payload.quantityAvailable,
        isLowStock: payload.quantityAvailable <= payload.lowStockThreshold,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  return true;
}

export async function sendOrderPushNotification(payload: {
  token: string;
  title: string;
  body: string;
  orderId: string;
}): Promise<boolean> {
  const messaging = getAdminMessaging();
  if (!messaging) return false;

  await messaging.send({
    token: payload.token,
    notification: {
      title: payload.title,
      body: payload.body,
    },
    data: {
      orderId: payload.orderId,
    },
  });
  return true;
}
