import { PostList } from "@/components/blog/post-list";
import { Section } from "@/components/layout/section";
import { TextLink } from "@/components/ui/text-link";
import { getPosts } from "@/lib/content";

export async function Blog() {
  const posts = await getPosts();
  if (posts.length === 0) return null;

  return (
    <Section id="blog" title="Writing" action={<TextLink href="/blog">All posts</TextLink>}>
      <PostList posts={posts.slice(0, 3)} />
    </Section>
  );
}
