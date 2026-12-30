<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('courier', 80);
            $t->string('tracking_number', 80);
            foreach (['length', 'breadth', 'height', 'weight'] as $c) {
                $t->decimal($c, 8, 2);
            }
            $t->json('items');
            $t->timestamp('delivered_at')->nullable();
            $t->timestamps();
        });
        Schema::create('refunds', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->json('items');
            $t->decimal('amount', 10, 2);
            $t->string('reason');
            $t->boolean('restock');
            $t->timestamps();
        });
        Schema::table('orders', fn (Blueprint $t) => $t->string('payment_status', 30)->default('paid')->change());
    }
};
