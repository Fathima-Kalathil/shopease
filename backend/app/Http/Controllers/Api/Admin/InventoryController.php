<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    private const LOW = 5;

    public function index(Request $request)
    {
        $query = Product::query()->orderBy('stock')->orderBy('name');

        match ($request->query('filter')) {
            'low' => $query->whereBetween('stock', [1, self::LOW]),
            'out' => $query->where('stock', '<=', 0),
            default => null,
        };

        if ($term = trim((string) $request->query('search'))) {
            $query->where('name', 'like', "%{$term}%");
        }

        return response()->json($query->paginate(15, ['id', 'name', 'stock'])->toArray() + ['counts' => [
            'all' => Product::count(),
            'low' => Product::whereBetween('stock', [1, self::LOW])->count(),
            'out' => Product::where('stock', '<=', 0)->count(),
        ]]);
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate(['stock' => ['required', 'integer', 'min:0', 'max:100000']]);
        $product->forceFill($data)->save();

        return response()->json($product->only('id', 'name', 'stock'));
    }
}
