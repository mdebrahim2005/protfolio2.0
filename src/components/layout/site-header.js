import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { getProfile } from "@/lib/content";
import { navLinks } from "@/lib/site";
import { Container } from "./container";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const { name } = await getProfile();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex min-h-11 items-center font-display text-title font-semibold">
          {name}
        </Link>

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-11 items-center rounded-control px-4 text-muted transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}
