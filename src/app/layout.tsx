
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PrepWise | Learn, Practice, Improve",
    template: "%s | PrepWise",
  },
  description:
    "Prepare smarter with PrepWise. Practice aptitude, logical reasoning, verbal ability, and programming questions. Take mock tests and track your progress.",
  keywords: [
    "PrepWise",
    "aptitude preparation",
    "mock tests",
    "logical reasoning",
    "verbal ability",
    "programming questions",
    "interview preparation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
