'use client';

import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary print:hidden">
      <Printer className="h-5 w-5" />
      Зберегти PDF / Друк
    </button>
  );
}
