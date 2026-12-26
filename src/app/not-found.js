import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="grid min-h-dvh place-content-center justify-items-start gap-6">
      <h1 className="text-heading">This page does not exist</h1>
      <p className="text-lead text-muted">The link may be old or mistyped.</p>
      <Button href="/">Go to the home page</Button>
    </Container>
  );
}
