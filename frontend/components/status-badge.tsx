const styles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  processing: "bg-blue-50 text-blue-700 ring-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  delivered: "bg-green-50 text-green-700 ring-green-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
  paid: "bg-green-50 text-green-700 ring-green-200",
  refunded: "bg-neutral-100 text-neutral-700 ring-neutral-300",
  on_hold: "bg-orange-50 text-orange-700 ring-orange-200",
  partially_refunded: "bg-purple-50 text-purple-700 ring-purple-200",
  active: "bg-green-50 text-green-700 ring-green-200",
  inactive: "bg-neutral-100 text-neutral-600 ring-neutral-300",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
        styles[status] ?? "bg-neutral-100 text-neutral-700 ring-neutral-300"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
