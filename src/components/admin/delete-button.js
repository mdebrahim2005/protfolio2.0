"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// Asks before deleting. The native <dialog> keeps the focus inside and closes with Escape.
export function DeleteButton({ name, onDelete }) {
  const dialogRef = useRef(null);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete();
      dialogRef.current?.close();
    } catch (caught) {
      setError(caught);
    }
    setIsDeleting(false);
  }

  return (
    <>
      <Button variant="ghost" aria-label={`Delete ${name}`} onClick={() => dialogRef.current.showModal()}>
        Delete
      </Button>
      <dialog
        ref={dialogRef}
        aria-label={`Delete ${name}`}
        onClose={() => setError(null)}
        className="m-auto w-full max-w-md rounded-card border border-border bg-surface p-6 text-foreground backdrop:bg-background/80"
      >
        <p className="font-display text-title font-semibold wrap-break-word">Delete “{name}”?</p>
        <p className="mt-2 text-muted">This cannot be undone.</p>
        {error && (
          <p role="alert" className="mt-4 text-danger">
            {error.message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="danger" disabled={isDeleting} onClick={handleDelete}>
            Delete
          </Button>
          <Button variant="secondary" onClick={() => dialogRef.current.close()}>
            Keep it
          </Button>
        </div>
      </dialog>
    </>
  );
}
