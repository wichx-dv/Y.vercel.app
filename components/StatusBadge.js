import { CheckCircleIcon, ClockIcon, CircleDashedIcon } from "./Icons";

const CONFIG = {
  paid: {
    className:
      "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20",
    label: "จ่ายแล้ว",
    Icon: CheckCircleIcon,
  },
  pending_review: {
    className:
      "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
    label: "รอตรวจสอบ",
    Icon: ClockIcon,
  },
  unpaid: {
    className:
      "bg-neutral-100 text-neutral-600 ring-1 ring-inset ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:ring-neutral-700",
    label: "ยังไม่จ่าย",
    Icon: CircleDashedIcon,
  },
};

export default function StatusBadge({ status }) {
  const { className, label, Icon } = CONFIG[status] || CONFIG.unpaid;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
