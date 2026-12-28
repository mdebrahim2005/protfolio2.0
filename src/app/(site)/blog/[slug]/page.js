import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { TextLink } from "@/components/ui/text-link";
import { getPost, getPosts } from "@/lib/content";
import { formatDate } from "@/lib/format-date";
import { staticSlugs } from "@/lib/static-slugs";

// Build each page once as static HTML. Unknown slugs get a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return staticSlugs(await getPosts());
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
  };
}

function Block({ block }) {
  if (block.type === "heading") return <h2 className="mt-6 text-subheading">{block.text}</h2>;
  if (block.type === "code") {
    return (
      <pre tabIndex={0} className="overflow-x-auto rounded-card border border-border bg-surface p-5 text-small">
        <code>{block.text}</code>
      </pre>
    );
  }
  return <p>{block.text}</p>;
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <Container as="article" className="py-10 md:py-14">
      <TextLink href="/blog">All posts</TextLink>
      <h1 className="mt-6 max-w-4xl text-display">
        <AnimatedText text={post.title} immediate />
      </h1>
      <p className="mt-5 text-muted">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </p>
      <div className="mt-12 grid max-w-2xl grid-cols-1 gap-6 text-lead">
        {post.body.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
    </Container>
  );
}
