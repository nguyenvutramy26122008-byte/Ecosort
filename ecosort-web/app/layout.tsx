import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import MobileContainer from "@/components/layout/MobileContainer";
import BottomNav from "@/components/layout/BottomNav";
import PointsToast from "@/components/ui/PointsToast";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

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
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#22C55E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={geist.variable}>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className="min-h-full bg-gray-100">
        {/* Skip to main content link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-green-500 focus:text-white focus:rounded-lg focus:font-semibold"
        >
          Chuyển đến nội dung chính
        </a>
        <MobileContainer>
          <div className="flex-1 flex flex-col min-h-0">
            <main id="main-content" className="flex-1 overflow-y-auto pb-20">
              {children}
            </main>
          </div>
          <BottomNav />
          <PointsToast />
        </MobileContainer>
      </body>
    </html>
  );
}
