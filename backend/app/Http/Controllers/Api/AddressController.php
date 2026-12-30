<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Support\Validation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Address::where('user_id', $request->user()->id)
                ->orderByDesc('is_default')
                ->orderByDesc('id')
                ->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);
        $userId = $request->user()->id;

        $isFirst = ! Address::where('user_id', $userId)->exists();
        $makeDefault = $isFirst || ($data['is_default'] ?? false);

        if ($makeDefault) {
            Address::where('user_id', $userId)->update(['is_default' => false]);
        }

        $address = Address::create([
            ...$data,
            'user_id' => $userId,
            'is_default' => $makeDefault,
        ]);

        return response()->json($address, 201);
    }

    public function update(Request $request, Address $address): JsonResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        $data = $this->validated($request);

        if ($data['is_default'] ?? false) {
            Address::where('user_id', $address->user_id)->update(['is_default' => false]);
        }

        $address->update($data);

        return response()->json($address->fresh());
    }

    public function destroy(Request $request, Address $address): JsonResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        $address->delete();

        return response()->json(['message' => 'Address removed.']);
    }

    private function validated(Request $request): array
    {
        $request->merge(['phone' => Validation::phone($request->input('phone'))]);

        return $request->validate([
            'label' => ['required', Rule::in(['Home', 'Work', 'Other'])],
            'name' => ['required', 'string', 'min:2', 'max:255', 'regex:'.Validation::NAME],
            'phone' => ['required', 'string', 'regex:'.Validation::PHONE],
            'line1' => ['required', 'string', 'min:10', 'max:500'],
            'city' => ['required', 'string', 'min:2', 'max:120'],
            'state' => ['required', Rule::in(Validation::EMIRATES)],
            'is_default' => ['nullable', 'boolean'],
        ], Validation::MESSAGES);
    }
}
