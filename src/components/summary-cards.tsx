"use client";

import { CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { InvoiceSummary } from "@/types/invoice";

interface SummaryCardsProps {
  summary: InvoiceSummary;
  isHydrated: boolean;
}

export function SummaryCards({ summary, isHydrated }: SummaryCardsProps) {
  if (!isHydrated) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <Card key={idx} className="border-border/80 bg-card/80">
            <CardHeader className="pb-2">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-8 w-36 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-44 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="relative overflow-hidden border-emerald-500/20 bg-card/90">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Earned
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-400">
            <CheckCircle2 className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-1.5">
          <p
            data-testid="total-earned-value"
            className="text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-3xl"
          >
            {formatCurrency(summary.totalEarned)}
          </p>
          <p className="text-xs text-muted-foreground">
            From{" "}
            <span className="font-medium text-emerald-400">
              {summary.paidCount} paid
            </span>{" "}
            {summary.paidCount === 1 ? "invoice" : "invoices"}
          </p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden border-amber-500/20 bg-card/90">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Pending
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/12 text-amber-400">
            <Clock className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-1.5">
          <p
            data-testid="total-pending-value"
            className="text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-3xl"
          >
            {formatCurrency(summary.totalPending)}
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-amber-400">
              {summary.unpaidCount} unpaid
            </span>{" "}
            {summary.unpaidCount === 1 ? "invoice" : "invoices"}
            {summary.overdueCount > 0 && (
              <>
                {" · "}
                <span className="font-medium text-rose-400">
                  {summary.overdueCount} overdue
                </span>
              </>
            )}
          </p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden border-border/80 bg-card/90 sm:col-span-2 lg:col-span-1">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />
        <CardHeader className="flex flex-row items-center justify-between pb-1">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Collection Rate
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-sky-500/12 text-sky-400">
            <TrendingUp className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums sm:text-3xl">
              {summary.collectionRate}%
            </p>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatCurrency(summary.totalBilled)} billed
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${summary.collectionRate}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
