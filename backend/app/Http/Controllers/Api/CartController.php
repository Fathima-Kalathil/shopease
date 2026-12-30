<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($this->cartPayload($request));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:20'],
        ]);

        $product = Product::where('is_active', true)->findOrFail($data['product_id']);
        $quantity = $data['quantity'] ?? 1;

        $item = CartItem::firstOrNew([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        $newQuantity = ($item->exists ? $item->quantity : 0) + $quantity;

        if ($newQuantity > $product->stock) {
            return response()->json(['message' => "Only {$product->stock} left in stock."], 422);
        }

        $item->quantity = $newQuantity;
        $item->save();

        return response()->json($this->cartPayload($request), 201);
    }

    public function update(Request $request, CartItem $cartItem): JsonResponse
    {
        abort_unless($cartItem->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        if ($data['quantity'] > $cartItem->product->stock) {
            return response()->json(['message' => "Only {$cartItem->product->stock} left in stock."], 422);
        }

        $cartItem->update(['quantity' => $data['quantity']]);

        return response()->json($this->cartPayload($request));
    }

    public function destroy(Request $request, CartItem $cartItem): JsonResponse
    {
        abort_unless($cartItem->user_id === $request->user()->id, 403);

        $cartItem->delete();

        return response()->json($this->cartPayload($request));
    }

    private function cartPayload(Request $request): array
    {
        $items = CartItem::with('product.category')
            ->where('user_id', $request->user()->id)
            ->orderBy('id')
            ->get();

        return [
            'items' => $items,
            'count' => (int) $items->sum('quantity'),
            'subtotal' => round($items->sum(fn ($i) => $i->quantity * $i->product->price), 2),
        ];
    }
}
