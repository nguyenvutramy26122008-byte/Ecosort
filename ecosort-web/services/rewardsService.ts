import { db } from './firebaseConfig';
import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

export type RewardCategory = 'voucher' | 'merch' | 'plant' | 'lifestyle';
export type RewardStatus = 'pending' | 'fulfilled';

export interface RewardCatalogItem {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  details: string[];
  redemptionNote: string;
  pointsCost: number;
  color: string;
  imageSrc: string;
  category: RewardCategory;
  stock: number;
  maxPerOrder: number;
}

export interface RewardRedemptionRecord {
  id: string;
  rewardId: string;
  title: string;
  imageSrc: string;
  quantity: number;
  unitPoints: number;
  totalPointsSpent: number;
  status: RewardStatus;
  category: RewardCategory;
  createdAt: number;
}

export const REWARD_CATALOG: RewardCatalogItem[] = [
  {
    id: 'voucher-10k',
    title: 'Voucher xanh 10.000đ',
    shortDescription: 'Mã ưu đãi nhỏ để đổi nhanh sau vài ngày tích điểm.',
    description: 'Voucher điện tử dùng cho các chiến dịch đối tác hoặc ưu đãi nội bộ EcoSort.',
    details: [
      'Nhận mã voucher điện tử sau khi xác nhận đổi',
      'Phù hợp để người dùng có phần thưởng đầu tiên sớm',
      'Áp dụng linh hoạt cho đối tác đồ uống hoặc cửa hàng địa phương',
    ],
    redemptionNote: 'EcoSort sẽ liên hệ hoặc gửi mã trong giai đoạn vận hành thực tế.',
    pointsCost: 200,
    color: '#166534',
    imageSrc: '/rewards/voucher-eco.png',
    category: 'voucher',
    stock: 999,
    maxPerOrder: 5,
  },
  {
    id: 'desk-plant',
    title: 'Cây để bàn mini',
    shortDescription: 'Một chậu cây nhỏ hoặc kit gieo hạt cho góc học tập, làm việc.',
    description: 'Phần quà vật lý mang thông điệp sống xanh rõ nhất và tạo cảm xúc tốt sau khi đổi.',
    details: [
      'Bao gồm cây mini hoặc bộ hạt giống tùy đợt',
      'Có bao gói quà tặng EcoSort',
      'Thích hợp cho chiến dịch cộng đồng và trường học',
    ],
    redemptionNote: 'Quà vật lý cần xác nhận nhận hàng hoặc nhận trực tiếp.',
    pointsCost: 700,
    color: '#3B9B5D',
    imageSrc: '/rewards/desk-plant.png',
    category: 'plant',
    stock: 60,
    maxPerOrder: 2,
  },
  {
    id: 'tote-bag',
    title: 'Túi vải EcoSort',
    shortDescription: 'Túi canvas dùng hằng ngày, in visual EcoSort.',
    description: 'Merch chủ lực để thay túi nylon khi đi chợ, đi học hoặc mang đồ cá nhân.',
    details: [
      'Chất liệu canvas bền, dùng lại nhiều lần',
      'In logo EcoSort trên mặt trước',
      'Hợp cho cả quà cá nhân và mini-campaign',
    ],
    redemptionNote: 'Có thể giao hàng hoặc phát tại sự kiện cộng đồng.',
    pointsCost: 1000,
    color: '#7C3AED',
    imageSrc: '/rewards/tote-bag.png',
    category: 'merch',
    stock: 80,
    maxPerOrder: 2,
  },
  {
    id: 'water-bottle',
    title: 'Bình nước tái sử dụng',
    shortDescription: 'Bình nước giữ nhiệt cơ bản cho thói quen sống xanh mỗi ngày.',
    description: 'Phần thưởng có giá trị sử dụng cao, gắn trực tiếp với hành vi giảm nhựa dùng một lần.',
    details: [
      'Dung tích phù hợp mang đi học, đi làm',
      'Ưu tiên vật liệu bền và dễ vệ sinh',
      'Branding EcoSort trên thân bình',
    ],
    redemptionNote: 'Quà vật lý giá trị cao hơn nên cần xác nhận kỹ trước khi xuất.',
    pointsCost: 1500,
    color: '#0F766E',
    imageSrc: '/rewards/water-bottle.png',
    category: 'lifestyle',
    stock: 40,
    maxPerOrder: 1,
  },
  {
    id: 'lunch-box',
    title: 'Combo hộp cơm sống xanh',
    shortDescription: 'Hộp cơm và phụ kiện mang đi thay cho đồ dùng một lần.',
    description: 'Phần thưởng premium dành cho người dùng tích điểm đều, phù hợp thông điệp giảm rác thải hằng ngày.',
    details: [
      'Hộp cơm nhiều ngăn hoặc combo lunch box',
      'Dùng cho đi học, đi làm, picnic',
      'Khuyến khích thay thế hộp xốp và nhựa dùng một lần',
    ],
    redemptionNote: 'Số lượng giới hạn, ưu tiên xác nhận tồn kho trước khi giao.',
    pointsCost: 2200,
    color: '#B45309',
    imageSrc: '/rewards/lunch-box.png',
    category: 'lifestyle',
    stock: 24,
    maxPerOrder: 1,
  },
];

