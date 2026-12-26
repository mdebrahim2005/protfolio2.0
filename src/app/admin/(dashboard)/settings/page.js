import { AccountSettings } from "@/components/admin/account-settings";
import { AdminPage } from "@/components/admin/admin-page";
import { ResourceManager } from "@/components/admin/resource-manager";
import { SingleForm } from "@/components/admin/single-form";

export const metadata = { title: "Settings" };

export default function SettingsAdminPage() {
  return (
    <AdminPage title="Settings">
      <section>
        <h2 className="mb-6 text-subheading">Contact details</h2>
        <SingleForm name="contactDetails" path="/contact-details" />
      </section>
      <ResourceManager name="socialLinks" headingLevel="h2" />
      <AccountSettings />
    </AdminPage>
  );
}
