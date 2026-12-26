import { useId } from "react";
import { cn } from "@/lib/cn";

// Label + input (or textarea) + hint or error, connected for screen readers.
export function Field({ label, hint, error, multiline = false, ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;
  const Control = multiline ? "textarea" : "input";

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <Control
        id={id}
        rows={multiline ? 5 : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          "min-h-11 w-full rounded-control border bg-surface px-4 py-2.5 placeholder:text-muted disabled:opacity-50",
          error ? "border-danger" : "border-control",
        )}
        {...props}
      />
      {message && (
        <p id={messageId} className={cn("text-small", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      )}
    </div>
  );
}
