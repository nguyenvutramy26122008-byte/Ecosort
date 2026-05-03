import { db, storage } from './firebaseConfig';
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
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { WasteCategory } from '../constants/wasteCategories';
import { addPoints, POINTS } from './pointsService';
import { POINT_TIERS, getCurrentTier } from '../components/ui/PointTiersModal';

const PAGE_SIZE = 50;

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
  status: 'pending' | 'processing' | 'approved' | 'rejected';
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

function toTimestamp(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return Date.now();
}

function normalizeViolationStatus(value: unknown): ViolationData['status'] {
  if (value === 'approved' || value === 'resolved') return 'approved';
  if (value === 'rejected') return 'rejected';
  if (value === 'processing') return 'processing';
  return 'pending';
}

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

  const usersQuery = query(usersRef, ...constraints);
  const snapshot = await getDocs(usersQuery);

  let data: UserData[] = snapshot.docs.map((docSnap) => {
    const row = docSnap.data();
    return {
      uid: docSnap.id,
      displayName: row.displayName || 'An danh',
      email: row.email || '',
      photoURL: row.photoURL || '',
      location: row.location || '',
      totalPoints: row.totalPoints || 0,
      totalScans: row.totalScans || 0,
      totalCO2Saved: row.totalCO2Saved || 0,
      role: row.role || 'user',
      createdAt: toTimestamp(row.createdAt),
      lastActive: toTimestamp(row.lastActive),
    };
  });

  if (searchEmail) {
    const lower = searchEmail.toLowerCase();
    data = data.filter(
      (user) =>
        user.email.toLowerCase().includes(lower) ||
        user.displayName.toLowerCase().includes(lower)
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
  await updateDoc(doc(db, 'users', userId), { role });
}

export async function getAllViolations(
  status?: 'pending' | 'processing' | 'approved' | 'rejected',
  lastVisible?: QueryDocumentSnapshot<DocumentData> | null
): Promise<PaginatedResult<ViolationData>> {
  const violationsRef = collection(db, 'violations');
  const constraints: Parameters<typeof query>[1][] = [];

  if (status) {
    if (status === 'approved') {
      constraints.push(where('status', 'in', ['approved', 'resolved']));
    } else if (status === 'pending') {
      constraints.push(where('status', 'in', ['pending', 'new']));
    } else {
      constraints.push(where('status', '==', status));
    }
  }

  constraints.push(orderBy('createdAt', 'desc'));
  constraints.push(limit(PAGE_SIZE));

  if (lastVisible) {
    constraints.push(startAfter(lastVisible));
  }

  const violationsQuery = query(violationsRef, ...constraints);
  const snapshot = await getDocs(violationsQuery);

  const data: ViolationData[] = snapshot.docs.map((docSnap) => {
    const row = docSnap.data();
    return {
      id: docSnap.id,
      userId: row.userId || '',
      userName: row.userName || 'An danh',
      userPhoto: row.userPhoto || '',
      type: row.type || '',
      description: row.description || '',
      photoURLs: row.photoURLs || (row.imageBase64 ? [row.imageBase64] : []),
      lat: row.lat || 0,
      lng: row.lng || 0,
      address: row.address || '',
      status: normalizeViolationStatus(row.status),
      upvotes: row.upvotes || 0,
      createdAt: toTimestamp(row.createdAt),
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
  status: 'pending' | 'processing' | 'approved' | 'rejected'
): Promise<void> {
  await updateDoc(doc(db, 'violations', violationId), { status });
}

export async function deleteViolation(violationId: string): Promise<void> {
  await deleteDoc(doc(db, 'violations', violationId));
}

export async function awardPointsForViolation(userId: string): Promise<void> {
  await addPoints(
    userId,
    POINTS.VIOLATION_APPROVED_BONUS,
    'Vi phạm được xác nhận',
    'violation_bonus',
    'confirmed'
  );
}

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

  const scansQuery = query(scansRef, ...constraints);
  const snapshot = await getDocs(scansQuery);

  const data: ScanData[] = snapshot.docs.map((docSnap) => {
    const row = docSnap.data();
    const pathParts = docSnap.ref.path.split('/');
    const userId = pathParts.length >= 2 ? pathParts[1] : '';

    return {
      id: docSnap.id,
      wasteType: row.wasteType || '',
      category: row.category || 'general',
      confidence: row.confidence || 0,
      binColor: row.binColor || '',
      estimatedWeightKg: row.estimatedWeightKg || 0,
      co2SavedKg: row.co2SavedKg || 0,
      timestamp: row.timestamp || 0,
      imageDataUrl: row.imageDataUrl || '',
      isBulky: row.isBulky || false,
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

export async function getGlobalStats(): Promise<GlobalStats> {
  const usersSnap = await getCountFromServer(collection(db, 'users'));
  const totalUsers = usersSnap.data().count;

  const violationsSnap = await getCountFromServer(collection(db, 'violations'));
  const totalViolations = violationsSnap.data().count;

  const usersQuery = await getDocs(collection(db, 'users'));
  let totalCO2Saved = 0;
  let totalPoints = 0;
  let totalScans = 0;

  usersQuery.forEach((docSnap) => {
    const row = docSnap.data();
    totalCO2Saved += row.totalCO2Saved || 0;
    totalPoints += row.totalPoints || 0;
    totalScans += row.totalScans || 0;
  });

  return {
    totalUsers,
    totalCO2Saved,
    totalPoints,
    totalViolations,
    totalScans,
  };
}

export async function getCategoryDistribution(): Promise<CategoryStat[]> {
  const scansRef = collectionGroup(db, 'scanHistory');
  const scansQuery = query(scansRef, orderBy('timestamp', 'desc'), limit(500));
  const snapshot = await getDocs(scansQuery);

  const counts: Record<string, number> = {};
  snapshot.forEach((docSnap) => {
    const category = docSnap.data().category || 'general';
    counts[category] = (counts[category] || 0) + 1;
  });

  return Object.entries(counts).map(([category, count]) => ({
    category: category as WasteCategory,
    count,
  }));
}

export async function getDailyScanStats(days = 7): Promise<DailyStat[]> {
  const now = Date.now();
  const startTime = now - days * 24 * 60 * 60 * 1000;

  const scansRef = collectionGroup(db, 'scanHistory');
  const scansQuery = query(
    scansRef,
    where('timestamp', '>=', startTime),
    orderBy('timestamp', 'desc')
  );
  const snapshot = await getDocs(scansQuery);

  const dailyCounts: Record<string, number> = {};

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000);
    const key = `${date.getDate()}/${date.getMonth() + 1}`;
    dailyCounts[key] = 0;
  }

  snapshot.forEach((docSnap) => {
    const timestamp = docSnap.data().timestamp;
    if (typeof timestamp !== 'number') return;
    const date = new Date(timestamp);
    const key = `${date.getDate()}/${date.getMonth() + 1}`;
    if (key in dailyCounts) {
      dailyCounts[key] += 1;
    }
  });

  return Object.entries(dailyCounts).map(([date, count]) => ({ date, count }));
}

export async function getUserGrowthStats(months = 6): Promise<MonthlyStat[]> {
  const usersRef = collection(db, 'users');
  const usersQuery = query(usersRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(usersQuery);

  const now = new Date();
  const monthlyCounts: Record<string, number> = {};

  for (let i = months - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getMonth() + 1}/${date.getFullYear()}`;
    monthlyCounts[key] = 0;
  }

  snapshot.forEach((docSnap) => {
    const createdAt = toTimestamp(docSnap.data().createdAt);
    const date = new Date(createdAt);
    const key = `${date.getMonth() + 1}/${date.getFullYear()}`;
    if (key in monthlyCounts) {
      monthlyCounts[key] += 1;
    }
  });

  return Object.entries(monthlyCounts).map(([month, count]) => ({ month, count }));
}

// ===================== LEADERBOARD FOR ADMIN =====================

export interface AdminLeaderboardEntry {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  totalPoints: number;
  totalScans: number;
  currentStreak: number;
  totalCO2Saved: number;
  tierKey: string;
  tierName: string;
}

export async function getLeaderboardForAdmin(
  sortBy: 'totalPoints' | 'totalScans' | 'totalCO2Saved' = 'totalPoints',
  limitCount = 50
): Promise<AdminLeaderboardEntry[]> {
  const usersRef = collection(db, 'users');
  const usersQuery = query(usersRef, orderBy(sortBy, 'desc'), limit(limitCount));
  const snapshot = await getDocs(usersQuery);

  return snapshot.docs.map((docSnap) => {
    const row = docSnap.data();
    const totalPoints = row.totalPoints || 0;
    const tier = getCurrentTier(totalPoints);
    return {
      uid: docSnap.id,
      displayName: row.displayName || 'Ẩn danh',
      email: row.email || '',
      photoURL: row.photoURL || '',
      totalPoints,
      totalScans: row.totalScans || 0,
      currentStreak: row.currentStreak || 0,
      totalCO2Saved: row.totalCO2Saved || 0,
      tierKey: tier.key,
      tierName: tier.name,
    };
  });
}

// ===================== BADGE DISTRIBUTION =====================

export interface BadgeDistribution {
  tierKey: string;
  tierName: string;
  count: number;
  minPoints: number;
}

export async function getBadgeDistribution(): Promise<BadgeDistribution[]> {
  const usersRef = collection(db, 'users');
  const snapshot = await getDocs(usersRef);

  const tierCounts: Record<string, number> = {};
  POINT_TIERS.forEach((t) => {
    tierCounts[t.key] = 0;
  });

  snapshot.forEach((docSnap) => {
    const points = docSnap.data().totalPoints || 0;
    const tier = getCurrentTier(points);
    tierCounts[tier.key] = (tierCounts[tier.key] || 0) + 1;
  });

  return POINT_TIERS.map((t) => ({
    tierKey: t.key,
    tierName: t.name,
    count: tierCounts[t.key] || 0,
    minPoints: t.minPoints,
  }));
}

// ===================== MIGRATE BASE64 → STORAGE =====================

export interface MigrationResult {
  total: number;
  migrated: number;
  errors: number;
}

export async function migrateBase64ImagesToStorage(): Promise<MigrationResult> {
  const scansRef = collectionGroup(db, 'scanHistory');
  const scansQuery = query(scansRef, orderBy('timestamp', 'desc'), limit(500));
  const snapshot = await getDocs(scansQuery);

  const result: MigrationResult = { total: 0, migrated: 0, errors: 0 };

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const imageDataUrl = data.imageDataUrl || '';

    // Skip if already a URL (not base64)
    if (!imageDataUrl.startsWith('data:')) continue;
    result.total++;

    try {
      // Extract uid from path: users/{uid}/scanHistory/{scanId}
      const pathParts = docSnap.ref.path.split('/');
      const uid = pathParts[1];
      const scanId = docSnap.id;

      // Upload to Storage
      const storageRef = ref(storage, `users/${uid}/scans/${scanId}.jpg`);
      const base64Data = imageDataUrl.split(',')[1];
      const contentType = imageDataUrl.match(/data:(image\/\w+);/)?.[1] || 'image/jpeg';
      await uploadString(storageRef, base64Data, 'base64', { contentType });
      const downloadURL = await getDownloadURL(storageRef);

      // Update Firestore document with new URL
      await updateDoc(docSnap.ref, { imageDataUrl: downloadURL });
      result.migrated++;
    } catch (err) {
      console.error(`Failed to migrate scan ${docSnap.id}:`, err);
      result.errors++;
    }
  }

  return result;
}
