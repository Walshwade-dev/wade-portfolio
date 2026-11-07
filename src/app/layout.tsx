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
  title: "Walshwade Chokwe | Systems Architect & Full-Stack AI Engineer",
  description:
    "Interactive Engineering Command Center & Digital Twin OS of Walshwade Chokwe. Showcasing deterministic AI gateways, Cisco Netmiko VLAN automation, 3D weighbridge crystal prism analytics, and enterprise platforms.",
  keywords: [
    "Walshwade Chokwe",
    "Systems Architect",
    "Full-Stack Developer",
    "AI Systems Engineer",
    "Network Engineer",
    "Omarchy Linux",
    "Three.js",
    "Next.js",
    "FastAPI",
    "Cisco Netmiko",
  ],
  authors: [{ name: "Walshwade Chokwe", url: "https://github.com/Walshwade-dev" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
