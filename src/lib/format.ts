import type { Invoice } from "@/types/invoice";

export const CURRENCY_CONFIG = {
  code: "NGN",
  symbol: "₦",
  label: "NGN (₦)",
  locale: "en-NG",
};

const currencyFormatter = new Intl.NumberFormat(CURRENCY_CONFIG.locale, {
  style: "currency",
  currency: CURRENCY_CONFIG.code,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  return dateFormatter.format(new Date(year, month - 1, day));
}

export function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysISODate(baseDate: string, days: number): string {
  const [year, month, day] = baseDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isInvoiceOverdue(invoice: Pick<Invoice, "status" | "dueDate">, today = getTodayISODate()): boolean {
  if (invoice.status === "paid" || !invoice.dueDate) return false;
  return invoice.dueDate < today;
}

export function getNextInvoiceNumber(invoices: Pick<Invoice, "invoiceNumber">[]): string {
  let maxNum = 0;
  for (const inv of invoices) {
    const match = inv.invoiceNumber.match(/(\d+)$/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  return `INV-${String(maxNum + 1).padStart(3, "0")}`;
}
