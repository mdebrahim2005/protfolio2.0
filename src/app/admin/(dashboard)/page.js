import { AdminPage } from "@/components/admin/admin-page";
import { Overview } from "@/components/admin/overview";

export const metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <AdminPage title="Overview">
      <Overview />
    </AdminPage>
  );
}
