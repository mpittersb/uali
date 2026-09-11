import { AdminTabs } from './AdminTabs';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1600px] px-4 pt-8">
      <AdminTabs />
      {children}
    </div>
  );
}
