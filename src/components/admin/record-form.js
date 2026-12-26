"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fromFormValues, slugify, toFormValues } from "@/lib/form-values";
import { FormControl } from "./form-control";

// A form built from a list of fields. onSave sends the values to the API; when the
// API refuses them, its messages appear next to the fields.
export function RecordForm({ fields, item, saveLabel = "Save", onSave, onCancel }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(() => toFormValues(fields, item));
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, saving or saved

  useEffect(() => {
    if (error) formRef.current?.querySelector("[aria-invalid=true], [role=alert]")?.focus();
  }, [error]);

  function change(name, value) {
    setStatus("idle");
    setValues((previous) => {
      const next = { ...previous, [name]: value };
      // A new item's slug follows its title until somebody edits the slug.
      const slugField = fields.find((field) => field.slugFrom === name);
      if (slugField && !item && previous[slugField.name] === slugify(previous[name])) {
        next[slugField.name] = slugify(value);
      }
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      await onSave(fromFormValues(fields, values));
      setStatus("saved");
    } catch (caught) {
      setError(caught);
      setStatus("idle");
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid max-w-2xl gap-6">
      {fields.map((field) => (
        <FormControl
          key={field.name}
          field={field}
          value={values[field.name]}
          error={error?.fields?.[field.name]}
          onChange={(value) => change(field.name, value)}
        />
      ))}
      {error && (
        <p role="alert" tabIndex={-1} className="text-danger">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? "Saving" : saveLabel}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <p role="status" className="text-success">
          {status === "saved" && "Saved"}
        </p>
      </div>
    </form>
  );
}
