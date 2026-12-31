'use client';

import Link from 'next/link';

/** Веде в каталог або кошик і запам'ятовує (до закриття вкладки), що в оформленні треба одразу вибрати «Дропшипінг» */
export default function DropOrderLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        try {
          sessionStorage.setItem('ms_drop', '1');
        } catch {
          // приватний режим — вибере спосіб вручну
        }
      }}
    >
      {children}
    </Link>
  );
}
