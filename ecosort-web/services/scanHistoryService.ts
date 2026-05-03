import { WasteAnalysisResult } from './geminiService';
import { WasteCategory } from '../constants/wasteCategories';
import { auth, db, storage } from './firebaseConfig';
import { doc, setDoc, writeBatch, increment, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import { getPublicProfileRef } from './publicProfileService';
import { POINTS, registerScanReward } from './pointsService';

const STORAGE_KEY = 'ecosort_scan_history';
const MAX_ITEMS = 200;

/**
 * CO2 factors by category (kg CO2 saved per kg of waste)
 * Based on EPA emission factors for recycling vs landfilling
 */
export const CO2_FACTORS: Record<WasteCategory, number> = {
  recyclable: 0.75,
  organic: 0.15,
  general: 0.03,
  hazardous: 0.30,
  electronic: 6.00,
  medical: 0.45,
};

/**
 * Estimated weights by category (kg per scan item)
 * More realistic per-category weights based on typical waste items
 */
export const ESTIMATED_WEIGHTS: Record<WasteCategory, number> = {
  recyclable: 0.3,  // e.g., plastic bottle, can
  organic: 0.4,     // e.g., food waste, fruit peel
  general: 0.5,     // e.g., mixed waste bag
  hazardous: 0.2,   // e.g., battery, small item
  electronic: 2.0,  // e.g., phone, small device
  medical: 0.1,     // e.g., syringe, bandage, test kit
};

/**
 * Calculate impact with bulky multiplier.
 * Bulky items are ~5x heavier than normal items of the same category.
 */
export function calculateImpact(category: WasteCategory, isBulky: boolean) {
  const baseWeight = ESTIMATED_WEIGHTS[category] ?? 0.5;
  const finalWeight = isBulky ? baseWeight * 5 : baseWeight;
  return {
    weightKg: finalWeight,
    co2SavedKg: finalWeight * (CO2_FACTORS[category] ?? 0.03),
  };
}

export interface ScanHistoryItem {
  id: string;
  imageDataUrl: string; // Firebase Storage URL or base64 fallback
  wasteType: string;
  category: WasteCategory;
  confidence: number;
  binColor: string;
  binInstruction: string;
  timestamp: number; // Unix timestamp ms
  estimatedWeightKg: number;
  co2SavedKg: number;
  isBulky?: boolean;
  estimatedSize?: 'small' | 'medium' | 'large';
  // Gemini extended fields
  handling_steps?: string[];
  recycle_tips?: string;
  environmental_impact?: string;
  examples?: string[];
}

/**
 * Migrate legacy 'bulky' category to 'general' + isBulky flag
 */
function migrateOldData(item: ScanHistoryItem): ScanHistoryItem {
  if ((item.category as string) === 'bulky') {
    return {
      ...item,
      category: 'general' as WasteCategory,
      isBulky: true,
    };
  }
  return item;
}

/**
 * Generate unique ID
 */
function generateId(): string {
  return `scan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Type guard to validate ScanHistoryItem has required fields
 */
function isValidScanHistoryItem(item: unknown): item is ScanHistoryItem {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.imageDataUrl === 'string' &&
    typeof obj.wasteType === 'string' &&
    typeof obj.category === 'string' &&
    typeof obj.confidence === 'number' &&
    typeof obj.binColor === 'string' &&
    typeof obj.binInstruction === 'string' &&
    typeof obj.timestamp === 'number' &&
    typeof obj.estimatedWeightKg === 'number' &&
    typeof obj.co2SavedKg === 'number'
  );
}

/**
 * Get all scan history items from localStorage with runtime validation
 */
export function getLocalScanHistory(): ScanHistoryItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      console.error('Invalid scan history: expected array');
      return [];
    }
    return parsed.filter(isValidScanHistoryItem).map(migrateOldData);
  } catch (error) {
    console.error('Failed to read scan history from localStorage:', error);
    return [];
  }
}

export function getScanHistory(): ScanHistoryItem[] {
  return getLocalScanHistory();
}

export function clearLocalScanHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export async function loadScanHistory(): Promise<ScanHistoryItem[]> {
  const user = auth.currentUser;
  const localHistory = getLocalScanHistory();

  if (!user || user.isAnonymous) {
    return localHistory;
  }

  try {
    const historyQuery = query(
      collection(db, 'users', user.uid, 'scanHistory'),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(historyQuery);
    const remoteHistory = snapshot.docs
      .map((docSnap) => {
        const raw = docSnap.data();
        const candidate = {
          ...raw,
          id: typeof raw.id === 'string' ? raw.id : docSnap.id,
        };
        return isValidScanHistoryItem(candidate) ? migrateOldData(candidate) : null;
      })
      .filter((item): item is ScanHistoryItem => item !== null);

    return remoteHistory;
  } catch (error) {
    console.error('Failed to load scan history from Firestore:', error);
    return [];
  }
}

export function getItemByWasteType(category: WasteCategory): ScanHistoryItem | undefined {
  const history = getLocalScanHistory();
  return history.find((item) => item.category === category);
}

export async function migrateLocalScansToFirestore(uid: string): Promise<void> {
  const localHistory = getLocalScanHistory();
  if (!localHistory.length) return;

  const existingSnapshot = await getDocs(collection(db, 'users', uid, 'scanHistory'));
  const existingIds = new Set(existingSnapshot.docs.map((docSnap) => docSnap.id));
  const itemsToMigrate = localHistory.filter((item) => !existingIds.has(item.id));

  if (itemsToMigrate.length === 0) {
    clearLocalScanHistory();
    return;
  }

  const batch = writeBatch(db);
  let totalCO2Saved = 0;

  for (const item of itemsToMigrate) {
    totalCO2Saved += item.co2SavedKg;
    const scanRef = doc(db, 'users', uid, 'scanHistory', item.id);
    batch.set(scanRef, item, { merge: true });
  }

  batch.set(
    doc(db, 'users', uid),
    {
      totalPoints: increment(itemsToMigrate.length * POINTS.SCAN_SUCCESS),
      totalScans: increment(itemsToMigrate.length),
      totalCO2Saved: increment(totalCO2Saved),
    },
    { merge: true }
  );
  batch.set(
    getPublicProfileRef(uid),
    {
      uid,
      totalPoints: increment(itemsToMigrate.length * POINTS.SCAN_SUCCESS),
      totalScans: increment(itemsToMigrate.length),
    },
    { merge: true }
  );

  await batch.commit();
  clearLocalScanHistory();
}/**
 * Upload a scan image to Firebase Storage (can be called in parallel with AI analysis).
 * Returns the download URL or null if upload fails or user is not logged in.
 */
export async function uploadScanImage(base64: string, imageDataUrl: string): Promise<string | null> {
  const user = auth.currentUser;
  if (!user || user.isAnonymous) return null;

  try {
    const id = `scan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const storageRef = ref(storage, `users/${user.uid}/scans/${id}.jpg`);
    const base64Data = imageDataUrl.startsWith('data:') ? imageDataUrl.split(',')[1] : base64;
    const contentType = imageDataUrl.match(/data:(image\/\w+);/)?.[1] || 'image/jpeg';
    await uploadString(storageRef, base64Data, 'base64', { contentType });
    return await getDownloadURL(storageRef);
  } catch (error) {
    console.error('Failed to pre-upload scan image:', error);
    return null;
  }
}

