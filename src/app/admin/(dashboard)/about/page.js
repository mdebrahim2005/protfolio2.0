import { AdminPage } from "@/components/admin/admin-page";
import { SingleForm } from "@/components/admin/single-form";

export const metadata = { title: "About" };

export default function AboutAdminPage() {
  return (
    <AdminPage title="About" intro="The top of the home page and the About section.">
      <SingleForm name="profile" path="/profile" />
    </AdminPage>
  );
}
