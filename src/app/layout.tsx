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
  title: "Walshwade Chokwe Kihohia | Software & Systems Engineer",
  description:
    "Engineering portfolio and case studies of Walshwade Chokwe Kihohia — Python/FastAPI, TypeScript/Next.js, PostgreSQL, Safaricom M-Pesa Daraja, Cisco/Sophos NetOps automation, and zero-trust AI guardrails.",
  keywords: [
    "Walshwade Chokwe Kihohia",
    "Software Engineer Kenya",
    "Full-Stack Engineer",
    "Python FastAPI",
    "TypeScript Next.js",
    "PostgreSQL",
    "M-Pesa Daraja",
    "Network Engineer",
    "Cisco Netmiko",
    "MCP Server",
  ],
  authors: [{ name: "Walshwade Chokwe Kihohia", url: "https://github.com/Walshwade-dev" }],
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
