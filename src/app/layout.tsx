import type { Metadata } from 'next';
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google';

import './globals.css';

const displayFont = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display'
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono'
});

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Tinylink',
    template: '%s · Tinylink'
  },
  description: 'Tinylink is a free URL shortener with aliases, passwords, expiration, click limits, QR codes, and stats.',
  openGraph: {
    title: 'Tinylink',
    description: 'Short links with aliases, passwords, expiration, click limits, QR codes, and stats.',
    url: baseUrl,
    siteName: 'Tinylink',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tinylink',
    description: 'Short links with aliases, passwords, expiration, click limits, QR codes, and stats.'
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9842500677674596"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${displayFont.variable} ${monoFont.variable} bg-ink-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
