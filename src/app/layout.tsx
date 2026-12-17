import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ویراستار و توکن‌شمار فارسی",
  description: "اصلاح متن فارسی و شمارش توکن به‌صورت کامل در مرورگر",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}