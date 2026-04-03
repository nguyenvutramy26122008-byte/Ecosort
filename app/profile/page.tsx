import TopBar from '@/components/layout/TopBar';
import ComingSoon from '@/components/ui/ComingSoon';

export default function ProfilePage() {
  return (
    <>
      <TopBar title="Hồ sơ" />
      <ComingSoon
        icon="👤"
        title="Hồ sơ"
        description="Quản lý thông tin cá nhân, lịch sử quét rác, và cài đặt ứng dụng EcoSort."
      />
    </>
  );
}
