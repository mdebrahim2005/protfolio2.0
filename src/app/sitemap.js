import { getPosts, getProjects } from "@/lib/content";
import { site } from "@/lib/site";

export default async function sitemap() {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const paths = [
    "/",
    "/projects",
    ...projects.map((project) => `/projects/${project.slug}`),
    ...(posts.length > 0 ? ["/blog"] : []),
    ...posts.map((post) => `/blog/${post.slug}`),
  ];

  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
