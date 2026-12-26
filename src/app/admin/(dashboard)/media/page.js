import { AdminPage } from "@/components/admin/admin-page";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata = { title: "Media" };

export default function MediaAdminPage() {
  return (
    <AdminPage title="Media">
      <MediaLibrary />
    </AdminPage>
  );
}
