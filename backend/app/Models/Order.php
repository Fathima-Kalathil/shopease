<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Order extends Model
{
    protected $fillable = [
        'user_id', 'total', 'status', 'payment_status', 'payment_method', 'payment_reference',
        'shipping_name', 'shipping_phone', 'shipping_address',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected $with = ['shipments', 'refunds'];

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Cancel the order, put the stock back and mark a paid order as refunded.
     */
    public function cancelAndRestock(): void
    {
        if ($this->status === 'cancelled' || $this->shipments()->exists()) {
            return;
        }

        DB::transaction(function () {
            $left = [];
            $amount = 0;
            foreach ($this->items()->with('product')->get() as $item) {
                $qty = $item->quantity - $this->refunds()->get()->sum(fn ($r) => $r->items[$item->id] ?? 0);
                if ($qty > 0) {
                    $item->product?->increment('stock', $qty);
                    $left[$item->id] = $qty;
                    $amount += $qty * $item->price;
                }
            }

            if ($left && in_array($this->payment_status, ['paid', 'partially_refunded'], true)) {
                $this->refunds()->create(['items' => $left, 'amount' => $amount, 'reason' => 'Order cancelled', 'restock' => true]);
            }

            $this->update([
                'status' => 'cancelled',
                'payment_status' => in_array($this->payment_status, ['paid', 'partially_refunded'], true) ? 'refunded' : $this->payment_status,
            ]);
        });
    }
}
