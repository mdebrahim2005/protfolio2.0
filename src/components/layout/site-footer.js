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
    <footer data-theme="dark" className="relative isolate overflow-hidden bg-night text-foreground">
      {/* Out-of-focus lights, like the ones in the photo at the top. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <span className="absolute top-6 right-[16%] size-28 rounded-full bg-cream/10" />
        <span className="absolute -bottom-16 right-[5%] size-44 rounded-full bg-sand/15" />
        <span className="absolute -bottom-6 right-[27%] size-20 rounded-full bg-primary/20" />
      </div>
      <Container className="grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-subheading font-medium tracking-tight">{profile.name}</p>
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
