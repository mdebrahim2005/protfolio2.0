import { getSeo } from "./content";
import { mediaUrl } from "./media";
import { site } from "./site";

// Title, description and share image of a fixed page, as set in /admin/seo.
export async function pageMetadata(page, path) {
  const seo = await getSeo(page);
  const metadata = { alternates: { canonical: path } };
  if (!seo) return metadata;

  metadata.title = page === "home" ? { absolute: seo.title } : seo.title;
  metadata.description = seo.description;
  if (seo.image) {
    metadata.openGraph = {
      type: "website",
      siteName: site.name,
      images: [{ url: mediaUrl(seo.image.id), alt: seo.image.alt }],
    };
  }
  return metadata;
}
