<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Validation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $request->merge(['phone' => Validation::phone($request->input('phone'))]);

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255', 'regex:'.Validation::NAME],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'regex:'.Validation::PHONE],
            'password' => ['required', 'string', Password::min(8)->letters()->numbers()],
        ], Validation::MESSAGES);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'password' => $data['password'],
            'role' => 'customer',
        ]);

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('auth')->plainTextToken,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The email or password is incorrect.'],
            ]);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('auth')->plainTextToken,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $request->merge(['phone' => Validation::phone($request->input('phone'))]);

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:255', 'regex:'.Validation::NAME],
            'phone' => ['nullable', 'string', 'regex:'.Validation::PHONE],
        ], Validation::MESSAGES);

        $request->user()->update($data);

        return response()->json($request->user()->fresh());
    }

    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);

        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Your current password is incorrect.'],
            ]);
        }

        $user->update(['password' => $data['password']]);

        return response()->json(['message' => 'Password updated.']);
    }

    /**
     * Step 1 of "Forgot password". The link is sent with Laravel's mailer.
     * With the default MAIL_MAILER=log the email is written to storage/logs/laravel.log.
     * In the local environment the link is also returned so the demo works without an email server.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        $response = ['message' => 'If that email is registered, we have sent a link to reset your password.'];

        $user = User::where('email', $data['email'])->first();

        if (! $user) {
            return response()->json($response);
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => Hash::make($token), 'created_at' => now()]
        );

        $url = rtrim(config('app.frontend_url', 'http://localhost:3000'), '/')
            .'/reset-password?token='.$token.'&email='.urlencode($user->email);

        try {
            Mail::raw(
                "Hi {$user->name},\n\nUse this link to choose a new password (valid for 60 minutes):\n{$url}\n\nIf you did not ask for this, you can ignore this email.",
                fn ($message) => $message->to($user->email)->subject('Reset your ShopEase password')
            );
        } catch (\Throwable $e) {
            report($e);
        }

        if (app()->environment('local')) {
            $response['demo_reset_url'] = $url;
        }

        return response()->json($response);
    }

    /** Step 2 of "Forgot password". */
    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);

        $invalid = ValidationException::withMessages([
            'email' => ['This reset link is invalid or has expired. Please request a new one.'],
        ]);

        $row = DB::table('password_reset_tokens')->where('email', $data['email'])->first();

        if (! $row
            || ! Hash::check($data['token'], $row->token)
            || Carbon::parse($row->created_at)->addMinutes(60)->isPast()) {
            throw $invalid;
        }

        $user = User::where('email', $data['email'])->first();

        if (! $user) {
            throw $invalid;
        }

        $user->update(['password' => $data['password']]);
        $user->tokens()->delete();
        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

        return response()->json(['message' => 'Your password has been reset. You can sign in now.']);
    }
}
