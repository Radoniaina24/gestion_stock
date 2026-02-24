import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StockProvider } from "@/context/StockContext";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StockPro - Gestion de Stock",
  description: "Application de gestion de stock complète",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <StockProvider>
          <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 flex flex-col overflow-hidden">
              {children}
            </main>
          </div>
        </StockProvider>
      </body>
    </html>
  );
}
