import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Insta Chat',
  description: 'تطبيق تواصل ودردشة بين الأصدقاء',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, background: '#0b0b0c', color: '#f5f5f7', fontFamily: 'sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
