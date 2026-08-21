import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { terminosContent } from '@/content/legal/terminos';

export const metadata: Metadata = {
  title: terminosContent.title,
};

export default function TerminosPage() {
  return <LegalPageLayout content={terminosContent} />;
}
