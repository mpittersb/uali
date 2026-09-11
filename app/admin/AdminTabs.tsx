'use client';

import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/admin', label: 'Generar demo' },
  { href: '/admin/clinicas', label: 'Buscador de clínicas' },
] as const;

export function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 border-b border-ink/10">
      {TABS.map((tab) => {
        const isActive = tab.href === '/admin' ? pathname === '/admin' : pathname.startsWith(tab.href);
        return (
          <a
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={`px-4 py-3 text-body-sm font-medium transition-colors ${
              isActive ? 'border-b-2 border-jade text-ink' : 'text-slate hover:text-ink'
            }`}
          >
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}
