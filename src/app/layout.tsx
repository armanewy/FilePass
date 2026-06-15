import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, ShieldCheck } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "FilePass",
  description: "Stripe-powered paid file delivery."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="page-shell">
          <header className="app-header">
            <nav className="app-nav" aria-label="Main navigation">
              <Link className="brand" href="/">
                <span className="brand-mark">
                  <Boxes size={18} aria-hidden="true" />
                </span>
                <span>FilePass</span>
              </Link>
              <div className="nav-links">
                <Link href="/">Dashboard</Link>
                <Link href="/setup/stripe">Stripe setup</Link>
                <Link href="/admin">Admin</Link>
                <span className="badge live">
                  <ShieldCheck size={14} aria-hidden="true" />
                  Pilot
                </span>
              </div>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
