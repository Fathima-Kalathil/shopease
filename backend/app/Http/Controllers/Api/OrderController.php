<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Support\Validation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $orders = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($orders);
    }

    public function show(Request $request, Order $order): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        return response()->json($order->load('items.product'));
    }

    public function store(Request $request): JsonResponse
    {
        $request->merge([
            'shipping_phone' => Validation::phone($request->input('shipping_phone')),
            'card_number' => preg_replace('/\D/', '', (string) $request->input('card_number')),
        ]);

        $data = $request->validate([
            'shipping_name' => ['required', 'string', 'min:2', 'max:255', 'regex:'.Validation::NAME],
            'shipping_phone' => ['required', 'string', 'regex:'.Validation::PHONE],
            'shipping_address' => ['required', 'string', 'min:10', 'max:500'],
            'card_holder' => ['required', 'string', 'min:2', 'max:100'],
            'card_number' => ['required', 'digits:16'],
            'card_expiry' => ['required', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/'],
            'card_cvv' => ['required', 'digits_between:3,4'],
        ], Validation::MESSAGES);

        $card = $data['card_number'];

        if (! Validation::passesLuhn($card)) {
            throw ValidationException::withMessages([
                'card_number' => ['Enter a valid card number.'],
            ]);
        }

        [$month, $year] = explode('/', $data['card_expiry']);

        if (Carbon::createFromDate(2000 + (int) $year, (int) $month, 1)->endOfMonth()->isPast()) {
            throw ValidationException::withMessages([
                'card_expiry' => ['This card has expired.'],
            ]);
        }

        $user = $request->user();
        $cartItems = CartItem::with('product')->where('user_id', $user->id)->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty.'], 422);
        }

        // Mock payment: this test card is always declined, every other card succeeds.
        // The card number is only checked here, it is never stored.
        if ($card === '4000000000000002') {
            return response()->json(['message' => 'Payment declined. Please try another card.'], 402);
        }

        $order = DB::transaction(function () use ($cartItems, $user, $data, $card) {
            $total = 0;
            $lockedProducts = [];

            foreach ($cartItems as $item) {
                $product = Product::lockForUpdate()->find($item->product_id);

                if (! $product || ! $product->is_active || $product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => ["Not enough stock for {$item->product->name}."],
                    ]);
                }

                $lockedProducts[$item->id] = $product;
                $total += $product->price * $item->quantity;
            }

            $order = Order::create([
                'user_id' => $user->id,
                'total' => round($total, 2),
                'status' => 'pending',
                'payment_status' => 'paid',
                'payment_method' => Validation::cardBrand($card).' ending in '.substr($card, -4),
                'payment_reference' => 'SE'.strtoupper(Str::random(10)),
                'shipping_name' => $data['shipping_name'],
                'shipping_phone' => $data['shipping_phone'],
                'shipping_address' => $data['shipping_address'],
            ]);

            foreach ($cartItems as $item) {
                $product = $lockedProducts[$item->id];

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $item->quantity,
                    'price' => $product->price,
                ]);

                $product->decrement('stock', $item->quantity);
            }

            CartItem::where('user_id', $user->id)->delete();

            return $order;
        });

        return response()->json($order->load('items.product'), 201);
    }

    public function cancel(Request $request, Order $order): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        if (! in_array($order->status, ['pending', 'processing', 'on_hold'], true) || $order->shipments()->exists()) {
            return response()->json(['message' => 'This order can no longer be cancelled.'], 422);
        }

        $order->cancelAndRestock();

        return response()->json($order->fresh()->load('items.product'));
    }
}
