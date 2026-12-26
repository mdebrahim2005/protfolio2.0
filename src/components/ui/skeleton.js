import { cn } from "@/lib/cn";

export function Skeleton({ className }) {
  return <div className={cn("rounded-control bg-raised motion-safe:animate-pulse", className)} />;
}
