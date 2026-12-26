import { Container } from "@/components/layout/container";
import { Skeleton } from "./skeleton";

// The loading state shared by the projects and blog pages.
export function PageSkeleton() {
  return (
    <Container className="py-14 md:py-20">
      <p role="status" className="sr-only">
        Loading
      </p>
      <Skeleton className="h-16 w-72 max-w-full" />
      <Skeleton className="mt-6 h-6 max-w-xl" />
      <Skeleton className="mt-12 aspect-video w-full" />
    </Container>
  );
}
