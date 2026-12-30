<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FulfilmentController extends Controller
{
    public function ship(Request $request, Order $order)
    {
        $size = ['required', 'numeric', 'gt:0', 'max:10000'];
        $data = $request->validate([
            'courier' => ['required', 'string', 'max:80'],
            'tracking_number' => ['required', 'string', 'max:80'],
            'length' => $size, 'breadth' => $size, 'height' => $size, 'weight' => $size,
            'items' => ['required', 'array'],
            'items.*' => ['integer', 'min:0'],
        ]);

        return DB::transaction(function () use ($order, $data) {
            $order = Order::lockForUpdate()->findOrFail($order->id);
            abort_unless($order->status === 'processing', 422, 'Accept the order before shipping it.');

            $data['items'] = array_filter($data['items']);
            abort_if(! $data['items'], 422, 'Choose at least one item to ship.');
            foreach ($data['items'] as $id => $qty) {
                abort_if($qty > $this->toShip($order, $id), 422, 'That is more than is left to ship.');
            }

            $order->shipments()->create($data);

            return $this->sync($order);
        });
    }

    public function deliver(Shipment $shipment)
    {
        $shipment->update(['delivered_at' => $shipment->delivered_at ?? now()]);

        return $this->sync(Order::findOrFail($shipment->order_id));
    }

    public function refund(Request $request, Order $order)
    {
        $data = $request->validate([
            'reason' => ['required', 'string', 'max:255'],
            'restock' => ['required', 'boolean'],
            'items' => ['required', 'array'],
            'items.*' => ['integer', 'min:0'],
        ]);

        return DB::transaction(function () use ($order, $data) {
            $order = Order::lockForUpdate()->findOrFail($order->id);
            abort_unless(in_array($order->payment_status, ['paid', 'partially_refunded'], true), 422, 'This order cannot be refunded.');

            $data['items'] = array_filter($data['items']);
            abort_if(! $data['items'], 422, 'Choose at least one item to refund.');
            $data['amount'] = 0;
            foreach ($data['items'] as $id => $qty) {
                $item = $order->items()->findOrFail($id);
                abort_if($qty > $item->quantity - $this->sum($order->refunds, $id), 422, 'That is more than can be refunded.');
                $data['amount'] += $qty * $item->price;
                if ($data['restock']) {
                    $item->product?->increment('stock', $qty);
                }
            }

            $order->refunds()->create($data);

            return $this->sync($order);
        });
    }

    private function sum($records, $id): int
    {
        return (int) $records->sum(fn ($r) => $r->items[$id] ?? 0);
    }

    private function toShip(Order $order, $id): int
    {
        $item = $order->items()->findOrFail($id);

        return max(0, $item->quantity - $this->sum($order->shipments, $id) - $this->sum($order->refunds, $id));
    }

    /** Work out order and payment status from its shipments and refunds. */
    private function sync(Order $order)
    {
        $order->load(['items', 'shipments', 'refunds']);
        $allRefunded = $order->items->every(fn ($i) => $this->sum($order->refunds, $i->id) >= $i->quantity);
        $allShipped = $order->items->every(fn ($i) => $this->toShip($order, $i->id) === 0);

        if ($order->refunds->isNotEmpty()) {
            $order->payment_status = $allRefunded ? 'refunded' : 'partially_refunded';
        }
        if ($order->shipments->isEmpty()) {
            $order->status = $allRefunded ? 'cancelled' : $order->status;
        } elseif ($allShipped) {
            $order->status = $order->shipments->every(fn ($s) => $s->delivered_at) ? 'delivered' : 'shipped';
        }
        $order->save();

        return response()->json($order->load(['items.product', 'user:id,name,email,phone']));
    }
}
