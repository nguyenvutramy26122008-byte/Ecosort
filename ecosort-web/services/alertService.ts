import { db } from './firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  orderBy,
} from 'firebase/firestore';

export interface Alert {
  id: string;
  title: string;
  description: string;
  type: 'pollution' | 'flood' | 'burning' | 'hazardous' | 'other';
  severity: 'info' | 'warning' | 'danger';
  lat: number;
  lng: number;
  radiusMeters: number;
  active: boolean;
  expiresAt: number | null; // millis
  createdBy: string;
  createdAt: number;
}

export const ALERT_TYPES: { value: Alert['type']; label: string; icon: string }[] = [
  { value: 'pollution', label: 'Ô nhiễm', icon: '🏭' },
  { value: 'flood', label: 'Ngập rác', icon: '🌊' },
  { value: 'burning', label: 'Đốt rác', icon: '🔥' },
  { value: 'hazardous', label: 'Chất thải nguy hại', icon: '☢️' },
  { value: 'other', label: 'Khác', icon: '⚠️' },
];

export const SEVERITY_CONFIG: Record<Alert['severity'], { label: string; color: string; fillColor: string }> = {
  info: { label: 'Thông tin', color: '#3B82F6', fillColor: 'rgba(59,130,246,0.15)' },
  warning: { label: 'Cảnh báo', color: '#F59E0B', fillColor: 'rgba(245,158,11,0.18)' },
  danger: { label: 'Nguy hiểm', color: '#EF4444', fillColor: 'rgba(239,68,68,0.2)' },
};

function docToAlert(docSnap: { id: string; data: () => Record<string, unknown> }): Alert {
  const d = docSnap.data();
  return {
    id: docSnap.id,
    title: (d.title as string) || '',
    description: (d.description as string) || '',
    type: (d.type as Alert['type']) || 'other',
    severity: (d.severity as Alert['severity']) || 'warning',
    lat: d.lat as number,
    lng: d.lng as number,
    radiusMeters: (d.radiusMeters as number) || 500,
    active: d.active !== false,
    expiresAt: d.expiresAt instanceof Timestamp ? d.expiresAt.toMillis() : null,
    createdBy: (d.createdBy as string) || '',
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : Date.now(),
  };
}

export async function createAlert(data: Omit<Alert, 'id' | 'createdAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'alerts'), {
    title: data.title,
    description: data.description,
    type: data.type,
    severity: data.severity,
    lat: data.lat,
    lng: data.lng,
    radiusMeters: data.radiusMeters,
    active: data.active,
    expiresAt: data.expiresAt ? Timestamp.fromMillis(data.expiresAt) : null,
    createdBy: data.createdBy,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getActiveAlerts(): Promise<Alert[]> {
  const alertsRef = collection(db, 'alerts');
  const q = query(alertsRef, where('active', '==', true), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  const now = Date.now();
  const results: Alert[] = [];
  snapshot.forEach((docSnap) => {
    const alert = docToAlert(docSnap);
    // Skip expired alerts
    if (alert.expiresAt && alert.expiresAt < now) return;
    results.push(alert);
  });
  return results;
}

export async function getAllAlerts(): Promise<Alert[]> {
  const alertsRef = collection(db, 'alerts');
  const q = query(alertsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  const results: Alert[] = [];
  snapshot.forEach((docSnap) => {
    results.push(docToAlert(docSnap));
  });
  return results;
}

export async function updateAlert(alertId: string, data: Partial<Omit<Alert, 'id' | 'createdAt' | 'createdBy'>>): Promise<void> {
  const updateData: Record<string, unknown> = { ...data };
  if (data.expiresAt !== undefined) {
    updateData.expiresAt = data.expiresAt ? Timestamp.fromMillis(data.expiresAt) : null;
  }
  await updateDoc(doc(db, 'alerts', alertId), updateData);
}

export async function deleteAlert(alertId: string): Promise<void> {
  await deleteDoc(doc(db, 'alerts', alertId));
}
