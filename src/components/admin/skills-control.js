"use client";

import { useAdminData } from "@/lib/use-admin-data";
import { ControlGroup } from "./control-group";

// The value is a list of skill ids, in the order they were ticked.
export function SkillsControl({ label, value, error, onChange }) {
  const { data: skills, error: loadError } = useAdminData("/skills");
  const names = value.map((id) => skills?.find((skill) => skill.id === id)?.name).filter(Boolean);

  function toggle(id) {
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  }

  return (
    <ControlGroup
      label={label}
      error={error ?? loadError?.message}
      hint={names.length > 0 ? `Shown as: ${names.join(", ")}` : "Tick them in the order you want to show them"}
    >
      <div className="flex flex-wrap gap-x-6">
        {skills?.map((skill) => (
          <label key={skill.id} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={value.includes(skill.id)}
              onChange={() => toggle(skill.id)}
              className="size-5 accent-primary"
            />
            {skill.name}
          </label>
        ))}
        {skills?.length === 0 && <p className="text-muted">Add skills first, on the Skills page.</p>}
      </div>
    </ControlGroup>
  );
}
