import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EXIT IQ — Collateral Valuation Engine",
  description: "AI-powered property collateral valuation and resale liquidity intelligence engine for lenders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-zinc-950 text-zinc-100">
        {/* Ambient background glow */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-600/[0.04] blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-600/[0.03] blur-[120px]" />
        </div>
        {children}
      </body>
    </html>
  );
}
