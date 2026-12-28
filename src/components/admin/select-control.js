"use client";

import { useId } from "react";
import { useAdminData } from "@/lib/use-admin-data";

function Select({ field, label, value, error, options, onChange }) {
  const id = useId();
  const message = error || field.hint;

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <select
        id={id}
        name={field.name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${id}-message` : undefined}
        className="min-h-11 w-full rounded-control border border-control bg-background px-3"
      >
        <option value="">{field.emptyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {message && (
        <p id={`${id}-message`} className={error ? "text-small text-danger" : "text-small text-muted"}>
          {message}
        </p>
      )}
    </div>
  );
}

// Options from another admin list, for example all projects.
function LoadedSelect(props) {
  const { data = [], error } = useAdminData(props.field.optionsFrom);
  const options = data.map((item) => ({ value: item.id, label: item.title }));
  return <Select {...props} options={options} error={props.error ?? error?.message} />;
}

export function SelectControl(props) {
  return props.field.optionsFrom ? <LoadedSelect {...props} /> : <Select {...props} options={props.field.options} />;
}
