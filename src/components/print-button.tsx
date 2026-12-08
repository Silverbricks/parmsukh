"use client";
import { useT } from "@/i18n/client";

export function PrintButton({ label }: { label?: string }) {
  const t = useT();
  return <button type="button" className="btn-outline no-print" onClick={() => window.print()}>{label ?? t("store.printPdf")}</button>;
}
