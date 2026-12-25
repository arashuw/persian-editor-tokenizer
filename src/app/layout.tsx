import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ویراستار و توکن‌شمار فارسی | استانداردسازی متن و تخمین توکن",
  description:
    "ویراستار آنلاین و آفلاین فارسی برای استانداردسازی حروف، ارقام، نیم‌فاصله (ZWNJ) و فاصله‌گذاری، همراه با نمایش تفاوت تغییرات و تخمین زنده توکن در مدل‌های زبانی Gemini، GPT-4o و Claude.",
  applicationName: "ویراستار و توکن‌شمار فارسی",
  keywords: [
    "ویراستار فارسی",
    "استانداردسازی متن فارسی",
    "نیم‌فاصله",
    "ZWNJ",
    "توکن‌شمار فارسی",
    "تخمین توکن",
    "Persian Normalizer",
    "Persian Tokenizer",
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "ویراستار و توکن‌شمار فارسی",
    title: "ویراستار و توکن‌شمار فارسی",
    description:
      "استانداردسازی هوشمند متن فارسی (حروف، ارقام، نیم‌فاصله و علائم)، نمای تفاوت تغییرات و مقایسه تخمین توکن در مدل‌های زبانی — کاملاً سمت کلاینت و بدون ارسال داده به سرور.",
  },
  twitter: {
    card: "summary",
    title: "ویراستار و توکن‌شمار فارسی",
    description:
      "استانداردسازی متن فارسی، نمایش تفاوت تغییرات و تخمین زنده توکن برای Gemini، GPT-4o و Claude.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}