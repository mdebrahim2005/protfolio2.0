import { useId } from "react";
import { cn } from "@/lib/cn";

// Label + input (or textarea) + hint or error, connected for screen readers.
// `action` is a small button inside the right end of the input.
export function Field({ label, hint, error, multiline = false, action, ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;
  const Control = multiline ? "textarea" : "input";

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <Control
          id={id}
          rows={multiline ? 5 : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            "min-h-11 w-full rounded-control border bg-background px-4 py-2.5 placeholder:text-muted disabled:opacity-50",
            action && "pr-12 [&::-ms-reveal]:hidden",
            error ? "border-danger" : "border-control",
          )}
          {...props}
        />
        {action && <div className="absolute inset-y-0 right-0 flex items-center">{action}</div>}
      </div>
      {message && (
        <p id={messageId} className={cn("text-small", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      )}
    </div>
  );
}
