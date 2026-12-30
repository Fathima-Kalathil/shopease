<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $ids = WishlistItem::where('user_id', $request->user()->id)->pluck('product_id');

        $products = Product::with('category')
            ->whereIn('id', $ids)
            ->where('is_active', true)
            ->orderByDesc('id')
            ->get();

        return response()->json($products);
    }

    public function toggle(Request $request, Product $product): JsonResponse
    {
        $existing = WishlistItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existing) {
            $existing->delete();

            return response()->json(['wishlisted' => false]);
        }

        WishlistItem::create([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
        ]);

        return response()->json(['wishlisted' => true]);
    }
}
