export type InvoiceStatus = "paid" | "unpaid";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  projectTitle: string;
  amount: number;
  status: InvoiceStatus;
  issueDate: string; // YYYY-MM-DD
  dueDate: string;   // YYYY-MM-DD
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceInput = Omit<Invoice, "id" | "createdAt" | "updatedAt" | "paidAt">;

export interface InvoiceSummary {
  totalEarned: number;
  totalPending: number;
  totalBilled: number;
  paidCount: number;
  unpaidCount: number;
  overdueCount: number;
  collectionRate: number;
}
