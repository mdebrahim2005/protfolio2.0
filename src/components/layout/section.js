import { AnimatedText } from "@/components/motion/animated-text";
import { cn } from "@/lib/cn";
import { Container } from "./container";

// A page section with consistent vertical space. `id` is the navigation target.
// tone="surface" is a slightly lighter band, tone="sand" the warm one.
// layout="split" puts the heading beside the content on large screens.
export function Section({ id, title, intro, action, layout = "stack", tone, children }) {
  const headingId = `${id}-heading`;
  const isSplit = layout === "split";

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-theme={tone === "sand" ? "sand" : undefined}
      className={cn(
        isSplit ? "py-10 md:py-14" : "py-16 md:py-24",
        tone === "surface" && "bg-surface",
        tone === "sand" && "bg-background text-foreground",
      )}
    >
      <Container className={cn(isSplit && "lg:grid lg:grid-cols-[1fr_2fr] lg:gap-12")}>
        <div className={cn(!isSplit && action && "flex flex-wrap items-end justify-between gap-4")}>
          <div>
            <h2 id={headingId} className="text-heading">
              <AnimatedText text={title} />
            </h2>
            {intro && <p className="mt-4 max-w-2xl text-lead text-muted">{intro}</p>}
          </div>
          {action}
        </div>
        {children && <div className={cn("mt-10", isSplit && "lg:mt-2")}>{children}</div>}
      </Container>
    </section>
  );
}
