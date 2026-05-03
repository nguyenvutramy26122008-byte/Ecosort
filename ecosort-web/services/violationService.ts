import { db, storage } from './firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  increment,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  listAll,
} from 'firebase/storage';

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

export interface Violation {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  photoURLs: string[];
  imageBase64?: string;
  lat?: number;
  lng?: number;
  address: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected';
  upvotes: number;
  createdAt: number;
}

export const VIOLATION_TYPES = [
  'Do rac khong dung noi quy dinh',
  'Khong phan loai rac',
  'Dot rac gay o nhiem',
  'Xa rac ra kenh song bien',
  'Rac thai nguy hai bo sai cho',
  'Vi pham khac',
];

function getStoredVotes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('ecosort_voted_violations') || '[]');
  } catch {
    return [];
  }
}

async function uploadViolationPhotos(files: File[], violationId: string): Promise<string[]> {
  const urls: string[] = [];

  for (let i = 0; i < files.length; i += 1) {
    const storageRef = ref(storage, `violations/${violationId}/photo_${i}`);
    await uploadBytes(storageRef, files[i], {
      contentType: files[i].type || 'image/jpeg',
    });
    urls.push(await getDownloadURL(storageRef));
  }

  return urls;
}

async function deleteViolationPhotos(violationId: string): Promise<void> {
  try {
    const folderRef = ref(storage, `violations/${violationId}`);
    const listed = await listAll(folderRef);
    await Promise.all(listed.items.map((item) => deleteObject(item)));
  } catch {
    // Ignore old docs without a storage folder.
  }
}

function normalizeViolationStatus(value: unknown): Violation['status'] {
  if (value === 'approved' || value === 'resolved') return 'approved';
  if (value === 'rejected') return 'rejected';
  if (value === 'processing') return 'processing';
  return 'pending';
}

export async function createViolation(data: ViolationCreateData): Promise<string> {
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
    status: 'pending',
    upvotes: 0,
    createdAt: serverTimestamp(),
  });

  if (data.photos.length > 0) {
    const photoURLs = await uploadViolationPhotos(data.photos, docRef.id);
    await updateDoc(docRef, { photoURLs });
  }

  return docRef.id;
}

function docToViolation(docSnap: { id: string; data: () => Record<string, unknown> }): Violation {
  const row = docSnap.data();
  let photoURLs: string[] = (row.photoURLs as string[]) || [];
  const imageBase64 = row.imageBase64 as string | undefined;

  if (photoURLs.length === 0 && imageBase64) {
    photoURLs = [imageBase64];
  }

  return {
    id: docSnap.id,
    userId: (row.userId as string) || '',
    userName: (row.userName as string) || 'An danh',
    userPhoto: (row.userPhoto as string) || '',
    type: (row.type as string) || '',
    description: (row.description as string) || '',
    photoURLs,
    imageBase64: imageBase64 || undefined,
    lat: typeof row.lat === 'number' ? row.lat : undefined,
    lng: typeof row.lng === 'number' ? row.lng : undefined,
    address: (row.address as string) || '',
    status: normalizeViolationStatus(row.status),
    upvotes: (row.upvotes as number) || 0,
    createdAt:
      row.createdAt instanceof Timestamp ? row.createdAt.toMillis() : Date.now(),
  };
}

export async function getViolationsNearby(
  lat: number,
  lng: number,
  radiusKm = 5
): Promise<Violation[]> {
  try {
    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    const violationsRef = collection(db, 'violations');
    const violationsQuery = query(
      violationsRef,
      where('lat', '>=', lat - latDelta),
      where('lat', '<=', lat + latDelta),
      orderBy('lat')
    );

    const snapshot = await getDocs(violationsQuery);
    const results: Violation[] = [];

    snapshot.forEach((docSnap) => {
      const row = docSnap.data();
      if (row.lng >= lng - lngDelta && row.lng <= lng + lngDelta) {
        results.push(docToViolation(docSnap));
      }
    });

    return results;
  } catch (error) {
    console.error('[violationService] Query failed. Can tao Firestore index:', error);
    return [];
  }
}

export async function upvoteViolation(violationId: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const storageKey = 'ecosort_voted_violations';
  const voted = getStoredVotes();

  if (voted.includes(violationId)) {
    return false;
  }

  await updateDoc(doc(db, 'violations', violationId), {
    upvotes: increment(1),
  });

  voted.push(violationId);
  localStorage.setItem(storageKey, JSON.stringify(voted));
  return true;
}

export function hasVoted(violationId: string): boolean {
  return getStoredVotes().includes(violationId);
}

export async function getMyViolations(userId: string): Promise<Violation[]> {
  const violationsRef = collection(db, 'violations');
  const violationsQuery = query(
    violationsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(violationsQuery);

  const results: Violation[] = [];
  snapshot.forEach((docSnap) => {
    results.push(docToViolation(docSnap));
  });

  return results;
}

export async function deleteViolation(violationId: string): Promise<void> {
  await deleteViolationPhotos(violationId);
  await deleteDoc(doc(db, 'violations', violationId));
}
