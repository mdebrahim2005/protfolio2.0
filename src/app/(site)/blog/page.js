import { AnimatedText } from "@/components/motion/animated-text";
import { PostList } from "@/components/blog/post-list";
import { Container } from "@/components/layout/container";
import { getPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
  return pageMetadata("blog", "/blog");
}

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <Container className="py-14 md:py-20">
      <h1 className="text-display">
        <AnimatedText text="Writing" immediate />
      </h1>
      <div className="mt-12">
        <PostList posts={posts} headingLevel="h2" />
      </div>
    </Container>
  );
}
