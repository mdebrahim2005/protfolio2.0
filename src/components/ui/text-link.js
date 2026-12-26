import Link from "next/link";
import { cn } from "@/lib/cn";

// An underlined link with a comfortable tap area. External links open in a new tab.
export function TextLink({ href, className, ...props }) {
  const classes = cn(
    "inline-flex min-h-11 items-center font-medium underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent",
    className,
  );

  if (href.startsWith("http")) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props} />;
  }
  if (href.startsWith("mailto:")) return <a href={href} className={classes} {...props} />;
  return <Link href={href} className={classes} {...props} />;
}
