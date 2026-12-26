import { AdminPage } from "@/components/admin/admin-page";
import { SingleForm } from "@/components/admin/single-form";

export const metadata = { title: "SEO" };

const pages = [
  { path: "home", label: "Home page" },
  { path: "projects", label: "Projects page" },
  { path: "blog", label: "Blog page" },
];

export default function SeoAdminPage() {
  return (
    <AdminPage title="SEO" intro="How these pages look in search results and when shared. Projects and posts use their own title and summary.">
      {pages.map((page) => (
        <section key={page.path}>
          <h2 className="mb-6 text-subheading">{page.label}</h2>
          <SingleForm name="seo" path={`/seo/${page.path}`} />
        </section>
      ))}
    </AdminPage>
  );
}
