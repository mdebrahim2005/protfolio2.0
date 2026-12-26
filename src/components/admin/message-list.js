"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TextLink } from "@/components/ui/text-link";
import { adminApi } from "@/lib/admin-api";
import { formatDate } from "@/lib/format-date";
import { useAdminData } from "@/lib/use-admin-data";
import { DeleteButton } from "./delete-button";
import { LoadState } from "./load-state";

export function MessageList() {
  const { data: messages, error, reload } = useAdminData("/messages");
  const [actionError, setActionError] = useState(null);

  async function setRead(message, isRead) {
    setActionError(null);
    try {
      await adminApi("PUT", `/messages/${message.id}`, { isRead });
      await reload();
    } catch (caught) {
      setActionError(caught);
    }
  }

  async function remove(message) {
    await adminApi("DELETE", `/messages/${message.id}`);
    await reload();
  }

  if (error || !messages) return <LoadState error={error} onRetry={reload} />;
  if (messages.length === 0) {
    return (
      <EmptyState title="No messages yet">
        <p>Messages from the contact form appear here.</p>
      </EmptyState>
    );
  }

  return (
    <div>
      {actionError && (
        <p role="alert" className="mb-4 text-danger">
          {actionError.message}
        </p>
      )}
      <ul className="border-t border-border">
        {messages.map((message) => (
          <li key={message.id} className="border-b border-border py-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-title wrap-anywhere">{message.name}</h2>
              {!message.isRead && <Badge tone="accent">New</Badge>}
            </div>
            <p className="text-small text-muted">
              <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
            </p>
            <p className="mt-3 max-w-prose whitespace-pre-line wrap-anywhere">{message.body}</p>
            <TextLink href={`mailto:${message.email}`} className="mt-2 break-all">
              Reply to {message.email}
            </TextLink>
            <div className="-ml-5 flex">
              <Button variant="ghost" onClick={() => setRead(message, !message.isRead)}>
                {message.isRead ? "Mark as new" : "Mark as read"}
              </Button>
              <DeleteButton name={`message from ${message.name}`} onDelete={() => remove(message)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
