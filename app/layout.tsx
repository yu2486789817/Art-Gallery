import React from 'react';
import type { Metadata } from 'next';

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
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com/css2?family=Spline+Sans:wght@300;400;500;600;700&family=Noto+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{
          __html: `
            tailwind.config = {
              darkMode: "class",
              theme: {
                extend: {
                  colors: {
                    "primary": "#7f13ec",
                    "background-light": "#f7f6f8",
                    "background-dark": "#191022",
                    "surface-dark": "#2a2235",
                    "surface-dark-lighter": "#352b42",
                    "border-dark": "#473b54",
                    "text-secondary": "#ab9db9"
                  },
                  fontFamily: {
                    "display": ["Spline Sans", "sans-serif"],
                    "body": ["Noto Sans", "sans-serif"],
                  },
                  animation: {
                    'spin-slow': 'spin 3s linear infinite',
                    'appear-bounce': 'appearBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
                  },
                  keyframes: {
                    appearBounce: {
                      '0%': { opacity: '0', transform: 'scale(0.9) translateY(20px)' },
                      '100%': { opacity: '0.6', transform: 'scale(1) translateY(0)' },
                    }
                  }
                },
              },
            }
          `
        }} />
        <style dangerouslySetInnerHTML={{
            __html: `
              ::-webkit-scrollbar { width: 8px; height: 8px; }
              ::-webkit-scrollbar-track { background: #191022; }
              ::-webkit-scrollbar-thumb { background: #473b54; border-radius: 4px; }
              ::-webkit-scrollbar-thumb:hover { background: #605070; }
              .no-scrollbar::-webkit-scrollbar { display: none; }
              .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
              .mask-linear-fade { mask-image: linear-gradient(to right, black 85%, transparent 100%); }
              .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
              .fill-1 { font-variation-settings: 'FILL' 1 !important; }
            `
        }} />
      </head>
      <body className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display antialiased selection:bg-primary selection:text-white min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}