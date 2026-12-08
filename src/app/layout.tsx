// src/app/layout.tsx
import type { Metadata } from 'next';
import {
  Space_Grotesk,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Caveat,
} from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FloatingSocials } from '@/components/FloatingSocials';
import { getSession } from '@/lib/auth';

const spaceGrotesk = Space_Grotesk({
  variable: '--font-display',
  subsets: ['latin'],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

const caveat = Caveat({
  variable: '--font-hand',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Event.updates | Chennai Events, Pop-Ups & Stall Bookings',
  description:
    'Event.updates organizes vibrant events and curates stall spaces across colleges, gated apartments, tech parks, and weekend markets in Chennai.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jakartaSans.variable} ${jetbrainsMono.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F6F7FB] text-[#0B1F5B] font-sans selection:bg-[#D6A63A] selection:text-[#FFFFFF]">
        <Navbar initialSession={session} />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingSocials />
      </body>
    </html>
  );
}
