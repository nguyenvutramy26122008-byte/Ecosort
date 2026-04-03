import TopBar from '@/components/layout/TopBar';
import ComingSoon from '@/components/ui/ComingSoon';

export default function RewardsPage() {
  return (
    <>
      <TopBar title="Phần thưởng" />
      <ComingSoon
        icon="🎁"
        title="Phần thưởng"
        description="Điểm thưởng và voucher khi phân loại rác đúng cách. Theo dõi thành tích và nhận quà từ các đối tác của EcoSort."
      />
    </>
  );
}
