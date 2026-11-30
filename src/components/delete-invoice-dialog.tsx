"use client";

import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useInvoices } from "@/context/invoice-context";
import { formatCurrency } from "@/lib/format";
import type { Invoice } from "@/types/invoice";

interface DeleteInvoiceDialogProps {
  invoice: Invoice | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteInvoiceDialog({
  invoice,
  onOpenChange,
}: DeleteInvoiceDialogProps) {
  const { deleteInvoice } = useInvoices();

  const handleConfirmDelete = () => {
    if (!invoice) return;
    deleteInvoice(invoice.id);
    toast.success(`Deleted invoice ${invoice.invoiceNumber}`);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={Boolean(invoice)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete invoice {invoice?.invoiceNumber}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently remove the{" "}
            <span className="font-medium text-foreground">
              {invoice ? formatCurrency(invoice.amount) : ""}
            </span>{" "}
            invoice for{" "}
            <span className="font-medium text-foreground">
              {invoice?.clientName}
            </span>
            . This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleConfirmDelete}
          >
            Delete Invoice
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
