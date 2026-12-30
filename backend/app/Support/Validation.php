<?php

namespace App\Support;

/**
 * Shared validation rules so the register form, profile, addresses and checkout
 * all use exactly the same checks.
 */
final class Validation
{
    /** UAE mobile (+971 5X XXX XXXX) or India mobile (+91 followed by 10 digits starting 6-9). */
    public const PHONE = '/^\+(9715\d{8}|91[6-9]\d{9})$/';

    /** Letters, spaces, dots, hyphens and apostrophes. Must start with a letter. */
    public const NAME = '/^[\pL][\pL\s.\'-]*$/u';

    public const EMIRATES = [
        'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah',
    ];

    public const MESSAGES = [
        'name.regex' => 'Name can only contain letters, spaces, dots and hyphens.',
        'shipping_name.regex' => 'Name can only contain letters, spaces, dots and hyphens.',
        'phone.regex' => 'Enter a valid mobile number: UAE (+971 5X XXX XXXX) or India (+91 and 10 digits).',
        'shipping_phone.regex' => 'Enter a valid mobile number: UAE (+971 5X XXX XXXX) or India (+91 and 10 digits).',
        'email.unique' => 'An account with this email already exists.',
        'shipping_address.min' => 'Please enter the full address (building, street and area).',
        'line1.min' => 'Please enter the full address (building, street and area).',
        'card_number.digits' => 'Card number must have 16 digits.',
        'card_cvv.digits_between' => 'CVV must be 3 or 4 digits.',
    ];

    /** Removes spaces and dashes so "+971 50 200 0001" and "+971502000001" are treated the same. */
    public static function phone(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return preg_replace('/[\s-]/', '', (string) $value);
    }

    /** Luhn checksum used by real card numbers. */
    public static function passesLuhn(string $number): bool
    {
        $sum = 0;
        $double = false;

        for ($i = strlen($number) - 1; $i >= 0; $i--) {
            $digit = (int) $number[$i];

            if ($double) {
                $digit *= 2;
                if ($digit > 9) {
                    $digit -= 9;
                }
            }

            $sum += $digit;
            $double = ! $double;
        }

        return $sum % 10 === 0;
    }

    public static function cardBrand(string $number): string
    {
        return match (true) {
            str_starts_with($number, '4') => 'Visa',
            preg_match('/^(5[1-5]|2[2-7])/', $number) === 1 => 'Mastercard',
            default => 'Card',
        };
    }
}