/**
 * Add a new scan item to history and save to Firebase if logged in.
 * Images are uploaded at ORIGINAL quality (no compression) to Firebase Storage.
 * Accepts optional pre-started upload promise for parallel upload.
 */
export async function addScanItem(
  result: WasteAnalysisResult,
  imageDataUrl: string,
  uploadPromise?: Promise<string | null> | null
): Promise<ScanHistoryItem | null> {
  if (!result.detected || !result.category || !result.bin_color) {
    return null;
  }

  try {
    // Calculate impact with bulky multiplier
    const isBulky = result.is_bulky || false;
    const impact = calculateImpact(result.category, isBulky);
    const id = generateId();

    const newItem: ScanHistoryItem = {
      id,
      imageDataUrl, // Keep original quality image
      wasteType: result.waste_type || 'Unknown',
      category: result.category,
      confidence: result.confidence || 0,
      binColor: result.bin_color,
      binInstruction: result.bin_instruction || '',
      timestamp: Date.now(),
      estimatedWeightKg: impact.weightKg,
      co2SavedKg: impact.co2SavedKg,
      isBulky,
      estimatedSize: result.estimated_size,
      handling_steps: result.handling_steps,
      recycle_tips: result.recycle_tips,
      environmental_impact: result.environmental_impact,
      examples: result.examples,
    };

    const user = auth.currentUser;
    
    // Sync to Firebase if user is logged in
    if (user && !user.isAnonymous) {
      try {
        // Use pre-uploaded image URL if available, otherwise upload now
        let downloadURL: string | null = null;
        if (uploadPromise) {
          downloadURL = await uploadPromise;
        }
        
        if (!downloadURL) {
          // Fallback: upload now if parallel upload wasn't started or failed
          const storageRef = ref(storage, `users/${user.uid}/scans/${id}.jpg`);
          const base64Data = imageDataUrl.split(',')[1];
          const contentType = imageDataUrl.match(/data:(image\/\w+);/)?.[1] || 'image/jpeg';
          await uploadString(storageRef, base64Data, 'base64', { contentType });
          downloadURL = await getDownloadURL(storageRef);
        }
        
        newItem.imageDataUrl = downloadURL; // Replace base64 with remote URL
        
        // Save to Firestore (only URL, not base64 — saves Firestore space)
        const docRef = doc(db, `users/${user.uid}/scanHistory/${id}`);
        await setDoc(docRef, newItem);
        
        await registerScanReward(user.uid, impact.co2SavedKg);

        // Authenticated user: Firebase is the sole source of truth
        return newItem;
        
      } catch (fbError) {
        console.error('Failed to sync scan item to Firebase:', fbError);
        // Fallback: save to local storage if Firebase fails
        return addItemWithQuotaManagement(newItem);
      }
    }

    // Anonymous/not logged in: save to local storage
    return addItemWithQuotaManagement(newItem);
  } catch (error) {
    console.error('Failed to add scan item:', error);
    return null;
  }
}

