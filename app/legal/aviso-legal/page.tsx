import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { avisoLegalContent } from '@/content/legal/aviso-legal';

export const metadata: Metadata = {
  title: avisoLegalContent.title,
};

export default function AvisoLegalPage() {
  return <LegalPageLayout content={avisoLegalContent} />;
}
