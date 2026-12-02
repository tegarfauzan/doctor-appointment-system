<?php

namespace App\Repositories;

use App\Models\BookingTransaction;

class BookingTransactionRepository
{

    public function getAll()
    {
        return BookingTransaction::with(['doctor', 'doctor.hospital', 'doctor.specialist', 'user'])
            ->latest()
            ->paginate(10);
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
        return BookingTransaction::where('doctor_id', $doctorId)
            ->where('started_at', $date)
            ->where('time_at', $time)
            ->exists();
    }

}