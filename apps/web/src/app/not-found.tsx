import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <section className="w-full max-w-xl rounded-2xl border border-border bg-card p-7 shadow-sm sm:p-10">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-accent px-3 py-1.5 text-sm font-semibold text-primary">
          <ShoppingBag aria-hidden="true" className="size-4" />
          PulseCart
        </div>

        <p className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          This page isn’t in your store.
        </h1>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          The link may be outdated, or the page may have moved. Head back to your
          PulseCart overview and continue from there.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
            Go to overview
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
