// Form controls hold text; the API sends and expects lists, dates and numbers.
// These two functions translate between them, by field type.

const emptyValues = { checkbox: false, skills: [], number: "0", blocks: [{ type: "text", text: "" }] };

export function toFormValues(fields, item) {
  return Object.fromEntries(
    fields.map(({ name, type }) => {
      const value = item?.[name];
      if (value === undefined || value === null) return [name, emptyValues[type] ?? ""];
      if (type === "lines") return [name, value.join("\n")];
      if (type === "date") return [name, value.slice(0, 10)];
      if (type === "number") return [name, String(value)];
      return [name, value];
    }),
  );
}

export function fromFormValues(fields, values) {
  return Object.fromEntries(
    fields.map(({ name, type }) => {
      if (type !== "lines") return [name, values[name]];
      return [name, values[name].split("\n").map((line) => line.trim()).filter(Boolean)];
    }),
  );
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
