import { db, storage } from './firebaseConfig';
import { 
  collection, addDoc, getDocs, query, where, orderBy, 
  doc, updateDoc, deleteDoc, increment, serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import {
  ref, uploadBytes, getDownloadURL, deleteObject, listAll
} from 'firebase/storage';

/** Data passed when creating a new violation (before upload) */
export interface ViolationCreateData {
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  photos: File[];
  lat: number;
  lng: number;
  address?: string;
}

/** Stored violation document shape */
export interface Violation {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  photoURLs: string[];
  /** @deprecated kept for backward compat with old docs */
  imageBase64?: string;
  lat?: number;
  lng?: number;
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

function getStoredVotes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('ecosort_voted_violations') || '[]');
  } catch {
    return [];
  }
}

// ─── Upload helpers ───────────────────────────────────────────

/**
 * Upload violation photos to Firebase Storage.
 * Path: violations/{violationId}/photo_0.jpg, photo_1.jpg, …
 */
async function uploadViolationPhotos(
  files: File[],
  violationId: string
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const storageRef = ref(storage, `violations/${violationId}/photo_${i}`);
    await uploadBytes(storageRef, files[i], {
      contentType: files[i].type || 'image/jpeg',
    });
    urls.push(await getDownloadURL(storageRef));
  }
  return urls;
}

/**
 * Delete all photos in violations/{violationId}/ from Storage
 */
async function deleteViolationPhotos(violationId: string): Promise<void> {
  try {
    const folderRef = ref(storage, `violations/${violationId}`);
    const list = await listAll(folderRef);
    await Promise.all(list.items.map((item) => deleteObject(item)));
  } catch {
    // Ignore if folder doesn't exist (e.g. old base64 violations)
  }
}

// ─── CRUD ─────────────────────────────────────────────────────

/**
 * Create a new violation report:
 * 1. Create Firestore document (without photos)
 * 2. Upload photos to Storage
 * 3. Update document with photoURLs
 */
export async function createViolation(data: ViolationCreateData): Promise<string> {
  // 1. Create doc first to get an ID
  const docRef = await addDoc(collection(db, 'violations'), {
    userId: data.userId,
    userName: data.userName,
    userPhoto: data.userPhoto,
    type: data.type,
    description: data.description,
    photoURLs: [],
    lat: data.lat,
    lng: data.lng,
    address: data.address || '',
    status: 'new',
    upvotes: 0,
    createdAt: serverTimestamp(),
  });

  // 2. Upload photos
  if (data.photos.length > 0) {
    const photoURLs = await uploadViolationPhotos(data.photos, docRef.id);
    // 3. Update doc with URLs
    await updateDoc(docRef, { photoURLs });
  }

  return docRef.id;
}

/**
 * Helper to normalize stored violation docs (backward compat with old imageBase64)
 */
function docToViolation(docSnap: { id: string; data: () => Record<string, unknown> }): Violation {
  const d = docSnap.data();
  // Support old docs that only have imageBase64
  let photoURLs: string[] = (d.photoURLs as string[]) || [];
  const imageBase64 = d.imageBase64 as string | undefined;
  if (photoURLs.length === 0 && imageBase64) {
    photoURLs = [imageBase64];
  }

  return {
    id: docSnap.id,
    userId: (d.userId as string) || '',
    userName: (d.userName as string) || 'Ẩn danh',
    userPhoto: (d.userPhoto as string) || '',
    type: (d.type as string) || '',
    description: (d.description as string) || '',
    photoURLs,
    imageBase64: imageBase64 || undefined,
    lat: typeof d.lat === 'number' ? d.lat : undefined,
    lng: typeof d.lng === 'number' ? d.lng : undefined,
    address: (d.address as string) || '',
    status: ((d.status as string) || 'new') as Violation['status'],
    upvotes: (d.upvotes as number) || 0,
    createdAt: d.createdAt instanceof Timestamp
      ? d.createdAt.toMillis()
      : Date.now(),
  };
}

/**
 * Get violations near a location using simple bounding box query
 */
export async function getViolationsNearby(
  lat: number, 
  lng: number, 
  radiusKm: number = 5
): Promise<Violation[]> {
  try {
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
        results.push(docToViolation(docSnap));
      }
    });

    return results;
  } catch (error) {
    console.error('[violationService] Query failed. Cần tạo Firestore index:', error);
    return [];
  }
}

/**
 * Upvote a violation. Uses localStorage to prevent duplicate votes.
 */
export async function upvoteViolation(violationId: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const storageKey = 'ecosort_voted_violations';
  const voted = getStoredVotes();
  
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
  return getStoredVotes().includes(violationId);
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
    results.push(docToViolation(docSnap));
  });

  return results;
}

/**
 * Delete a violation — removes both Firestore doc and Storage photos
 */
export async function deleteViolation(violationId: string): Promise<void> {
  await deleteViolationPhotos(violationId);
  await deleteDoc(doc(db, 'violations', violationId));
}
