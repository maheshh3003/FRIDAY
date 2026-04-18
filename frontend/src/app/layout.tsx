import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

import Background from "@/components/ui/Background";

export const metadata: Metadata = {
  title: "Personal OPs Agent",
  description: "Chief of Staff background dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${outfit.variable} font-sans antialiased min-h-screen relative bg-[#0a0510]`}>
        <Background />
        
        <div className="relative z-10 max-w-6xl mx-auto p-6 pt-12">
          <header className="mb-12 flex items-center justify-between">
            
            {/* Logo linked to Dashboard */}
            <Link href="/" className="flex items-center gap-2 group hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400/20 to-pink-400/20 border border-pink-500/20 flex items-center justify-center backdrop-blur-md transition-shadow duration-300 group-hover:shadow-[0_0_15px_rgba(244,114,182,0.4)]">
                <div className="w-3 h-3 rounded-full bg-pink-400/80 shadow-[0_0_10px_rgba(244,114,182,0.8)]"></div>
              </div>
              <span className="text-xl font-medium tracking-[0.2em] text-white/90 uppercase">
                E.D.I.<span className="font-medium text-pink-300">T.H.</span>
              </span>
            </Link>

            {/* Main Navigation */}
            <nav className="hidden md:flex items-center space-x-10">
              <Link href="/" className="text-xs font-medium tracking-widest uppercase text-purple-100/90 hover:text-pink-300 transition-colors drop-shadow-[0_0_5px_rgba(233,213,255,0.1)] hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.5)]">
                Dashboard
              </Link>
              <Link href="/forms" className="text-xs font-medium tracking-widest uppercase text-purple-100/90 hover:text-pink-300 transition-colors drop-shadow-[0_0_5px_rgba(233,213,255,0.1)] hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.5)]">
                Form Assist
              </Link>
              <Link href="/onboarding" className="text-xs font-medium tracking-widest uppercase text-purple-100/90 hover:text-pink-300 transition-colors drop-shadow-[0_0_5px_rgba(233,213,255,0.1)] hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.5)]">
                Vault Profile
              </Link>
              <Link href="/audit" className="text-xs font-medium tracking-widest uppercase text-purple-100/90 hover:text-pink-300 transition-colors drop-shadow-[0_0_5px_rgba(233,213,255,0.1)] hover:drop-shadow-[0_0_10px_rgba(244,114,182,0.5)]">
                Audit Log
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <span className="text-[10px] tracking-widest uppercase text-purple-100/90 border border-purple-500/20 px-3 py-1.5 rounded-full bg-purple-500/5 backdrop-blur-md">
              System Active
              </span>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