function addItemWithQuotaManagement(newItem: ScanHistoryItem): ScanHistoryItem | null {
  try {
    const history = getLocalScanHistory();
    history.unshift(newItem); // Add to beginning

    // Keep only MAX_ITEMS
    const trimmed = history.slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return newItem;
  } catch (error) {
    // Quota exceeded - try to free space
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      try {
        const history = getLocalScanHistory();
        // Delete 50 oldest items
        const trimmed = history.slice(50);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));

        // Retry: add newItem and save again
        trimmed.unshift(newItem);
        const finalTrimmed = trimmed.slice(0, MAX_ITEMS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(finalTrimmed));
        return newItem;
      } catch {
        console.error('Failed to add scan item after quota management');
        return null;
      }
    }
    console.error('Failed to add scan item:', error);
    return null;
  }
}

/**
 * Clear all scan history
 */
export async function clearScanHistory(): Promise<void> {
  try {
    const user = auth.currentUser;
    // Clear local storage
    clearLocalScanHistory();
    
    // Clear Firebase
    if (user && !user.isAnonymous) {
      // Note: A full deletion of a collection from a client is not recommended. 
      // But for small history, we can query and delete in chunks.
      // This implementation avoids complex batch deletes for simplicity, 
      // since users can just delete local data if they want to 'clear cache'.
      console.warn("Full clear requires server-side logic in Firestore, local cleared.");
    }
  } catch {
    console.error('Failed to clear scan history');
  }
}

/**
 * Delete specific scan items by IDs
 */
export async function deleteScanItems(ids: string[]): Promise<void> {
  try {
    const user = auth.currentUser;
    const history = getLocalScanHistory();
    const filtered = history.filter((item) => !ids.includes(item.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

    if (user && !user.isAnonymous) {
      const batchOp = writeBatch(db);
      for (const id of ids) {
        // Delete document from Firestore
        const docRef = doc(db, `users/${user.uid}/scanHistory/${id}`);
        batchOp.delete(docRef);
        // Attempt to delete thumbnail from Storage
        try {
          const imgRef = ref(storage, `users/${user.uid}/scans/${id}.jpg`);
          await deleteObject(imgRef);
        } catch (e) {
          console.warn("Could not delete image from storage:", e);
        }
      }
      await batchOp.commit();
    }
  } catch (error) {
    console.error('Failed to delete scan items:', error);
  }
}

/**
 * Get recent scan items
 */
export function getRecentScans(count: number = 5): ScanHistoryItem[] {
  const history = getLocalScanHistory();
  return history.slice(0, count);
}
