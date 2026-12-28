import { cn } from "@/lib/cn";

// The one page width and side padding used everywhere.
export function Container({ as: Element = "div", className, ...props }) {
  return <Element className={cn("mx-auto w-full max-w-[77.5rem] px-5 md:px-8", className)} {...props} />;
}
