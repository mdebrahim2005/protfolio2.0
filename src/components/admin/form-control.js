"use client";

import { Field } from "@/components/ui/field";
import { PasswordField } from "@/components/ui/password-field";
import { BlocksControl } from "./blocks-control";
import { MediaControl } from "./media-control";
import { SelectControl } from "./select-control";
import { SkillsControl } from "./skills-control";

const specialControls = {
  blocks: BlocksControl,
  media: MediaControl,
  select: SelectControl,
  skills: SkillsControl,
};

// Picks the right control for a field from admin-resources.js.
// Every control gets the current value and calls onChange with the new one.
export function FormControl({ field, value, error, onChange }) {
  const { name, type = "text", hint, optional, autoComplete } = field;
  const label = optional ? `${field.label} (optional)` : field.label;

  if (type === "checkbox") {
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input
          type="checkbox"
          name={name}
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
          className="size-5 accent-primary"
        />
        {label}
      </label>
    );
  }

  const Special = specialControls[type];
  if (Special) {
    return <Special field={field} label={label} value={value} error={error} onChange={onChange} />;
  }

  const isMultiline = type === "textarea" || type === "lines";
  const Control = type === "password" ? PasswordField : Field;
  return (
    <Control
      label={label}
      name={name}
      type={isMultiline ? undefined : type}
      multiline={isMultiline}
      hint={hint}
      error={error}
      autoComplete={autoComplete ?? "off"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
