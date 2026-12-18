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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "Walshwade K. | Software & Systems Engineer",
  description:
    "Concise engineering highlights of Walshwade K. — full-stack software engineering, FinTech integrations, network automation, and security-first systems. CVs and private demos available on request.",
  keywords: [
    "Walshwade K.",
    "Software Engineer",
    "Systems Engineer",
    "Full-Stack Engineer",
    "Python FastAPI",
    "TypeScript Next.js",
    "PostgreSQL",
    "FinTech Systems",
    "Network Automation",
    "AI Security",
  ],
  authors: [{ name: "Walshwade K." }],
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
      <body className="min-h-full flex flex-col bg-brand-black text-brand-white selection:bg-brand-cyan selection:text-brand-black">
        {children}
      </body>
    </html>
  );
}
