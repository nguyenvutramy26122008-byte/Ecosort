import type { Metadata, Viewport } from "next";
import "./globals.css";
import MobileContainer from "@/components/layout/MobileContainer";
import BottomNav from "@/components/layout/BottomNav";

export const metadata: Metadata = {
  title: "EcoSort - Phân loại rác thải",
  description: "Phân loại rác thải thông minh bằng AI. Hướng dẫn xử lý đúng cách và lan tỏa ý thức bảo vệ môi trường.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "EcoSort",
  },
  applicationName: "EcoSort",
  keywords: ["garbage", "waste", "classification", "AI", "Vietnam", "Haiphong", "environment"],
  icons: {
    icon: "https://doantruong.chuyennguyentrai.edu.vn/wp-content/uploads/2026/04/EcoSort-logo.jpg",
    apple: "https://doantruong.chuyennguyentrai.edu.vn/wp-content/uploads/2026/04/EcoSort-logo.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#22C55E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="icon" href="https://doantruong.chuyennguyentrai.edu.vn/wp-content/uploads/2026/04/EcoSort-logo.jpg" type="image/jpeg" />
        <link rel="apple-touch-icon" href="https://doantruong.chuyennguyentrai.edu.vn/wp-content/uploads/2026/04/EcoSort-logo.jpg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="min-h-full bg-gray-100">
        <MobileContainer>
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto pb-20">
              {children}
            </div>
          </div>
          <BottomNav />
        </MobileContainer>
      </body>
    </html>
  );
}
