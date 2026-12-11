'use client';

import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-ghost print:hidden">
      <Printer className="h-5 w-5" />
      Друк з фото
    </button>
  );
}
