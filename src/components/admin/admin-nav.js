"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const links = [
  ["Overview", "/admin"],
  ["Projects", "/admin/projects"],
  ["Skills", "/admin/skills"],
  ["About", "/admin/about"],
  ["Services", "/admin/services"],
  ["Experience", "/admin/experience"],
  ["Education", "/admin/education"],
  ["Testimonials", "/admin/testimonials"],
  ["Blog", "/admin/blog"],
  ["Messages", "/admin/messages"],
  ["Media", "/admin/media"],
  ["SEO", "/admin/seo"],
  ["Settings", "/admin/settings"],
];

// Always visible on large screens, behind a button on small ones.
export function AdminNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav aria-label="Admin">
      <Button
        variant="secondary"
        aria-expanded={isOpen}
        aria-controls="admin-links"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full lg:hidden"
      >
        {isOpen ? "Close menu" : "Menu"}
      </Button>
      <ul id="admin-links" className={cn("mt-2 lg:mt-0 lg:block", !isOpen && "hidden")}>
        {links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              onClick={() => setIsOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-11 items-center rounded-control px-4 text-muted transition-colors hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:font-medium aria-[current=page]:text-on-primary"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
