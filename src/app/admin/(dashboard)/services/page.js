import { AdminPage } from "@/components/admin/admin-page";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Services" };

export default function ServicesAdminPage() {
  return (
    <AdminPage title="Services and process">
      <ResourceManager name="services" headingLevel="h2" />
      <ResourceManager name="processSteps" headingLevel="h2" />
    </AdminPage>
  );
}
