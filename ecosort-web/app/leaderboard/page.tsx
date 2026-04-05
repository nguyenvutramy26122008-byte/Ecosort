import TopBar from '@/components/layout/TopBar';
import ComingSoon from '@/components/ui/ComingSoon';

export default function LeaderboardPage() {
  return (
    <>
      <TopBar title="Bảng xếp hạng" />
      <ComingSoon
        icon="🏆"
        title="Bảng xếp hạng"
        description="Xếp hạng người dùng EcoSort với thành tích phân loại rác. Cạnh tranh lành mạnh và lan tỏa ý thức bảo vệ môi trường."
      />
    </>
  );
}
