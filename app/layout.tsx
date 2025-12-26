import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Using Inter as requested/planned
import "./globals.css";
import { Header } from "@/components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Professional Storyboard Tool",
  description: "Create and export professional storyboards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <Header />
        <main className="container" style={{ paddingBottom: 'var(--space-8)' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
