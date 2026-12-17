"use client";

import { useState } from "react";
import { Bell, Menu, UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DashboardSidebarContent } from "./dashboard-sidebar-content";
import { PulseCartLogo } from "./pulsecart-logo";

export function DashboardTopbar() {
  const [navigationOpen, setNavigationOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Sheet open={navigationOpen} onOpenChange={setNavigationOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-72 border-none bg-primary p-0 text-white [&>button]:text-white"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Dashboard navigation</SheetTitle>
                <SheetDescription>
                  Navigate between PulseCart dashboard pages.
                </SheetDescription>
              </SheetHeader>

              <DashboardSidebarContent
                onNavigate={() => setNavigationOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <PulseCartLogo className="lg:hidden" />

          <div
            className="hidden items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-sm font-medium text-success lg:flex"
            aria-label="Connection status: live"
          >
            <span
              className="size-2 rounded-full bg-success"
              aria-hidden="true"
            />
            Live updates
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <div
            className="flex items-center gap-2 text-xs font-medium text-success lg:hidden"
            aria-label="Connection status: live"
          >
            <span
              className="size-2 rounded-full bg-success"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Live</span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                className="size-10 rounded-full p-0"
                aria-label="Open profile menu"
              >
                <Avatar className="size-9">
                  <AvatarFallback className="bg-secondary font-semibold text-neutral">
                    EV
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <span className="block">Elena Vance</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  Operations Lead
                </span>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem>
                <UserRound className="size-4" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuItem disabled>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}