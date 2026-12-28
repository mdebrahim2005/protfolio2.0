import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { MeetingIcon } from "@/components/ui/icons";
import { getNavLinks, getProfile } from "@/lib/content";
import { Container } from "./container";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const [{ name, meetingUrl }, links] = await Promise.all([getProfile(), getNavLinks()]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex min-h-11 items-center font-display text-title font-semibold">
          {name}
        </Link>

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex">
              {links.map((link) => (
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
          {meetingUrl && (
            <a
              href={meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Book a meeting on Google Meet"
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control text-accent transition-colors hover:bg-raised lg:px-3"
            >
              <MeetingIcon className="size-6" />
              <span className="font-medium max-lg:sr-only">Book a meeting</span>
              <span className="sr-only"> (opens Google Calendar in a new tab)</span>
            </a>
          )}
          <ThemeToggle />
          <MobileMenu links={links} />
        </div>
      </Container>
    </header>
  );
}
