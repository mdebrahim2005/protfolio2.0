"use client";

import { useEffect, useLayoutEffect } from "react";
import { Container } from "@/components/layout/container";
import { applyTheme } from "@/components/theme/apply-theme";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }) {
  useLayoutEffect(applyTheme, []);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="grid justify-items-start gap-6 py-24">
      <h1 className="text-heading">This page could not load</h1>
      <p className="text-lead text-muted">Try again. If it keeps happening, please come back later.</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <Button href="/" variant="secondary">
          Go to the home page
        </Button>
      </div>
    </Container>
  );
}
