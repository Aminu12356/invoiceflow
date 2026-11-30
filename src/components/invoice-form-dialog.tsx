"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInvoices } from "@/context/invoice-context";
import {
  addDaysISODate,
  CURRENCY_CONFIG,
  getNextInvoiceNumber,
  getTodayISODate,
} from "@/lib/format";
import type { Invoice, InvoiceStatus } from "@/types/invoice";

interface InvoiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: Invoice | null;
}

interface FormState {
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  projectTitle: string;
  amount: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  notes: string;
}

interface FormErrors {
  invoiceNumber?: string;
  clientName?: string;
  clientEmail?: string;
  projectTitle?: string;
  amount?: string;
  issueDate?: string;
  dueDate?: string;
}

function createInitialFormState(
  invoice: Invoice | null | undefined,
  existingInvoices: Invoice[]
): FormState {
  if (invoice) {
    return {
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.clientName,
      clientEmail: invoice.clientEmail,
      projectTitle: invoice.projectTitle,
      amount: String(invoice.amount),
      status: invoice.status,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      notes: invoice.notes ?? "",
    };
  }
  const today = getTodayISODate();
  return {
    invoiceNumber: getNextInvoiceNumber(existingInvoices),
    clientName: "",
    clientEmail: "",
    projectTitle: "",
    amount: "",
    status: "unpaid",
    issueDate: today,
    dueDate: addDaysISODate(today, 14),
    notes: "",
  };
}

function InvoiceFormContent({
  invoice,
  onClose,
}: {
  invoice?: Invoice | null;
  onClose: () => void;
}) {
  const { invoices, addInvoice, updateInvoice } = useInvoices();
  const isEditing = Boolean(invoice);

  const [form, setForm] = useState<FormState>(() =>
    createInitialFormState(invoice, invoices)
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.invoiceNumber.trim()) {
      nextErrors.invoiceNumber = "Invoice number is required.";
    }
    if (!form.clientName.trim()) {
      nextErrors.clientName = "Client name is required.";
    }
    if (
      form.clientEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail.trim())
    ) {
      nextErrors.clientEmail = "Enter a valid email address.";
    }
    if (!form.projectTitle.trim()) {
      nextErrors.projectTitle = "Project or service description is required.";
    }
    const parsedAmount = Number(form.amount);
    if (!form.amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = "Enter a valid amount greater than 0.";
    }
    if (!form.issueDate) {
      nextErrors.issueDate = "Issue date is required.";
    }
    if (!form.dueDate) {
      nextErrors.dueDate = "Due date is required.";
    } else if (form.issueDate && form.dueDate < form.issueDate) {
      nextErrors.dueDate = "Due date cannot be before issue date.";
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      invoiceNumber: form.invoiceNumber.trim(),
      clientName: form.clientName.trim(),
      clientEmail: form.clientEmail.trim(),
      projectTitle: form.projectTitle.trim(),
      amount: Math.round(Number(form.amount) * 100) / 100,
      status: form.status,
      issueDate: form.issueDate,
      dueDate: form.dueDate,
      notes: form.notes.trim() || undefined,
    };

    if (invoice) {
      updateInvoice(invoice.id, payload);
      toast.success(`Updated invoice ${payload.invoiceNumber}`);
    } else {
      addInvoice(payload);
      toast.success(`Created invoice ${payload.invoiceNumber}`);
    }
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEditing ? `Edit ${invoice?.invoiceNumber}` : "New Invoice"}
        </DialogTitle>
        <DialogDescription>
          {isEditing
            ? "Update invoice details, amount, or payment status."
            : "Create a new freelance invoice. It will be saved to this browser."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="invoice-number">Invoice Number</Label>
            <Input
              id="invoice-number"
              value={form.invoiceNumber}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, invoiceNumber: e.target.value }))
              }
              placeholder="INV-006"
              aria-invalid={Boolean(errors.invoiceNumber)}
            />
            {errors.invoiceNumber && (
              <p className="text-xs text-rose-400">{errors.invoiceNumber}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="invoice-status">Status</Label>
            <Select
              value={form.status}
              onValueChange={(value) => {
                if (value === "paid" || value === "unpaid") {
                  setForm((prev) => ({ ...prev, status: value }));
                }
              }}
            >
              <SelectTrigger id="invoice-status" className="w-full">
                <SelectValue>
                  {form.status === "paid" ? "Paid" : "Unpaid"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="client-name">Client Name</Label>
            <Input
              id="client-name"
              value={form.clientName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, clientName: e.target.value }))
              }
              placeholder="Acme Studio"
              aria-invalid={Boolean(errors.clientName)}
            />
            {errors.clientName && (
              <p className="text-xs text-rose-400">{errors.clientName}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="client-email">Client Email (optional)</Label>
            <Input
              id="client-email"
              type="email"
              value={form.clientEmail}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, clientEmail: e.target.value }))
              }
              placeholder="billing@acme.co"
              aria-invalid={Boolean(errors.clientEmail)}
            />
            {errors.clientEmail && (
              <p className="text-xs text-rose-400">{errors.clientEmail}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="project-title">Project / Deliverable</Label>
          <Input
            id="project-title"
            value={form.projectTitle}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, projectTitle: e.target.value }))
            }
            placeholder="Web App Redesign — Milestone 2"
            aria-invalid={Boolean(errors.projectTitle)}
          />
          {errors.projectTitle && (
            <p className="text-xs text-rose-400">{errors.projectTitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="invoice-amount">Amount ({CURRENCY_CONFIG.code})</Label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
                {CURRENCY_CONFIG.symbol}
              </span>
              <Input
                id="invoice-amount"
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, amount: e.target.value }))
                }
                placeholder="250000.00"
                className="pl-6 tabular-nums"
                aria-invalid={Boolean(errors.amount)}
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-rose-400">{errors.amount}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="issue-date">Issue Date</Label>
            <Input
              id="issue-date"
              type="date"
              value={form.issueDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, issueDate: e.target.value }))
              }
              aria-invalid={Boolean(errors.issueDate)}
            />
            {errors.issueDate && (
              <p className="text-xs text-rose-400">{errors.issueDate}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="due-date">Due Date</Label>
            <Input
              id="due-date"
              type="date"
              value={form.dueDate}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, dueDate: e.target.value }))
              }
              aria-invalid={Boolean(errors.dueDate)}
            />
            {errors.dueDate && (
              <p className="text-xs text-rose-400">{errors.dueDate}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="invoice-notes">Notes (optional)</Label>
          <Textarea
            id="invoice-notes"
            rows={2}
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            placeholder="Payment terms, bank instructions, or milestone notes..."
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {isEditing ? "Save Changes" : "Create Invoice"}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function InvoiceFormDialog({
  open,
  onOpenChange,
  invoice,
}: InvoiceFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        {open && (
          <InvoiceFormContent
            key={invoice ? `${invoice.id}-${invoice.updatedAt}` : "new-invoice"}
            invoice={invoice}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
