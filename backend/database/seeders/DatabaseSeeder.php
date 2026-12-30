<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedCatalog();

        if (Order::count() === 0) {
            $this->seedOrders();
        }
    }

    private function seedUsers(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@shopease.test'],
            [
                'name' => 'Store Admin',
                'phone' => '+971501000001',
                'password' => Hash::make('Admin@12345'),
                'role' => 'admin',
            ]
        );

        $customers = [
            ['Demo Customer', 'customer@shopease.test', '+971502000001'],
            ['Aisha Rahman', 'aisha@example.test', '+971552000002'],
            ['Omar Khalid', 'omar@example.test', '+971522000003'],
            ['Priya Nair', 'priya@example.test', '+971562000004'],
            ['Liam Carter', 'liam@example.test', '+971542000005'],
        ];

        foreach ($customers as [$name, $email, $phone]) {
            User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'phone' => $phone,
                    'password' => Hash::make('Customer@12345'),
                    'role' => 'customer',
                ]
            );
        }
    }

    private function seedCatalog(): void
    {
        // name, price, compare price (or null), description
        $catalog = [
            'Electronics' => [
                ['Wireless Headphones', 289.00, 349.00, 'Over-ear Bluetooth headphones with noise reduction and 30-hour battery life.'],
                ['Smart Watch', 459.00, null, 'Fitness tracking, heart rate monitor and phone notifications on your wrist.'],
                ['Portable Speaker', 179.00, 219.00, 'Water-resistant speaker with deep bass and 12 hours of playback.'],
                ['Power Bank 20,000 mAh', 99.00, null, 'Fast-charging power bank with two USB-C ports.'],
            ],
            'Fashion' => [
                ['Classic Denim Jacket', 229.00, 289.00, 'Timeless denim jacket with a relaxed, comfortable fit.'],
                ['Running Sneakers', 319.00, null, 'Lightweight sneakers with a cushioned sole, built for daily runs.'],
                ['Leather Wallet', 109.00, 139.00, 'Slim genuine leather wallet with six card slots.'],
                ['Canvas Backpack', 149.00, null, 'Durable everyday backpack with a padded 15-inch laptop sleeve.'],
            ],
            'Home & Kitchen' => [
                ['Ceramic Coffee Mug Set', 85.00, null, 'Set of four handmade ceramic mugs, dishwasher safe.'],
                ['Non-stick Frying Pan', 125.00, 159.00, 'Durable 28 cm pan with an even-heating base, easy to clean.'],
                ['Table Lamp', 155.00, null, 'Warm LED lamp with an adjustable arm and touch dimmer.'],
                ['Cotton Bath Towels', 95.00, 120.00, 'Set of three soft, quick-drying cotton towels.'],
            ],
            'Books & Stationery' => [
                ['Hardcover Notebook', 45.00, null, 'A5 notebook with 200 dotted pages and a ribbon bookmark.'],
                ['Gel Pen Pack', 36.00, 45.00, 'Pack of 10 smooth-writing gel pens in assorted colours.'],
                ['Desk Organizer', 72.00, null, 'Wooden organizer for pens, notes and your phone.'],
                ['Weekly Planner', 39.00, null, 'Undated weekly planner with goal and habit trackers.'],
            ],
        ];

        foreach ($catalog as $categoryName => $items) {
            $category = Category::updateOrCreate(
                ['slug' => Str::slug($categoryName)],
                ['name' => $categoryName]
            );

            foreach ($items as [$name, $price, $compare, $description]) {
                $slug = Str::slug($name);

                Product::updateOrCreate(
                    ['slug' => $slug],
                    [
                        'category_id' => $category->id,
                        'name' => $name,
                        'description' => $description,
                        'price' => $price,
                        'compare_price' => $compare,
                        'stock' => rand(12, 60),
                        'image_url' => "https://picsum.photos/seed/{$slug}/600/600",
                        'is_active' => true,
                    ]
                );
            }
        }

        // One product with low stock so the admin "Low stock" list has something to show.
        Product::where('slug', 'smart-watch')->update(['stock' => 3]);
    }

    private function seedOrders(): void
    {
        $customers = User::where('role', 'customer')->get();
        $products = Product::all();
        $statuses = ['delivered', 'delivered', 'delivered', 'shipped', 'processing', 'pending', 'cancelled'];

        for ($i = 0; $i < 18; $i++) {
            $customer = $customers->random();
            $date = Carbon::now()->subDays(rand(0, 6))->subMinutes(rand(0, 600));

            $lines = [];
            $total = 0;

            foreach ($products->random(rand(1, 3)) as $product) {
                $quantity = rand(1, 3);
                $lines[] = [$product, $quantity];
                $total += $product->price * $quantity;
            }

            $status = $statuses[array_rand($statuses)];

            $order = new Order([
                'user_id' => $customer->id,
                'total' => round($total, 2),
                'status' => $status,
                'payment_status' => $status === 'cancelled' ? 'refunded' : 'paid',
                'payment_method' => 'Visa ending in 4242',
                'payment_reference' => 'SE'.strtoupper(Str::random(10)),
                'shipping_name' => $customer->name,
                'shipping_phone' => $customer->phone,
                'shipping_address' => 'Villa '.rand(1, 90).', Al Reem Island, Abu Dhabi',
            ]);
            $order->created_at = $date;
            $order->updated_at = $date;
            $order->save();

            foreach ($lines as [$product, $quantity]) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'price' => $product->price,
                ]);
            }
        }
    }
}
