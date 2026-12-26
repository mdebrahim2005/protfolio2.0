"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export function LogoutButton() {
  const [error, setError] = useState(null);

  async function logOut() {
    setError(null);
    try {
      await api("POST", "/auth/logout");
    } catch (caught) {
      // 401 means the session had already ended, which is what we want.
      if (caught.status !== 401) return setError(caught);
    }
    // A full page load also clears everything this page kept in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }

  return (
    <>
      {error && (
        <p role="alert" className="text-small text-danger">
          {error.message}
        </p>
      )}
      <Button variant="ghost" onClick={logOut}>
        Log out
      </Button>
    </>
  );
}
