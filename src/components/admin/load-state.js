import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Shown while data loads, or when loading failed.
export function LoadState({ error, onRetry }) {
  if (!error) {
    return (
      <div role="status" className="grid gap-3">
        <span className="sr-only">Loading</span>
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }

  return (
    <div role="alert" className="grid justify-items-start gap-4 rounded-card border border-danger p-6">
      <p>{error.message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
