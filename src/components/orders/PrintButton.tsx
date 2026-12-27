"use client";

import { Printer } from "lucide-react";

/** دکمه چاپ فاکتور */
export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline print:hidden">
      <Printer className="h-4 w-4" />
      چاپ فاکتور
    </button>
  );
}
