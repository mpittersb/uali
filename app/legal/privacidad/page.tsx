import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { privacidadContent } from '@/content/legal/privacidad';

export const metadata: Metadata = {
  title: privacidadContent.title,
};

export default function PrivacidadPage() {
  return <LegalPageLayout content={privacidadContent} />;
}
