import { useId } from "react";

// A label, hint and error around a control that has several parts.
export function ControlGroup({ label, hint, error, children }) {
  const id = useId();
  const message = error || hint;

  return (
    <fieldset aria-describedby={message ? id : undefined}>
      <legend className="font-medium">{label}</legend>
      {message && (
        <p id={id} className={error ? "mt-1 text-small text-danger" : "mt-1 text-small text-muted"}>
          {message}
        </p>
      )}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}
