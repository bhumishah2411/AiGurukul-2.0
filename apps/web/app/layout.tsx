import type { Metadata, Viewport } from 'next';
import {
  Cinzel,
  Mulish,
  Playfair_Display,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
  Noto_Serif_Devanagari,
  Noto_Sans_Devanagari,
  Noto_Serif_Gujarati,
  Noto_Sans_Gujarati,
} from 'next/font/google';
import '../styles/globals.css';
import { GlobalNavbar } from '../components/GlobalNavbar';
import { GlobalFooter } from '../components/GlobalFooter';
import { AppTelemetryAndFeedback } from '../components/AppTelemetryAndFeedback';
import { AuthGate } from '../components/AuthGate';
import { SunlitBackground } from '../components/SunlitBackground';
import { LanguageProvider } from '../lib/language';
import { PwaProvider } from '../components/PwaSupport';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-cinzel',
});

const mulish = Mulish({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mulish',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-playfair',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-plex-mono',
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-serif-devanagari',
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-devanagari',
});

const notoSerifGujarati = Noto_Serif_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-serif-gujarati',
});

const notoSansGujarati = Noto_Sans_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-gujarati',
});

export const metadata: Metadata = {
  applicationName: 'AI Gurukul 2.0',
  title: 'AI Gurukul 2.0 – Ancient Wisdom for Modern Life',
  description:
    'Production-grade Vedic intelligence platform: AI Guidance, Ayurveda Diagnostics, Vedic Knowledge Graph, Sacred RAG, and Interactive Quizzes.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'AI Gurukul',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FAF6EC',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${mulish.variable} ${playfairDisplay.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable} ${notoSerifDevanagari.variable} ${notoSansDevanagari.variable} ${notoSerifGujarati.variable} ${notoSansGujarati.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('aigurukul_theme_v1')==='dark'){document.documentElement.setAttribute('data-theme','dark');}var l=localStorage.getItem('aigurukul_language_v1')||localStorage.getItem('aigurukul_quiz_language_v1');if(l==='hi'||l==='gu'||l==='en'){document.documentElement.lang=l;document.documentElement.setAttribute('data-lang',l);}}catch(e){}`,
          }}
        />
      </head>
      <body
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100dvh',
          width: '100%',
          maxWidth: '100%',
          overflowX: 'clip',
          position: 'relative',
        }}
        suppressHydrationWarning
      >
        <LanguageProvider>
          <PwaProvider>
            <SunlitBackground />
            <GlobalNavbar />
            <AuthGate>
              <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {children}
              </main>
            </AuthGate>
            <GlobalFooter />
            <AppTelemetryAndFeedback />
          </PwaProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
