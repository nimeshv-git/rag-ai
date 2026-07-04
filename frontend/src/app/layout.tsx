import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Neo Rag v1.0',
  description:
    'Enterprise Knowledge Base Management and Vector Search Chat Playground - Developed by Nimesh Venugopal',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased bg-zinc-950">
      <body
        className={`${geistSans.variable} ${geistMono.variable} h-screen flex text-zinc-100 overflow-hidden`}
      >
        <Sidebar />
        <main className="flex-1 flex flex-col h-screen overflow-hidden bg-zinc-950">
          {children}
        </main>
      </body>
    </html>
  );
}
