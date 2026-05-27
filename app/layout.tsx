import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "WorkSphere — AI-Powered Workspace Finder",
  description:
    "Discover the perfect workspace near you. Find cafes, libraries, and coworking spaces with real-time availability, routing, and AI-powered recommendations.",
  keywords: "workspace, coworking, cafe, library, remote work, productivity",
  openGraph: {
    title: "WorkSphere — AI-Powered Workspace Finder",
    description: "Discover the perfect workspace near you.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={inter.variable}>
        <body className="antialiased">{children}</body>
      </html>
    </ClerkProvider>
  );
}
