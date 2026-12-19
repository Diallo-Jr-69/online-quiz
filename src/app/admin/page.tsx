import AdminConsole from "./AdminConsole";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const access = await requireAdmin();
  return <AdminConsole initialUnlocked={!access.error} />;
}
