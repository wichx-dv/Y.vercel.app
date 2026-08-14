import { requireAdmin } from "@/lib/auth";
import { ShieldIcon } from "@/components/Icons";
import AdminTabs from "@/components/AdminTabs";

export default async function AdminLayout({ children }) {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-neutral-700 to-neutral-900 text-white dark:from-neutral-600 dark:to-neutral-800">
          <ShieldIcon className="h-4.5 w-4.5" />
        </span>
        <h1 className="text-lg font-semibold">แอดมิน</h1>
      </div>

      <AdminTabs />

      {children}
    </div>
  );
}