export function getRewardById(rewardId: string): RewardCatalogItem | undefined {
  return REWARD_CATALOG.find((reward) => reward.id === rewardId);
}

export function getMaxRedeemableCount(reward: RewardCatalogItem, points: number): number {
  return Math.max(
    0,
    Math.min(reward.maxPerOrder, reward.stock, Math.floor(points / reward.pointsCost))
  );
}

export function getRewardRedemptionsCollection(userId: string) {
  return collection(db, 'users', userId, 'rewardRedemptions');
}

export async function redeemReward(
  user: { uid: string; displayName?: string | null; photoURL?: string | null },
  rewardId: string,
  quantity: number
): Promise<{ remainingPoints: number }> {
  const reward = getRewardById(rewardId);
  if (!reward) {
    throw new Error('Phần quà không tồn tại.');
  }
  if (!user.uid) {
    throw new Error('Bạn cần đăng nhập để đổi quà.');
  }

  const normalizedQuantity = Math.max(1, Math.min(quantity, reward.maxPerOrder, reward.stock));
  const totalCost = reward.pointsCost * normalizedQuantity;
  const userRef = doc(db, 'users', user.uid);
  const publicProfileRef = doc(db, 'users', user.uid, 'public', 'profile');
  const redemptionRef = doc(getRewardRedemptionsCollection(user.uid));
  const pointsHistoryRef = doc(collection(db, 'users', user.uid, 'pointsHistory'));

  const result = await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) {
      throw new Error('Không tìm thấy hồ sơ điểm của bạn.');
    }

    const currentPoints = Number(userSnap.data().totalPoints || 0);
    if (currentPoints < totalCost) {
      throw new Error('Bạn chưa đủ điểm để đổi phần quà này.');
    }

    const remainingPoints = currentPoints - totalCost;
    const publicProfileSnap = await transaction.get(publicProfileRef);
    const publicProfileData = publicProfileSnap.exists() ? publicProfileSnap.data() : null;

    transaction.set(userRef, { totalPoints: remainingPoints }, { merge: true });
    transaction.set(
      publicProfileRef,
      {
        uid: user.uid,
        displayName: publicProfileData?.displayName || user.displayName || 'Ẩn danh',
        photoURL: publicProfileData?.photoURL || user.photoURL || '',
        totalPoints: Math.max(Number(publicProfileData?.totalPoints || currentPoints) - totalCost, 0),
        totalScans: Number(publicProfileData?.totalScans || userSnap.data().totalScans || 0),
      },
      { merge: true }
    );
    transaction.set(redemptionRef, {
      rewardId: reward.id,
      title: reward.title,
      imageSrc: reward.imageSrc,
      category: reward.category,
      quantity: normalizedQuantity,
      unitPoints: reward.pointsCost,
      totalPointsSpent: totalCost,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    transaction.set(pointsHistoryRef, {
      amount: -totalCost,
      reason: `Đổi quà: ${reward.title} x${normalizedQuantity}`,
      description: `Đổi quà: ${reward.title} x${normalizedQuantity}`,
      type: 'reward_redeem',
      status: 'confirmed',
      createdAt: serverTimestamp(),
    });

    return { remainingPoints };
  });

  if (typeof window !== 'undefined') {
    const key = 'ecosort_local_points';
    const current = parseInt(localStorage.getItem(key) || '0', 10);
    localStorage.setItem(key, String(Math.max(current - totalCost, 0)));
  }

  return result;
}
