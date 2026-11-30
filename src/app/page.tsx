"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  FilePlus2,
  Pencil,
  Plus,
  RotateCcw,
} from "lucide-react";
import { InvoiceFormDialog } from "@/components/invoice-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useInvoices } from "@/context/invoice-context";
import { formatCurrency, formatDate, isInvoiceOverdue } from "@/lib/format";
import type { Invoice } from "@/types/invoice";

export default function DashboardPage() {
  const {
    invoices,
    summary,
    isHydrated,
    toggleInvoiceStatus,
    loadSampleInvoices,
  } = useInvoices();

  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const pendingInvoices = useMemo(() => {
    return invoices
      .filter((inv) => inv.status === "unpaid")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [invoices]);

  const recentInvoices = useMemo(() => {
    return [...invoices]
      .sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }, [invoices]);

  const handleToggleStatus = (invoice: Invoice) => {
    const updated = toggleInvoiceStatus(invoice.id);
    if (!updated) return;
    toast.success(
      updated.status === "paid"
        ? `Marked ${updated.invoiceNumber} as paid`
        : `Marked ${updated.invoiceNumber} as unpaid`
    );
  };

  const openCreateModal = () => {
    setEditingInvoice(null);
    setFormOpen(true);
  };

  const openEditModal = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your freelance earnings, pending payments, and recent invoices.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/invoices"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-input bg-input/30 px-3 text-sm font-medium text-foreground transition-colors hover:bg-input/50"
          >
            All Invoices
            <ArrowRight className="size-3.5" />
          </Link>
          <Button onClick={openCreateModal}>
            <Plus className="size-4" />
            New Invoice
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <SummaryCards summary={summary} isHydrated={isHydrated} />

      {/* Main Content Grid */}
      {isHydrated && invoices.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <FilePlus2 className="size-6" />
            </div>
            <h2 className="mt-4 text-base font-medium text-foreground">
              No invoices yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create your first invoice to start tracking earned and pending revenue,
              or load sample data to explore.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button onClick={openCreateModal}>
                <Plus className="size-4" />
                Create Invoice
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  loadSampleInvoices();
                  toast.success("Loaded sample invoices");
                }}
              >
                <RotateCcw className="size-4" />
                Load Sample Data
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Awaiting Payment */}
          <Card className="border-border/80 bg-card/90 lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 pb-4">
              <div>
                <CardTitle className="text-base">Awaiting Payment</CardTitle>
                <CardDescription>
                  Unpaid invoices ordered by due date
                </CardDescription>
              </div>
              <Link
                href="/invoices?status=unpaid"
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                View unpaid →
              </Link>
            </CardHeader>
            <CardContent className="pt-2">
              {!isHydrated ? (
                <div className="space-y-3 py-2">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-16 animate-pulse rounded-lg bg-muted/60"
                    />
                  ))}
                </div>
              ) : pendingInvoices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-foreground">
                    All caught up!
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Every invoice has been paid.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {pendingInvoices.map((invoice) => {
                    const overdue = isInvoiceOverdue(invoice);
                    return (
                      <div
                        key={invoice.id}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-medium text-muted-foreground">
                              {invoice.invoiceNumber}
                            </span>
                            <span className="truncate text-sm font-medium text-foreground">
                              {invoice.clientName}
                            </span>
                            {overdue && (
                              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                                Overdue
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {invoice.projectTitle} · Due {formatDate(invoice.dueDate)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 sm:justify-end">
                          <span className="text-sm font-semibold text-foreground tabular-nums">
                            {formatCurrency(invoice.amount)}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200"
                              onClick={() => handleToggleStatus(invoice)}
                            >
                              <Check className="size-3.5" />
                              Mark Paid
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label={`Edit ${invoice.invoiceNumber}`}
                              onClick={() => openEditModal(invoice)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Invoices */}
          <Card className="border-border/80 bg-card/90 lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 pb-4">
              <div>
                <CardTitle className="text-base">Recent Invoices</CardTitle>
                <CardDescription>Latest billing activity</CardDescription>
              </div>
              <Link
                href="/invoices"
                className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                View all →
              </Link>
            </CardHeader>
            <CardContent className="pt-2">
              {!isHydrated ? (
                <div className="space-y-3 py-2">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-14 animate-pulse rounded-lg bg-muted/60"
                    />
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {recentInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">
                            {invoice.invoiceNumber}
                          </span>
                          <span className="truncate text-sm font-medium text-foreground">
                            {invoice.clientName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge invoice={invoice} showOverdueTag={false} />
                          <span className="text-xs text-muted-foreground">
                            {formatDate(invoice.issueDate)}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-sm font-semibold text-foreground tabular-nums">
                          {formatCurrency(invoice.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(invoice)}
                          className="text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                        >
                          {invoice.status === "paid" ? "Mark unpaid" : "Mark paid"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <InvoiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        invoice={editingInvoice}
      />
    </div>
  );
}
