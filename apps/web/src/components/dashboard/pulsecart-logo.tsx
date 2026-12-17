import Link from "next/link";
import { Activity } from "lucide-react";

import { cn } from "@/lib/utils";

type PulseCartLogoProps = {
  inverse?: boolean;
  className?: string;
};

export function PulseCartLogo({
  inverse = false,
  className,
}: PulseCartLogoProps) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2",
        inverse
          ? "text-white focus-visible:ring-white"
          : "text-foreground focus-visible:ring-ring",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-md",
          inverse ? "bg-white text-primary" : "bg-primary text-white",
        )}
      >
        <Activity className="size-5" aria-hidden="true" />
      </span>

      <span className="font-serif text-lg font-semibold">PulseCart</span>
    </Link>
  );
}