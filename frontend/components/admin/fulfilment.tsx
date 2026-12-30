"use client";

import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { adminBtn, adminInput, Card } from "@/components/admin/ui";
import { ErrorNote } from "@/components/form";
import { api, errorMessage, formatPrice, Order } from "@/lib/api";

type Qty = Record<string, number>;
type Shipment = { id: number; courier: string; tracking_number: string; items: Qty; delivered_at: string | null };
type Refund = { id: number; amount: string; reason: string; items: Qty };
type Full = Order & { shipments?: Shipment[]; refunds?: Refund[] };

const count = (list: { items: Qty }[], id: number) => list.reduce((n, r) => n + (r.items[id] ?? 0), 0);

export function Fulfilment({ order, token, onChange }: { order: Full; token: string | null; onChange: (o: Order) => void }) {
  const confirm = useConfirm();
  const [ship, setShip] = useState<Record<string, string>>({});
  const [shipQty, setShipQty] = useState<Qty>({});
  const [refundQty, setRefundQty] = useState<Qty>({});
  const [reason, setReason] = useState("");
  const [restock, setRestock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const items = order.items ?? [];
  const shipments = order.shipments ?? [];
  const refunds = order.refunds ?? [];

  const send = async (path: string, body: object) => {
    setBusy(true);
    setError("");
    try {
      onChange(await api<Order>(path, { method: "POST", token, body }));
      setShip({}); setShipQty({}); setRefundQty({}); setReason("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const rows = (left: (id: number, q: number) => number, value: Qty, set: (v: Qty) => void) =>
    items.map((i) => {
      const max = Math.max(0, left(i.id, i.quantity));
      return (
        <label key={i.id} className="flex items-center justify-between gap-3 text-sm">
          <span>{i.product?.name ?? "Product removed"} ({max} left)</span>
          <input type="number" min={0} max={max} disabled={!max} value={value[i.id] ?? 0}
            onChange={(e) => set({ ...value, [i.id]: Number(e.target.value) })} className={`${adminInput} max-w-24`} />
        </label>
      );
    });

  const refund = async () => {
    const ok = await confirm({ title: "Create this refund?", message: "A refund cannot be undone.", confirmLabel: "Create refund", cancelLabel: "Go back", danger: true });
    if (ok) await send(`/admin/orders/${order.id}/refunds`, { items: refundQty, reason, restock });
  };

  return (
    <>
      <ErrorNote message={error} />
      {(order.status === "processing" || shipments.length > 0) && (
        <Card title="Shipments">
          {shipments.map((s) => (
            <div key={s.id} className="mb-3 flex items-center justify-between gap-3 text-sm">
              <span>{s.courier}, {s.tracking_number} ({Object.values(s.items).reduce((a, b) => a + b, 0)} units)</span>
              {s.delivered_at ? <span>Delivered</span> : (
                <button type="button" disabled={busy} className={adminBtn} onClick={() => send(`/admin/shipments/${s.id}/deliver`, {})}>Mark delivered</button>
              )}
            </div>
          ))}
          {order.status === "processing" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[["courier", "Courier"], ["tracking_number", "Tracking number"], ["length", "Length (cm)"], ["breadth", "Breadth (cm)"], ["height", "Height (cm)"], ["weight", "Weight (kg)"]].map(([key, label]) => (
                  <label key={key} className="text-sm">{label}
                    <input value={ship[key] ?? ""} onChange={(e) => setShip({ ...ship, [key]: e.target.value })} className={adminInput} />
                  </label>
                ))}
              </div>
              {rows((id, q) => q - count(shipments, id) - count(refunds, id), shipQty, setShipQty)}
              <button type="button" disabled={busy} className={adminBtn} onClick={() => send(`/admin/orders/${order.id}/shipments`, { ...ship, items: shipQty })}>Create shipment</button>
            </div>
          )}
        </Card>
      )}
      <Card title="Refunds">
        {refunds.map((r) => (<p key={r.id} className="mb-2 text-sm">{formatPrice(r.amount)}: {r.reason}</p>))}
        {["paid", "partially_refunded"].includes(order.payment_status) && (
          <div className="space-y-3">
            {rows((id, q) => q - count(refunds, id), refundQty, setRefundQty)}
            <input aria-label="Refund reason" placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} className={adminInput} />
            <label className="flex gap-2 text-sm"><input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} />Return to stock</label>
            <button type="button" disabled={busy} className={adminBtn} onClick={refund}>Create refund</button>
          </div>
        )}
      </Card>
    </>
  );
}
