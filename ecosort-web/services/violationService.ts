import { db } from './firebaseConfig';
import { 
  collection, addDoc, getDocs, query, where, orderBy, 
  doc, updateDoc, deleteDoc, increment, serverTimestamp,
  Timestamp
} from 'firebase/firestore';

export interface ViolationData {
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  imageBase64: string;
  lat: number;
  lng: number;
  address?: string;
}

export interface Violation {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  imageBase64: string;
  lat: number;
  lng: number;
  address: string;
  status: 'new' | 'processing' | 'resolved';
  upvotes: number;
  createdAt: number;
}

const VIOLATION_TYPES = [
  'Đổ rác không đúng nơi quy định',
  'Không phân loại rác',
  'Đốt rác gây ô nhiễm',
  'Xả rác ra kênh/sông/biển',
  'Rác thải nguy hại bỏ sai chỗ',
  'Vi phạm khác',
];

export { VIOLATION_TYPES };

/**
 * Create a new violation report
 */
export async function createViolation(data: ViolationData): Promise<string> {
  const docRef = await addDoc(collection(db, 'violations'), {
    userId: data.userId,
    userName: data.userName,
    userPhoto: data.userPhoto,
    type: data.type,
    description: data.description,
    imageBase64: data.imageBase64,
    lat: data.lat,
    lng: data.lng,
    address: data.address || '',
    status: 'new',
    upvotes: 0,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Get violations near a location using simple bounding box query
 */
export async function getViolationsNearby(
  lat: number, 
  lng: number, 
  radiusKm: number = 5
): Promise<Violation[]> {
  // Simple bounding box — roughly 1 degree = 111km
  const latDelta = radiusKm / 111;
  const lngDelta = radiusKm / (111 * Math.cos(lat * Math.PI / 180));

  const violationsRef = collection(db, 'violations');
  const q = query(
    violationsRef,
    where('lat', '>=', lat - latDelta),
    where('lat', '<=', lat + latDelta),
    orderBy('lat')
  );

  const snapshot = await getDocs(q);
  const results: Violation[] = [];
  
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    // Filter by longitude in-memory (Firestore can only range-query one field)
    if (data.lng >= lng - lngDelta && data.lng <= lng + lngDelta) {
      results.push({
        id: docSnap.id,
        userId: data.userId,
        userName: data.userName || 'Ẩn danh',
        userPhoto: data.userPhoto || '',
        type: data.type,
        description: data.description,
        imageBase64: data.imageBase64,
        lat: data.lat,
        lng: data.lng,
        address: data.address || '',
        status: data.status || 'new',
        upvotes: data.upvotes || 0,
        createdAt: data.createdAt instanceof Timestamp 
          ? data.createdAt.toMillis() 
          : Date.now(),
      });
    }
  });

  return results;
}

/**
 * Upvote a violation. Uses localStorage to prevent duplicate votes.
 */
export async function upvoteViolation(violationId: string): Promise<boolean> {
  const storageKey = 'ecosort_voted_violations';
  const voted: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
  
  if (voted.includes(violationId)) {
    return false; // Already voted
  }

  const violationRef = doc(db, 'violations', violationId);
  await updateDoc(violationRef, {
    upvotes: increment(1),
  });

  voted.push(violationId);
  localStorage.setItem(storageKey, JSON.stringify(voted));
  return true;
}

/**
 * Check if user has already voted for a violation
 */
export function hasVoted(violationId: string): boolean {
  const storageKey = 'ecosort_voted_violations';
  const voted: string[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
  return voted.includes(violationId);
}

/**
 * Get violations reported by a specific user
 */
export async function getMyViolations(userId: string): Promise<Violation[]> {
  const violationsRef = collection(db, 'violations');
  const q = query(violationsRef, where('userId', '==', userId), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  
  const results: Violation[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    results.push({
      id: docSnap.id,
      userId: data.userId,
      userName: data.userName || 'Ẩn danh',
      userPhoto: data.userPhoto || '',
      type: data.type,
      description: data.description,
      imageBase64: data.imageBase64,
      lat: data.lat,
      lng: data.lng,
      address: data.address || '',
      status: data.status || 'new',
      upvotes: data.upvotes || 0,
      createdAt: data.createdAt instanceof Timestamp 
        ? data.createdAt.toMillis() 
        : Date.now(),
    });
  });

  return results;
}

/**
 * Delete a violation (owner only)
 */
export async function deleteViolation(violationId: string): Promise<void> {
  await deleteDoc(doc(db, 'violations', violationId));
}
