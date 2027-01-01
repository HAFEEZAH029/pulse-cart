"use client";

import { LogOut } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DashboardNavigation } from "./dashboard-nav";
import { PulseCartLogo } from "./pulsecart-logo";

type DashboardSidebarContentProps = {
  onNavigate?: () => void;
};

export function DashboardSidebarContent({
  onNavigate,
}: DashboardSidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-primary text-white">
      <div className="flex min-h-16 items-center border-b border-white/10 px-5">
        <PulseCartLogo inverse />
      </div>

      <div className="flex-1 px-3 py-5">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
          Intelligence Ops
        </p>

        <DashboardNavigation onNavigate={onNavigate} />
      </div>

      <footer className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <Avatar className="size-10 border border-white/20">
            <AvatarFallback className="bg-secondary font-semibold text-neutral">
              EV
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-sm font-semibold">
              Elena Vance
            </p>
            <p className="truncate text-xs text-white/65">Operations Lead</p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            title="Sign out will be enabled with demo authentication"
            disabled
            className="text-white hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}