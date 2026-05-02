import { db } from './firebaseConfig';
import {
  collection,
  collectionGroup,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getCountFromServer,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  increment,
  serverTimestamp,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { WasteCategory } from '../constants/wasteCategories';
import { syncPublicProfileTotals } from './publicProfileService';

const PAGE_SIZE = 50;

// ─── Types ──────────────────────────────────────────────────

export interface UserData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  location: string;
  totalPoints: number;
  totalScans: number;
  totalCO2Saved: number;
  role: 'admin' | 'user';
  createdAt: number;
  lastActive: number;
}

export interface ViolationData {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  type: string;
  description: string;
  photoURLs: string[];
  lat: number;
  lng: number;
  address: string;
  status: 'new' | 'processing' | 'resolved';
  upvotes: number;
  createdAt: number;
}

export interface ScanData {
  id: string;
  wasteType: string;
  category: WasteCategory;
  confidence: number;
  binColor: string;
  estimatedWeightKg: number;
  co2SavedKg: number;
  timestamp: number;
  imageDataUrl: string;
  isBulky?: boolean;
  // Parent user info (from path)
  userId?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  lastVisible: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export interface GlobalStats {
  totalUsers: number;
  totalCO2Saved: number;
  totalPoints: number;
  totalViolations: number;
  totalScans: number;
}

export interface CategoryStat {
  category: WasteCategory;
  count: number;
}

export interface DailyStat {
  date: string;
  count: number;
}

export interface MonthlyStat {
  month: string;
  count: number;
}

// ─── Helper ──────────────────────────────────────────────────

function toTimestamp(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

// ─── Users ──────────────────────────────────────────────────

export async function getAllUsers(
  lastVisible?: QueryDocumentSnapshot<DocumentData> | null,
  searchEmail?: string,
  filterRole?: 'admin' | 'user'
): Promise<PaginatedResult<UserData>> {
  const usersRef = collection(db, 'users');
  const constraints: Parameters<typeof query>[1][] = [];

  if (filterRole) {
    constraints.push(where('role', '==', filterRole));
  }

  constraints.push(orderBy('createdAt', 'desc'));
  constraints.push(limit(PAGE_SIZE));

  if (lastVisible) {
    constraints.push(startAfter(lastVisible));
  }

  const q = query(usersRef, ...constraints);
  const snapshot = await getDocs(q);

  let data: UserData[] = snapshot.docs.map((docSnap) => {
    const d = docSnap.data();
    return {
      uid: docSnap.id,
      displayName: d.displayName || 'Ẩn danh',
      email: d.email || '',
      photoURL: d.photoURL || '',
      location: d.location || '',
      totalPoints: d.totalPoints || 0,
      totalScans: d.totalScans || 0,
      totalCO2Saved: d.totalCO2Saved || 0,
      role: d.role || 'user',
      createdAt: toTimestamp(d.createdAt),
      lastActive: toTimestamp(d.lastActive),
    };
  });

  // Client-side email search (Firestore doesn't support LIKE queries)
  if (searchEmail) {
    const lower = searchEmail.toLowerCase();
    data = data.filter(
      (u) =>
        u.email.toLowerCase().includes(lower) ||
        u.displayName.toLowerCase().includes(lower)
    );
  }

  const last = snapshot.docs[snapshot.docs.length - 1] || null;

  return {
    data,
    lastVisible: last,
    hasMore: snapshot.docs.length === PAGE_SIZE,
  };
}

export async function updateUserRole(
  userId: string,
  role: 'user' | 'admin'
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { role });
}

// ─── Violations ──────────────────────────────────────────────

export async function getAllViolations(
  status?: 'new' | 'processing' | 'resolved',
  lastVisible?: QueryDocumentSnapshot<DocumentData> | null
): Promise<PaginatedResult<ViolationData>> {
  const violationsRef = collection(db, 'violations');
  const constraints: Parameters<typeof query>[1][] = [];

  if (status) {
    constraints.push(where('status', '==', status));
  }

  constraints.push(orderBy('createdAt', 'desc'));
  constraints.push(limit(PAGE_SIZE));

  if (lastVisible) {
    constraints.push(startAfter(lastVisible));
  }

  const q = query(violationsRef, ...constraints);
  const snapshot = await getDocs(q);

  const data: ViolationData[] = snapshot.docs.map((docSnap) => {
    const d = docSnap.data();
    return {
      id: docSnap.id,
      userId: d.userId || '',
      userName: d.userName || 'Ẩn danh',
      userPhoto: d.userPhoto || '',
      type: d.type || '',
      description: d.description || '',
      photoURLs: d.photoURLs || (d.imageBase64 ? [d.imageBase64] : []),
      lat: d.lat || 0,
      lng: d.lng || 0,
      address: d.address || '',
      status: d.status || 'new',
      upvotes: d.upvotes || 0,
      createdAt: toTimestamp(d.createdAt),
    };
  });

  const last = snapshot.docs[snapshot.docs.length - 1] || null;

  return {
    data,
    lastVisible: last,
    hasMore: snapshot.docs.length === PAGE_SIZE,
  };
}

export async function updateViolationStatus(
  violationId: string,
  status: 'new' | 'processing' | 'resolved'
): Promise<void> {
  const violationRef = doc(db, 'violations', violationId);
  await updateDoc(violationRef, { status });
}

export async function deleteViolation(violationId: string): Promise<void> {
  await deleteDoc(doc(db, 'violations', violationId));
}

export async function awardPointsForViolation(
  userId: string,
  points: number
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    totalPoints: increment(points),
  });
  await syncPublicProfileTotals(userId, { pointsDelta: points });
  // Record in pointsHistory for the profile Điểm tab
  await addDoc(collection(db, 'users', userId, 'pointsHistory'), {
    amount: points,
    reason: 'Vi phạm được duyệt',
    type: 'violation_resolved',
    createdAt: serverTimestamp(),
  });
}

