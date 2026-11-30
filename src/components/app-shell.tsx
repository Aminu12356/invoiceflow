"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import {
  FileText,
  LayoutDashboard,
  Menu,
  Plus,
  Receipt,
} from "lucide-react";
import { InvoiceFormDialog } from "@/components/invoice-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useInvoices } from "@/context/invoice-context";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: FileText,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { summary, isHydrated } = useInvoices();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-white/10"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="size-4" />
              {item.label}
            </span>
            {item.href === "/invoices" && isHydrated && summary.unpaidCount > 0 && (
              <Badge
                variant="outline"
                className="border-amber-500/30 bg-amber-500/12 text-[11px] text-amber-300 tabular-nums"
              >
                {summary.unpaidCount}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh w-full bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <Receipt className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-foreground">
              InvoiceFlow
            </span>
            <span className="text-[11px] text-muted-foreground">
              Freelance Tracker
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-5 p-4">
          <Button
            className="w-full justify-center gap-1.5"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            New Invoice
          </Button>

          {renderNavLinks()}
        </div>

        <div className="border-t border-sidebar-border p-4">
          <div className="rounded-lg border border-border/60 bg-background/50 p-3">
            <p className="text-xs font-medium text-foreground">Local Storage</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Your invoices are saved automatically in this browser.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar p-0">
                <SheetHeader className="border-b border-sidebar-border px-5 py-4">
                  <SheetTitle className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                      <Receipt className="size-4" />
                    </span>
                    InvoiceFlow
                  </SheetTitle>
                  <SheetDescription>Freelance invoice tracker</SheetDescription>
                </SheetHeader>
                <div className="flex flex-col gap-4 p-4">
                  <Button
                    className="w-full justify-center gap-1.5"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setCreateOpen(true);
                    }}
                  >
                    <Plus className="size-4" />
                    New Invoice
                  </Button>
                  {renderNavLinks(() => setMobileMenuOpen(false))}
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                <Receipt className="size-3.5" />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                InvoiceFlow
              </span>
            </Link>
          </div>

          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" />
            New
          </Button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      <InvoiceFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
