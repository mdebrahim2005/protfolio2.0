import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format-date";

export function PostList({ posts, headingLevel: Heading = "h3" }) {
  if (posts.length === 0) {
    return (
      <EmptyState title="No posts yet">
        <p>I will write here about what I learn while building.</p>
      </EmptyState>
    );
  }

  return (
    <ul className="border-t border-border">
      {posts.map((post) => (
        <li
          key={post.slug}
          className="group relative grid gap-2 border-b border-border py-7 md:grid-cols-[1fr_3fr] md:gap-8"
        >
          <time dateTime={post.publishedAt} className="text-muted">
            {formatDate(post.publishedAt)}
          </time>
          <div>
            <Heading className="text-subheading">
              <Link
                href={`/blog/${post.slug}`}
                className="decoration-accent decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
              >
                {post.title}
              </Link>
            </Heading>
            <p className="mt-2 max-w-prose text-muted">{post.excerpt}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
