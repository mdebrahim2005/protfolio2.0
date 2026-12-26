"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { adminApi } from "@/lib/admin-api";
import { useAdminData } from "@/lib/use-admin-data";
import { LoadState } from "./load-state";
import { RecordForm } from "./record-form";

const passwordFields = [
  { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 12 characters. Other devices are logged out" },
];

export function AccountSettings() {
  const { data, error, reload } = useAdminData("/account");
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useState("");

  async function changePassword(values) {
    await adminApi("POST", "/account/password", values);
    setNotice("Your password was changed.");
    setFormKey((key) => key + 1); // a new key empties the form
    await reload();
  }

  async function logOutOthers() {
    try {
      await adminApi("POST", "/account/logout-others");
      setNotice("Your other devices were logged out.");
      await reload();
    } catch (caught) {
      setNotice(caught.message);
    }
  }

  if (error || !data) return <LoadState error={error} onRetry={reload} />;

  return (
    <section>
      <h2 className="text-subheading">Login</h2>
      <p className="mt-2 text-muted">You are logged in as {data.email}.</p>
      <p role="status" className="mt-2 text-success">
        {notice}
      </p>
      {data.otherSessions > 0 && (
        <div className="mt-2 mb-8 flex flex-wrap items-center gap-4">
          <p>Also logged in on {data.otherSessions} other {data.otherSessions === 1 ? "device" : "devices"}.</p>
          <Button variant="secondary" onClick={logOutOthers}>
            Log them out
          </Button>
        </div>
      )}
      <div className="mt-4">
        <RecordForm key={formKey} fields={passwordFields} saveLabel="Change password" onSave={changePassword} />
      </div>
    </section>
  );
}
