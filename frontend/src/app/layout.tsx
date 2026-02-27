import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Web3Provider from "@/components/Web3Provider";
import DoodleBackground from "@/components/DoodleBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DEX - Decentralized Exchange",
  description: "A decentralized exchange for trading ERC-20 tokens",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script
          src="https://cdn.jsdelivr.net/npm/web3@1.10.0/dist/web3.min.js"
          strategy="beforeInteractive"
        />
        <DoodleBackground />
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
