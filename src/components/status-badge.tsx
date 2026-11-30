"use client";

import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { isInvoiceOverdue } from "@/lib/format";
import type { Invoice } from "@/types/invoice";

interface StatusBadgeProps {
  invoice: Pick<Invoice, "status" | "dueDate">;
  showOverdueTag?: boolean;
}

export function StatusBadge({ invoice, showOverdueTag = true }: StatusBadgeProps) {
  if (invoice.status === "paid") {
    return (
      <Badge
        variant="outline"
        className="border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
      >
        <CheckCircle2 className="size-3" />
        Paid
      </Badge>
    );
  }

  const overdue = isInvoiceOverdue(invoice);

  return (
    <div className="inline-flex items-center gap-1.5">
      <Badge
        variant="outline"
        className="border-amber-500/30 bg-amber-500/12 text-amber-300"
      >
        <Clock className="size-3" />
        Unpaid
      </Badge>
      {showOverdueTag && overdue && (
        <Badge
          variant="outline"
          className="border-rose-500/35 bg-rose-500/15 text-rose-300"
        >
          <AlertCircle className="size-3" />
          Overdue
        </Badge>
      )}
    </div>
  );
}
