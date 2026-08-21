import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { cookiesContent } from '@/content/legal/cookies';

export const metadata: Metadata = {
  title: cookiesContent.title,
};

export default function CookiesPage() {
  return <LegalPageLayout content={cookiesContent} />;
}
