import Link from "next/link";
import { cn } from "@/lib/cn";

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control px-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary: "bg-primary text-on-primary enabled:hover:bg-primary-hover [a]:hover:bg-primary-hover",
  secondary: "border border-control enabled:hover:bg-raised [a]:hover:bg-raised",
  danger: "border border-danger text-danger enabled:hover:bg-raised",
  ghost: "text-muted enabled:hover:bg-raised enabled:hover:text-foreground [a]:hover:bg-raised [a]:hover:text-foreground",
};

// With `href` it renders a link, without it a button. They look the same.
export function Button({ href, variant = "primary", className, ...props }) {
  const classes = cn(base, variants[variant], className);

  if (href) return <Link href={href} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
