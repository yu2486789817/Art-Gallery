import React from 'react';
import type { Metadata } from 'next';
import './globals.css';

// Material Symbols' stylesheet also sets `.material-symbols-outlined { font-size: 24px; ... }`.
// As a plain <link> it would be unlayered and beat Tailwind's (layered) text-* utilities, so
// every icon would be stuck at 24px. Importing it into the base layer lets size classes win.
// (An @import in globals.css is dropped by the build, hence the inline style.)
const ICON_FONT_CSS =
  "@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap') layer(base);";

export const metadata: Metadata = {
  title: 'ArtVault - AI Gallery',
  description: 'A personal AI art gallery manager',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com/css2?family=Spline+Sans:wght@300;400;500;600;700&family=Noto+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: ICON_FONT_CSS }} />
      </head>
      <body className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display antialiased selection:bg-primary selection:text-white min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
