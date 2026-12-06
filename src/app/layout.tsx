import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppLayoutProviders } from "@/components/app-layout-providers";
import "./globals.css";

export const runtime = "edge";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pasta Everyday",
  description: "Global pasta codex — cook, collect, unlock.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppLayoutProviders>{children}</AppLayoutProviders>
      </body>
    </html>
  );
}