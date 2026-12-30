<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public const STATUSES = ['pending', 'processing', 'on_hold', 'shipped', 'delivered', 'cancelled'];

    public function index(Request $request): JsonResponse
    {
        $query = Order::with('user:id,name,email')->withCount('items')->orderByDesc('id');

        if (in_array($request->query('status'), self::STATUSES, true)) {
            $query->where('status', $request->query('status'));
        }

        if ($term = ltrim(trim((string) $request->query('search')), '#')) {
            $query->where(fn ($q) => $q
                ->where('id', ctype_digit($term) ? (int) $term : 0)
                ->orWhere('shipping_name', 'like', "%{$term}%")
                ->orWhereHas('user', fn ($u) => $u
                    ->where('name', 'like', "%{$term}%")
                    ->orWhere('email', 'like', "%{$term}%")));
        }

        $counts = Order::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return response()->json($query->paginate(10)->withQueryString()->toArray() + ['counts' => $counts]);
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json($order->load(['items.product', 'user:id,name,email,phone']));
    }

    public function update(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
        ]);

        $allowed = [
            'pending' => ['processing', 'on_hold', 'cancelled'],
            'on_hold' => ['processing', 'cancelled'],
            'processing' => ['shipped', 'on_hold', 'cancelled'],
            'shipped' => ['delivered'],
        ];

        if (! in_array($data['status'], $allowed[$order->status] ?? [], true)) {
            return response()->json(['message' => 'That status change is not allowed for this order.'], 422);
        }

        if ($order->shipments()->exists()) {
            return response()->json(['message' => 'This order has shipments. Update them instead.'], 422);
        }

        $data['status'] === 'cancelled'
            ? $order->cancelAndRestock()
            : $order->update(['status' => $data['status']]);

        return response()->json($order->fresh()->load(['items.product', 'user:id,name,email,phone']));
    }
}
