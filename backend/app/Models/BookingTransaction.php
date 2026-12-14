<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BookingTransaction extends Model
{
    use SoftDeletes;

    public const RESERVATION_MINUTES = 15;

    protected $fillable = [
        'booking_code',
        'user_id',
        'patient_name',
        'patient_phone',
        'patient_gender',
        'doctor_id',
        'status',
        'expires_at',
        'started_at',
        'time_at',
        'sub_total',
        'tax_total',
        'grand_total',
        'proof',
    ];

    // $casts membuat kamu tidak perlu konversi manual
    protected $casts = [
        'started_at' => 'date',
        'time_at' => 'datetime:H:i',
        'expires_at' => 'datetime',
    ];

    public function scopeBlockingSlot($query)
    {
        return $query->where(function ($q) {
            $q->whereIn('status', ['Waiting', 'Approved'])
                ->orWhere(function ($pending) {
                    $pending->where('status', 'Pending')
                        ->where('expires_at', '>', now());
                });
        });
    }

    public function isExpiredPending(): bool
    {
        return $this->status === 'Pending'
            && ($this->expires_at === null || $this->expires_at->lte(now()));
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public static function generateBookingCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $maxIndex = strlen($alphabet) - 1;

        do {
            $suffix = '';
            for ($i = 0; $i < 8; $i++) {
                $suffix .= $alphabet[random_int(0, $maxIndex)];
            }
            $code = 'BK-' . $suffix;
        } while (self::withTrashed()->where('booking_code', $code)->exists());

        return $code;
    }

    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if (str_starts_with($digits, '62')) {
            return '0' . substr($digits, 2);
        }

        return $digits;
    }

    public function getProofAttribute($value)
    {
        if (!$value) {
            return null; // No image available
        }

        if ($this->user_id === null && $this->booking_code) {
            return url('/api/bookings/' . $this->booking_code . '/proof');
        }

        return $this->id ? url('/api/transactions/' . $this->id . '/proof') : null;
    }
}