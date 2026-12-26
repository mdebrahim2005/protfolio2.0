// Cache Components needs at least one slug per dynamic route at build time.
// With no content we return a slug that does not exist, and its page is a 404.
export function staticSlugs(items) {
  return items.length > 0 ? items.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}
