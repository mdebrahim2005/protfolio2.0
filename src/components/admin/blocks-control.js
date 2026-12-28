"use client";

import { Button } from "@/components/ui/button";
import { ControlGroup } from "./control-group";

const types = [
  { value: "text", label: "Paragraph" },
  { value: "heading", label: "Heading" },
  { value: "code", label: "Code" },
];

// Edits a blog post as a list of blocks, the same blocks the blog page shows.
export function BlocksControl({ label, value: blocks, error, onChange }) {
  function update(index, change) {
    onChange(blocks.map((block, i) => (i === index ? { ...block, ...change } : block)));
  }

  function moveUp(index) {
    const next = [...blocks];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  }

  return (
    <ControlGroup label={label} error={error}>
      <ol className="grid gap-5">
        {blocks.map((block, index) => (
          <li key={index} className="grid gap-2 rounded-card border border-border p-4">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={`Type of block ${index + 1}`}
                value={block.type}
                onChange={(event) => update(index, { type: event.target.value })}
                className="min-h-11 rounded-control border border-control bg-background px-3"
              >
                {types.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <Button variant="ghost" disabled={index === 0} aria-label={`Move block ${index + 1} up`} onClick={() => moveUp(index)}>
                Move up
              </Button>
              <Button
                variant="ghost"
                disabled={blocks.length === 1}
                aria-label={`Remove block ${index + 1}`}
                onClick={() => onChange(blocks.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            </div>
            <textarea
              aria-label={`Text of block ${index + 1}`}
              rows={block.type === "heading" ? 1 : 5}
              value={block.text}
              onChange={(event) => update(index, { text: event.target.value })}
              className={`w-full rounded-control border border-control bg-background px-4 py-2.5 ${block.type === "code" ? "font-mono text-small" : ""}`}
            />
          </li>
        ))}
      </ol>
      <Button variant="secondary" className="mt-4" onClick={() => onChange([...blocks, { type: "text", text: "" }])}>
        Add block
      </Button>
    </ControlGroup>
  );
}
