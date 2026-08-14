"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GridIcon, ClockIcon, GearIcon, UsersIcon } from "./Icons";

const TABS = [
  { href: "/admin", label: "ภาพรวม", icon: GridIcon },
  { href: "/admin/pending", label: "รอตรวจสอบ", icon: ClockIcon },
  { href: "/admin/settings", label: "ตั้งค่า", icon: GearIcon },
  { href: "/admin/users", label: "จัดการสมาชิก", icon: UsersIcon },
];

export default function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-neutral-200/70 bg-white p-1 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      {TABS.map((tab) => {
        const isActive = tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
