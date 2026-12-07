<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class BookingTransaction extends Model
{
    use SoftDeletes;

    public const RESERVATION_MINUTES = 15;

    protected $fillable = [
        'user_id',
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

    public function getProofAttribute($value)
    {
        if (!$value) {
            return null; // No image available
        }

        return $this->id ? url('/api/transactions/' . $this->id . '/proof') : null;
    }
}