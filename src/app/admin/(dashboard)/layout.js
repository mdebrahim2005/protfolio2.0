import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { LoadState } from "@/components/admin/load-state";
import { LogoutButton } from "@/components/admin/logout-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { getAdmin } from "@/lib/admin-session";

// Visitors are sent to the login page. This is for convenience: the data itself is
// protected by the API, which checks the session on every request.
async function LoggedInOnly({ children }) {
  if (!(await getAdmin())) redirect("/admin/login");
  return children;
}

export default function DashboardLayout({ children }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-7xl px-5 md:px-8">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 border-b border-border">
        <Link href="/admin" className="flex min-h-11 items-center font-display text-title font-semibold">
          Dashboard
        </Link>
        <div className="-mr-5 flex items-center">
          <ThemeToggle />
          <Link href="/" className="flex min-h-11 items-center px-3 text-muted transition-colors hover:text-foreground">
            View site
          </Link>
          <LogoutButton />
        </div>
      </header>
      <div className="grid gap-8 py-6 lg:grid-cols-[13rem_1fr] lg:gap-14 lg:py-10">
        <AdminNav />
        <main className="min-w-0">
          <Suspense fallback={<LoadState />}>
            <LoggedInOnly>{children}</LoggedInOnly>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
