<?php

namespace App\Repositories;

use App\Models\BookingTransaction;

class BookingTransactionRepository
{

    public function getAll()
    {
        return BookingTransaction::where('status', '!=', 'Pending')
            ->with(['doctor', 'doctor.hospital', 'doctor.specialist', 'user'])
            ->latest()
            ->paginate(10);
    }

    public function getApprovedRevenue(): int
    {
        return (int) BookingTransaction::where('status', 'Approved')->sum('grand_total');
    }

    public function getAllForUser(int $userId)
    {
        return BookingTransaction::where('user_id', $userId)
            ->with(['doctor', 'doctor.hospital', 'doctor.specialist'])
            ->latest()
            ->paginate(10);
    }

    public function getByIdForManager(int $id)
    {
        return BookingTransaction::with(['doctor', 'doctor.hospital', 'doctor.specialist', 'user'])
            ->findOrFail($id);
    }

    public function getById(int $id, int $userId)
    {
        return BookingTransaction::where('id', $id)
            ->where('user_id', $userId)
            ->with(['doctor', 'doctor.hospital', 'doctor.specialist'])
            ->firstOrFail();
    }

    public function getForProof(int $id, ?int $userId = null)
    {
        return BookingTransaction::select(['id', 'proof'])
            ->when($userId !== null, fn ($q) => $q->where('user_id', $userId))
            ->findOrFail($id);
    }

    public function create(array $data)
    {
        return BookingTransaction::create($data);
    }

    public function updateStatus(int $id, string $status)
    {
        $transaction = $this->getByIdForManager($id);
        $transaction->update(['status' => $status]);
        return $transaction;
    }

    public function isTimeSlotTakenForDoctor(int $doctorId, string $date, string $time)
    {
        return BookingTransaction::blockingSlot()
            ->where('doctor_id', $doctorId)
            ->whereDate('started_at', $date)
            ->where('time_at', $time)
            ->exists();
    }

    public function findActivePendingForUserSlot(int $userId, int $doctorId, string $date, string $time): ?BookingTransaction
    {
        return BookingTransaction::where('user_id', $userId)
            ->where('doctor_id', $doctorId)
            ->whereDate('started_at', $date)
            ->where('time_at', $time)
            ->where('status', 'Pending')
            ->where('expires_at', '>', now())
            ->first();
    }

    public function findForUserForUpdate(int $id, int $userId): BookingTransaction
    {
        return BookingTransaction::where('id', $id)
            ->where('user_id', $userId)
            ->lockForUpdate()
            ->firstOrFail();
    }

    public function getByCode(string $bookingCode): BookingTransaction
    {
        return BookingTransaction::where('booking_code', $bookingCode)
            ->with(['doctor', 'doctor.hospital', 'doctor.specialist'])
            ->firstOrFail();
    }

    public function getByCodes(array $codes)
    {
        return BookingTransaction::whereIn('booking_code', $codes)
            ->with(['doctor', 'doctor.hospital', 'doctor.specialist'])
            ->latest()
            ->get();
    }

    public function getForProofByCode(string $bookingCode): BookingTransaction
    {
        return BookingTransaction::select(['id', 'booking_code', 'proof'])
            ->where('booking_code', $bookingCode)
            ->firstOrFail();
    }

    public function findByCodeForUpdate(string $bookingCode): BookingTransaction
    {
        return BookingTransaction::where('booking_code', $bookingCode)
            ->lockForUpdate()
            ->firstOrFail();
    }

    public function findActiveGuestPendingByCodeForDoctor(string $bookingCode, int $doctorId): ?BookingTransaction
    {
        return BookingTransaction::where('booking_code', $bookingCode)
            ->whereNull('user_id')
            ->where('doctor_id', $doctorId)
            ->where('status', 'Pending')
            ->where('expires_at', '>', now())
            ->lockForUpdate()
            ->first();
    }

}