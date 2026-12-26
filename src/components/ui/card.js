import { cn } from "@/lib/cn";

export function Card({ className, ...props }) {
  return (
    <div
      className={cn("rounded-card border border-border bg-surface p-6", className)}
      {...props}
    />
  );
}
