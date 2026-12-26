"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { changeContent } from "@/lib/admin-api";
import { resources } from "@/lib/admin-resources";
import { cn } from "@/lib/cn";
import { useAdminData } from "@/lib/use-admin-data";
import { DeleteButton } from "./delete-button";
import { LoadState } from "./load-state";
import { RecordForm } from "./record-form";

// Moves the keyboard and the view to the top when the form opens.
function focusHeading(element) {
  element?.focus();
}

// List, add, edit and delete for one entry of admin-resources.js.
export function ResourceManager({ name, headingLevel: Heading = "h1" }) {
  const { title, singular, path, fields, describe } = resources[name];
  const headingSize = Heading === "h1" ? "text-heading" : "text-subheading";
  const { data: items, error, reload } = useAdminData(path);
  const [editing, setEditing] = useState(null); // null, "new" or the item being edited
  const [notice, setNotice] = useState("");

  // Next.js keeps a page's state while you are on another page. An old notice should not return.
  useEffect(() => () => setNotice(""), []);

  function open(target) {
    setNotice("");
    setEditing(target);
  }

  async function save(values) {
    if (editing === "new") await changeContent("POST", path, values);
    else await changeContent("PUT", `${path}/${editing.id}`, values);
    await reload();
    setEditing(null);
    setNotice(`The ${singular} was saved.`);
  }

  async function remove(item) {
    await changeContent("DELETE", `${path}/${item.id}`);
    await reload();
    setNotice(`The ${singular} was deleted.`);
  }

  if (editing) {
    return (
      <section>
        <Heading ref={focusHeading} tabIndex={-1} className={cn("scroll-mt-6 outline-none", headingSize)}>
          {editing === "new" ? `New ${singular}` : `Edit ${singular}`}
        </Heading>
        <div className="mt-8">
          <RecordForm
            fields={fields}
            item={editing === "new" ? undefined : editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Heading className={headingSize}>{title}</Heading>
        <Button onClick={() => open("new")}>Add {singular}</Button>
      </div>
      <p role="status" className="mt-3 min-h-7 text-success">
        {notice}
      </p>

      {(error || !items) && <LoadState error={error} onRetry={reload} />}
      {!error && items?.length === 0 && (
        <EmptyState title="Nothing here yet">
          <p>Add your first {singular}. An empty section is hidden on the website.</p>
        </EmptyState>
      )}
      {!error && items?.length > 0 && (
        <ul className="border-t border-border">
          {items.map((item) => {
            const { title: itemTitle, detail, status } = describe(item);
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium wrap-break-word">
                    {itemTitle}
                    {status && <Badge tone={status === "Draft" ? "neutral" : "success"}>{status}</Badge>}
                  </p>
                  <p className="truncate text-small text-muted">{detail}</p>
                </div>
                <div className="-ml-5 flex shrink-0 sm:ml-0">
                  <Button variant="ghost" aria-label={`Edit ${itemTitle}`} onClick={() => open(item)}>
                    Edit
                  </Button>
                  <DeleteButton name={itemTitle} onDelete={() => remove(item)} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
