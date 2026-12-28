import Link from "next/link";
import { getNavLinks, getPosts, getProfile, getSocialLinks } from "@/lib/content";
import { Container } from "./container";

const linkClasses =
  "flex min-h-11 items-center underline-offset-4 transition-colors hover:text-accent hover:underline";

export async function SiteFooter() {
  const [profile, links, posts, socialLinks] = await Promise.all([
    getProfile(),
    getNavLinks(),
    getPosts(),
    getSocialLinks(),
  ]);
  const pages = posts.length > 0 ? [...links, { label: "Blog", href: "/blog" }] : links;

  return (
    <footer>
      <Container className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-subheading font-semibold tracking-tight">{profile.name}</p>
          <p className="mt-2 text-muted">{profile.role}</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {pages.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul>
          {socialLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClasses}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  );
}
