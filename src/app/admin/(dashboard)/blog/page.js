import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Blog" };

export default function BlogAdminPage() {
  return <ResourceManager name="posts" />;
}
