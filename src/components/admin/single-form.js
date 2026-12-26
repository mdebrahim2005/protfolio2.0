"use client";

import { changeContent } from "@/lib/admin-api";
import { forms } from "@/lib/admin-resources";
import { useAdminData } from "@/lib/use-admin-data";
import { LoadState } from "./load-state";
import { RecordForm } from "./record-form";

// One form that always edits the same record, such as the profile.
export function SingleForm({ name, path }) {
  const { data, error, reload } = useAdminData(path);
  if (error || data === undefined) return <LoadState error={error} onRetry={reload} />;

  return <RecordForm fields={forms[name]} item={data} onSave={(values) => changeContent("PUT", path, values)} />;
}
