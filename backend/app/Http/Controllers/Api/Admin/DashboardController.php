<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $sales = [];

        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i)->toDateString();

            $dayOrders = fn () => Order::whereDate('created_at', $date)->where('status', '!=', 'cancelled');

            $sales[] = [
                'date' => $date,
                'label' => Carbon::parse($date)->format('d M'),
                'revenue' => round((float) $dayOrders()->sum('total'), 2),
                'orders' => $dayOrders()->count(),
                'items' => (int) OrderItem::whereHas(
                    'order',
                    fn ($q) => $q->whereDate('created_at', $date)->where('status', '!=', 'cancelled')
                )->sum('quantity'),
            ];
        }

        $topProducts = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->where('orders.status', '!=', 'cancelled')
            ->groupBy('products.id', 'products.name', 'products.image_url')
            ->select('products.id', 'products.name', 'products.image_url', DB::raw('SUM(order_items.quantity) as sold'))
            ->orderByDesc('sold')
            ->limit(5)
            ->get();

        return response()->json([
            'totals' => [
                'orders' => Order::count(),
                'revenue' => round((float) Order::where('status', '!=', 'cancelled')->sum('total'), 2),
                'customers' => User::where('role', 'customer')->count(),
                'products' => Product::count(),
                'pending_orders' => Order::whereIn('status', ['pending', 'processing'])->count(),
                'low_stock' => Product::where('stock', '<=', 5)->count(),
            ],
            'sales' => $sales,
            'recent_orders' => Order::with('user:id,name,email')->latest()->limit(6)->get(),
            'top_products' => $topProducts,
            'low_stock' => Product::where('stock', '<=', 5)
                ->orderBy('stock')
                ->limit(6)
                ->get(['id', 'name', 'stock', 'image_url']),
        ]);
    }
}
