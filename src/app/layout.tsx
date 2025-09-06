import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { EntitiesProvider } from "@/context/EntitiesProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ClearInsights",
  description: "Executive dashboard for analyzing business KPIs with AI-powered insights",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <EntitiesProvider>{children}</EntitiesProvider>
      </body>
    </html>
  );
} 