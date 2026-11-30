"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { getTodayISODate, isInvoiceOverdue } from "@/lib/format";
import { createSeedInvoices } from "@/lib/seed-data";
import type { Invoice, InvoiceInput, InvoiceSummary } from "@/types/invoice";

const STORAGE_KEY = "invoiceflow_invoices_v2";
const EMPTY_INVOICES: Invoice[] = [];

interface InvoiceContextValue {
  invoices: Invoice[];
  summary: InvoiceSummary;
  isHydrated: boolean;
  addInvoice: (input: InvoiceInput) => Invoice;
  updateInvoice: (id: string, input: InvoiceInput) => Invoice | null;
  deleteInvoice: (id: string) => void;
  toggleInvoiceStatus: (id: string) => Invoice | null;
  loadSampleInvoices: () => void;
}

const InvoiceContext = createContext<InvoiceContextValue | null>(null);

function isValidInvoice(item: unknown): item is Invoice {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.invoiceNumber === "string" &&
    typeof candidate.clientName === "string" &&
    typeof candidate.projectTitle === "string" &&
    typeof candidate.amount === "number" &&
    Number.isFinite(candidate.amount) &&
    (candidate.status === "paid" || candidate.status === "unpaid") &&
    typeof candidate.issueDate === "string" &&
    typeof candidate.dueDate === "string"
  );
}

let cachedInvoices: Invoice[] | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): Invoice[] {
  if (typeof window === "undefined") return EMPTY_INVOICES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createSeedInvoices();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidInvoice) : [];
  } catch {
    return [];
  }
}

function getInvoicesSnapshot(): Invoice[] {
  if (cachedInvoices === null) {
    cachedInvoices = readFromStorage();
  }
  return cachedInvoices;
}

function getServerInvoicesSnapshot(): Invoice[] {
  return EMPTY_INVOICES;
}

function writeInvoices(next: Invoice[]) {
  cachedInvoices = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota/storage errors in restricted contexts
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribeInvoices(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedInvoices = readFromStorage();
      for (const l of listeners) {
        l();
      }
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

const subscribeHydration = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `inv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function InvoiceProvider({ children }: { children: React.ReactNode }) {
  const invoices = useSyncExternalStore(
    subscribeInvoices,
    getInvoicesSnapshot,
    getServerInvoicesSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated
  );

  const addInvoice = useCallback((input: InvoiceInput): Invoice => {
    const current = getInvoicesSnapshot();
    const now = new Date().toISOString();
    const created: Invoice = {
      ...input,
      id: generateId(),
      paidAt: input.status === "paid" ? now : undefined,
      createdAt: now,
      updatedAt: now,
    };
    writeInvoices([created, ...current]);
    return created;
  }, []);

  const updateInvoice = useCallback(
    (id: string, input: InvoiceInput): Invoice | null => {
      const current = getInvoicesSnapshot();
      let updatedInvoice: Invoice | null = null;
      const now = new Date().toISOString();
      const next = current.map((inv) => {
        if (inv.id !== id) return inv;
        updatedInvoice = {
          ...inv,
          ...input,
          paidAt:
            input.status === "paid"
              ? inv.status === "paid" && inv.paidAt
                ? inv.paidAt
                : now
              : undefined,
          updatedAt: now,
        };
        return updatedInvoice;
      });
      if (updatedInvoice) {
        writeInvoices(next);
      }
      return updatedInvoice;
    },
    []
  );

  const deleteInvoice = useCallback((id: string) => {
    const current = getInvoicesSnapshot();
    writeInvoices(current.filter((inv) => inv.id !== id));
  }, []);

  const toggleInvoiceStatus = useCallback((id: string): Invoice | null => {
    const current = getInvoicesSnapshot();
    let toggled: Invoice | null = null;
    const now = new Date().toISOString();
    const next = current.map((inv) => {
      if (inv.id !== id) return inv;
      const nextStatus = inv.status === "paid" ? "unpaid" : "paid";
      toggled = {
        ...inv,
        status: nextStatus,
        paidAt: nextStatus === "paid" ? now : undefined,
        updatedAt: now,
      };
      return toggled;
    });
    if (toggled) {
      writeInvoices(next);
    }
    return toggled;
  }, []);

  const loadSampleInvoices = useCallback(() => {
    writeInvoices(createSeedInvoices());
  }, []);

  const summary = useMemo<InvoiceSummary>(() => {
    if (!isHydrated) {
      return {
        totalEarned: 0,
        totalPending: 0,
        totalBilled: 0,
        paidCount: 0,
        unpaidCount: 0,
        overdueCount: 0,
        collectionRate: 0,
      };
    }

    const today = getTodayISODate();
    let totalEarned = 0;
    let totalPending = 0;
    let paidCount = 0;
    let unpaidCount = 0;
    let overdueCount = 0;

    for (const inv of invoices) {
      if (inv.status === "paid") {
        totalEarned += inv.amount;
        paidCount += 1;
      } else {
        totalPending += inv.amount;
        unpaidCount += 1;
        if (isInvoiceOverdue(inv, today)) {
          overdueCount += 1;
        }
      }
    }

    const totalBilled = totalEarned + totalPending;
    const collectionRate =
      totalBilled > 0 ? Math.round((totalEarned / totalBilled) * 100) : 0;

    return {
      totalEarned,
      totalPending,
      totalBilled,
      paidCount,
      unpaidCount,
      overdueCount,
      collectionRate,
    };
  }, [invoices, isHydrated]);

  const value = useMemo<InvoiceContextValue>(
    () => ({
      invoices,
      summary,
      isHydrated,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      toggleInvoiceStatus,
      loadSampleInvoices,
    }),
    [
      invoices,
      summary,
      isHydrated,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      toggleInvoiceStatus,
      loadSampleInvoices,
    ]
  );

  return (
    <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>
  );
}

export function useInvoices(): InvoiceContextValue {
  const ctx = useContext(InvoiceContext);
  if (!ctx) {
    throw new Error("useInvoices must be used within an InvoiceProvider");
  }
  return ctx;
}
