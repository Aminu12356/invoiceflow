"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  FileText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
} from "lucide-react";
import { DeleteInvoiceDialog } from "@/components/delete-invoice-dialog";
import { InvoiceFormDialog } from "@/components/invoice-form-dialog";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInvoices } from "@/context/invoice-context";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Invoice } from "@/types/invoice";

type StatusFilter = "all" | "unpaid" | "paid";
type SortOption = "newest" | "due-soon" | "amount-desc" | "amount-asc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest first",
  "due-soon": "Due date (soonest)",
  "amount-desc": "Amount (high → low)",
  "amount-asc": "Amount (low → high)",
};

function InvoicesPageContent({ defaultTab }: { defaultTab: StatusFilter }) {
  const {
    invoices,
    summary,
    isHydrated,
    toggleInvoiceStatus,
    loadSampleInvoices,
  } = useInvoices();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>(defaultTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return invoices
      .filter((inv) => {
        if (statusFilter !== "all" && inv.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.clientName.toLowerCase().includes(q) ||
          inv.clientEmail.toLowerCase().includes(q) ||
          inv.projectTitle.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "due-soon":
            return a.dueDate.localeCompare(b.dueDate);
          case "amount-desc":
            return b.amount - a.amount;
          case "amount-asc":
            return a.amount - b.amount;
          case "newest":
          default:
            return (
              b.issueDate.localeCompare(a.issueDate) ||
              b.createdAt.localeCompare(a.createdAt)
            );
        }
      });
  }, [invoices, searchQuery, statusFilter, sortBy]);

  const filteredTotals = useMemo(() => {
    let earned = 0;
    let pending = 0;
    for (const inv of filteredInvoices) {
      if (inv.status === "paid") earned += inv.amount;
      else pending += inv.amount;
    }
    return { earned, pending, total: earned + pending };
  }, [filteredInvoices]);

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
            Invoices
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage client invoices, update payment status, and track balances.
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="size-4" />
          New Invoice
        </Button>
      </div>

      {/* Totals Strip */}
      {isHydrated && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card/80 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Total Earned
            </span>
            <span className="text-sm font-semibold text-emerald-400 tabular-nums">
              {formatCurrency(summary.totalEarned)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card/80 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Total Pending
            </span>
            <span className="text-sm font-semibold text-amber-400 tabular-nums">
              {formatCurrency(summary.totalPending)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border/80 bg-card/80 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">
              Showing ({filteredInvoices.length})
            </span>
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {formatCurrency(filteredTotals.total)}
            </span>
          </div>
        </div>
      )}

      {/* Search, Filter Tabs, Sort */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => {
            if (value === "all" || value === "unpaid" || value === "paid") {
              setStatusFilter(value);
            }
          }}
        >
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="all" className="px-3">
              All ({invoices.length})
            </TabsTrigger>
            <TabsTrigger value="unpaid" className="px-3">
              Unpaid ({summary.unpaidCount})
            </TabsTrigger>
            <TabsTrigger value="paid" className="px-3">
              Paid ({summary.paidCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client, project, or #..."
              className="pl-8"
              aria-label="Search invoices"
            />
          </div>

          <Select
            value={sortBy}
            onValueChange={(value) => {
              if (
                value === "newest" ||
                value === "due-soon" ||
                value === "amount-desc" ||
                value === "amount-asc"
              ) {
                setSortBy(value);
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-48" aria-label="Sort invoices">
              <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="due-soon">Due date (soonest)</SelectItem>
              <SelectItem value="amount-desc">Amount (high → low)</SelectItem>
              <SelectItem value="amount-asc">Amount (low → high)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      {!isHydrated ? (
        <Card className="border-border/80 bg-card/80">
          <CardContent className="space-y-3 py-6">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-lg bg-muted/60" />
            ))}
          </CardContent>
        </Card>
      ) : invoices.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <FileText className="size-6" />
            </div>
            <h2 className="mt-4 text-base font-medium text-foreground">
              No invoices found
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Get started by creating your first invoice or loading sample data.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button onClick={openCreateModal}>
                <Plus className="size-4" />
                New Invoice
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
      ) : filteredInvoices.length === 0 ? (
        <Card className="border-dashed border-border/80 bg-card/60">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No matching invoices
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your search query or status filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden border-border/80 bg-card/90 py-0 md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-border/70 hover:bg-transparent">
                  <TableHead className="pl-4">Invoice</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="pr-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="border-border/60">
                    <TableCell className="pl-4 font-mono text-xs font-medium text-muted-foreground">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">
                          {invoice.clientName}
                        </span>
                        {invoice.clientEmail && (
                          <span className="text-xs text-muted-foreground">
                            {invoice.clientEmail}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[240px]">
                      <p className="truncate text-sm text-foreground">
                        {invoice.projectTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Issued {formatDate(invoice.issueDate)}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(invoice.dueDate)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge invoice={invoice} />
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground tabular-nums">
                      {formatCurrency(invoice.amount)}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="xs"
                          variant={invoice.status === "paid" ? "outline" : "default"}
                          className={
                            invoice.status === "paid"
                              ? "text-muted-foreground hover:text-foreground"
                              : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
                          }
                          onClick={() => handleToggleStatus(invoice)}
                        >
                          {invoice.status === "paid" ? (
                            <>
                              <Undo2 className="size-3" />
                              Mark Unpaid
                            </>
                          ) : (
                            <>
                              <Check className="size-3" />
                              Mark Paid
                            </>
                          )}
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label={`Edit ${invoice.invoiceNumber}`}
                          onClick={() => openEditModal(invoice)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          className="text-muted-foreground hover:bg-destructive/15 hover:text-rose-400"
                          aria-label={`Delete ${invoice.invoiceNumber}`}
                          onClick={() => setDeletingInvoice(invoice)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile Stacked Cards */}
          <div className="space-y-3 md:hidden">
            {filteredInvoices.map((invoice) => (
              <Card key={invoice.id} className="border-border/80 bg-card/90">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          {invoice.invoiceNumber}
                        </span>
                        <StatusBadge invoice={invoice} />
                      </div>
                      <h3 className="mt-1.5 truncate text-base font-medium text-foreground">
                        {invoice.clientName}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {invoice.projectTitle}
                      </p>
                    </div>
                    <span className="shrink-0 text-base font-semibold text-foreground tabular-nums">
                      {formatCurrency(invoice.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Issued {formatDate(invoice.issueDate)}</span>
                    <span>Due {formatDate(invoice.dueDate)}</span>
                  </div>

                  <div className="flex items-center gap-2 border-t border-border/60 pt-3">
                    <Button
                      size="sm"
                      variant={invoice.status === "paid" ? "outline" : "default"}
                      className={
                        invoice.status === "paid"
                          ? "flex-1"
                          : "flex-1 bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
                      }
                      onClick={() => handleToggleStatus(invoice)}
                    >
                      {invoice.status === "paid" ? (
                        <>
                          <Undo2 className="size-3.5" />
                          Mark Unpaid
                        </>
                      ) : (
                        <>
                          <Check className="size-3.5" />
                          Mark Paid
                        </>
                      )}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      aria-label={`Edit ${invoice.invoiceNumber}`}
                      onClick={() => openEditModal(invoice)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="outline"
                      className="text-rose-400 hover:bg-destructive/15"
                      aria-label={`Delete ${invoice.invoiceNumber}`}
                      onClick={() => setDeletingInvoice(invoice)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <InvoiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        invoice={editingInvoice}
      />

      <DeleteInvoiceDialog
        invoice={deletingInvoice}
        onOpenChange={(open) => {
          if (!open) setDeletingInvoice(null);
        }}
      />
    </div>
  );
}

function InvoicesPageInner() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");
  const defaultTab: StatusFilter =
    initialStatus === "paid" || initialStatus === "unpaid" ? initialStatus : "all";

  return <InvoicesPageContent key={defaultTab} defaultTab={defaultTab} />;
}

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-9 w-40 animate-pulse rounded bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted/60" />
        </div>
      }
    >
      <InvoicesPageInner />
    </Suspense>
  );
}