// ─── Scans (collectionGroup) ──────────────────────────────────

export async function getAllScans(
  lastVisible?: QueryDocumentSnapshot<DocumentData> | null,
  category?: WasteCategory
): Promise<PaginatedResult<ScanData>> {
  const scansRef = collectionGroup(db, 'scanHistory');
  const constraints: Parameters<typeof query>[1][] = [];

  if (category) {
    constraints.push(where('category', '==', category));
  }

  constraints.push(orderBy('timestamp', 'desc'));
  constraints.push(limit(PAGE_SIZE));

  if (lastVisible) {
    constraints.push(startAfter(lastVisible));
  }

  const q = query(scansRef, ...constraints);
  const snapshot = await getDocs(q);

  const data: ScanData[] = snapshot.docs.map((docSnap) => {
    const d = docSnap.data();
    // Extract userId from document path: users/{userId}/scanHistory/{scanId}
    const pathParts = docSnap.ref.path.split('/');
    const userId = pathParts.length >= 2 ? pathParts[1] : '';

    return {
      id: docSnap.id,
      wasteType: d.wasteType || '',
      category: d.category || 'general',
      confidence: d.confidence || 0,
      binColor: d.binColor || '',
      estimatedWeightKg: d.estimatedWeightKg || 0,
      co2SavedKg: d.co2SavedKg || 0,
      timestamp: d.timestamp || 0,
      imageDataUrl: d.imageDataUrl || '',
      isBulky: d.isBulky || false,
      userId,
    };
  });

  const last = snapshot.docs[snapshot.docs.length - 1] || null;

  return {
    data,
    lastVisible: last,
    hasMore: snapshot.docs.length === PAGE_SIZE,
  };
}

// ─── Global Stats ──────────────────────────────────────────────

export async function getGlobalStats(): Promise<GlobalStats> {
  // Count users
  const usersSnap = await getCountFromServer(collection(db, 'users'));
  const totalUsers = usersSnap.data().count;

  // Count violations
  const violationsSnap = await getCountFromServer(collection(db, 'violations'));
  const totalViolations = violationsSnap.data().count;

  // Aggregate user stats (sum totalPoints, totalCO2Saved, totalScans)
  const usersQuery = await getDocs(collection(db, 'users'));
  let totalCO2Saved = 0;
  let totalPoints = 0;
  let totalScans = 0;

  usersQuery.forEach((docSnap) => {
    const d = docSnap.data();
    totalCO2Saved += d.totalCO2Saved || 0;
    totalPoints += d.totalPoints || 0;
    totalScans += d.totalScans || 0;
  });

  return {
    totalUsers,
    totalCO2Saved,
    totalPoints,
    totalViolations,
    totalScans,
  };
}

// ─── Chart Data ──────────────────────────────────────────────

export async function getCategoryDistribution(): Promise<CategoryStat[]> {
  // Fetch recent scans and group by category
  const scansRef = collectionGroup(db, 'scanHistory');
  const q = query(scansRef, orderBy('timestamp', 'desc'), limit(500));
  const snapshot = await getDocs(q);

  const counts: Record<string, number> = {};
  snapshot.forEach((docSnap) => {
    const cat = docSnap.data().category || 'general';
    counts[cat] = (counts[cat] || 0) + 1;
  });

  return Object.entries(counts).map(([category, count]) => ({
    category: category as WasteCategory,
    count,
  }));
}

export async function getDailyScanStats(days: number = 7): Promise<DailyStat[]> {
  const now = Date.now();
  const startTime = now - days * 24 * 60 * 60 * 1000;

  const scansRef = collectionGroup(db, 'scanHistory');
  const q = query(
    scansRef,
    where('timestamp', '>=', startTime),
    orderBy('timestamp', 'desc')
  );
  const snapshot = await getDocs(q);

  // Group by date
  const dailyCounts: Record<string, number> = {};
  // Initialize all days
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000);
    const key = `${d.getDate()}/${d.getMonth() + 1}`;
    dailyCounts[key] = 0;
  }

  snapshot.forEach((docSnap) => {
    const ts = docSnap.data().timestamp;
    if (typeof ts === 'number') {
      const d = new Date(ts);
      const key = `${d.getDate()}/${d.getMonth() + 1}`;
      if (key in dailyCounts) {
        dailyCounts[key]++;
      }
    }
  });

  return Object.entries(dailyCounts).map(([date, count]) => ({ date, count }));
}

export async function getUserGrowthStats(months: number = 6): Promise<MonthlyStat[]> {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  const now = new Date();
  const monthlyCounts: Record<string, number> = {};

  // Initialize months
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
    monthlyCounts[key] = 0;
  }

  snapshot.forEach((docSnap) => {
    const ts = toTimestamp(docSnap.data().createdAt);
    const d = new Date(ts);
    const key = `${d.getMonth() + 1}/${d.getFullYear()}`;
    if (key in monthlyCounts) {
      monthlyCounts[key]++;
    }
  });

  return Object.entries(monthlyCounts).map(([month, count]) => ({ month, count }));
}
