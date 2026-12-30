import { formatPrice } from "@/lib/api";

export function Price({
  price,
  compare,
  large = false,
}: {
  price: string | number;
  compare?: string | number | null;
  large?: boolean;
}) {
  const hasDiscount = compare != null && Number(compare) > Number(price);

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={large ? "text-2xl font-semibold" : "text-sm font-semibold"}>{formatPrice(price)}</span>
      {hasDiscount && (
        <span className={`${large ? "text-base" : "text-xs"} text-neutral-400 line-through`}>
          {formatPrice(compare)}
        </span>
      )}
    </div>
  );
}
