"use client";

import Link from "next/link";
import { TextLink } from "@/components/ui/text-link";
import { useAdminData } from "@/lib/use-admin-data";
import { LoadState } from "./load-state";

export function Overview() {
  const { data, error, reload } = useAdminData("/overview");
  if (error || !data) return <LoadState error={error} onRetry={reload} />;

  const rows = [
    { label: "Projects", href: "/admin/projects", text: `${data.publishedProjects} of ${data.projects} published` },
    { label: "Blog posts", href: "/admin/blog", text: `${data.publishedPosts} of ${data.posts} published` },
    { label: "Skills", href: "/admin/skills", text: data.skills },
    { label: "Testimonials", href: "/admin/testimonials", text: data.testimonials },
    { label: "Images", href: "/admin/media", text: data.media },
  ];

  return (
    <>
      <section>
        <h2 className="text-subheading">
          {data.unreadMessages === 0 && "No new messages"}
          {data.unreadMessages === 1 && "1 new message"}
          {data.unreadMessages > 1 && `${data.unreadMessages} new messages`}
        </h2>
        {data.latestMessages.length > 0 && (
          <ul className="mt-4 border-t border-border">
            {data.latestMessages.map((message) => (
              <li key={message.id} className="border-b border-border py-4">
                <p className="font-medium wrap-anywhere">{message.name}</p>
                <p className="truncate text-muted">{message.body}</p>
              </li>
            ))}
          </ul>
        )}
        <TextLink href="/admin/messages" className="mt-2">
          All messages
        </TextLink>
      </section>
      <section>
        <h2 className="text-subheading">Your content</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <li key={row.href}>
              <Link href={row.href} className="grid h-full gap-1 rounded-control bg-surface px-5 py-4 transition-colors hover:bg-raised">
                <span className="font-medium">{row.label}</span>
                <span className="text-muted">{row.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
