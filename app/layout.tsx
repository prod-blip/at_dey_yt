import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/spectral/latin-700.css";
import "@fontsource/spectral/latin-700-italic.css";
import "@fontsource-variable/dm-sans";
import { siteDescription, siteTitle } from "@/lib/resources";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: siteTitle, template: `%s | ${siteTitle}` },
  description: siteDescription,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="site-width header-inner">
            <Link href="/" className="wordmark">{siteTitle}<span aria-hidden="true">.</span></Link>
            <nav aria-label="Main navigation">
              <Link href="/#resources" className="header-link">Resources</Link>
            </nav>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="site-width footer-inner">
            <Link href="/" className="wordmark">{siteTitle}<span aria-hidden="true">.</span></Link>
            <p>AI, technology, and what I learn from building things.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
