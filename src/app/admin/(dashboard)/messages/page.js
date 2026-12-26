import { AdminPage } from "@/components/admin/admin-page";
import { MessageList } from "@/components/admin/message-list";

export const metadata = { title: "Messages" };

export default function MessagesAdminPage() {
  return (
    <AdminPage title="Messages">
      <MessageList />
    </AdminPage>
  );
}
