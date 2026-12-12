import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/theme-provider';

export const metadata: Metadata = {
  title: {
    default: 'NexusAI | Enterprise AI SaaS Analytics & Operations Dashboard',
    template: '%s | NexusAI',
  },
  description:
    'Production-ready AI-powered SaaS analytics platform featuring real-time streaming Generative AI insights, RBAC workspace management, and executive telemetry.',
  keywords: ['SaaS Dashboard', 'AI Analytics', 'Next.js', 'TypeScript', 'Generative AI'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
