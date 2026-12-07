<?php

namespace App\Services;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Repositories\BookingTransactionRepository;
use App\Repositories\DoctorRepository;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingTransactionService
{

    private BookingTransactionRepository $bookingTransactionRepository;
    private DoctorRepository $doctorRepository;

    public function __construct(
        BookingTransactionRepository $bookingTransactionRepository,
        DoctorRepository $doctorRepository
    )
    {
        $this->bookingTransactionRepository = $bookingTransactionRepository;
        $this->doctorRepository = $doctorRepository;
    }

    public function getAll()
    {
        return $this->bookingTransactionRepository->getAll();
    }

    public function getAllForUser(int $userId)
    {
        return $this->bookingTransactionRepository->getAllForUser($userId);
    }

    public function getByIdForManager(int $id)
    {
        return $this->bookingTransactionRepository->getByIdForManager($id);
    }

    public function getById(int $id, int $userId)
    {
        return $this->bookingTransactionRepository->getById($id, $userId);
    }

    public function getForProof(int $id, ?int $userId = null)
    {
        return $this->bookingTransactionRepository->getForProof($id, $userId);
    }

    // disini sulit karena ada banyak logic yang harus dilakukan, mulai dari validasi, pengecekan jadwal, perhitungan harga, dan upload bukti pembayaran
    public function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            Doctor::whereKey($data['doctor_id'])->lockForUpdate()->firstOrFail();

            // pastikan user_id diisi dengan user yang sedang login
            $userId = auth()->id();
            $hasProof = isset($data['proof']) && $data['proof'] instanceof UploadedFile;

            if (!$hasProof) {
                $existing = $this->bookingTransactionRepository->findActivePendingForUserSlot(
                    $userId,
                    (int) $data['doctor_id'],
                    $data['started_at'],
                    $data['time_at']
                );
                if ($existing) {
                    return $existing;
                }
            }

            if ($this->bookingTransactionRepository->isTimeSlotTakenForDoctor((int) $data['doctor_id'], $data['started_at'], $data['time_at'])) {
                throw ValidationException::withMessages([
                    'time_at' => ['Waktu yang dipilih untuk dokter ini sudah terisi.']
                ]);
            }

            $doctor = $this->doctorRepository->getById($data['doctor_id'], ['*']);

            $price = $doctor->specialist->price;
            $tax = (int) round($price * 0.11);
            $grand = $price + $tax;

            $data['user_id'] = $userId;
            $data['sub_total'] = $price;
            $data['tax_total'] = $tax;
            $data['grand_total'] = $grand;

            if ($hasProof) {
                $data['status'] = 'Waiting';
                $data['expires_at'] = null;
                $data['proof'] = $this->uploadProof($data['proof']);
            } else {
                $data['status'] = 'Pending';
                $data['expires_at'] = now()->addMinutes(BookingTransaction::RESERVATION_MINUTES);
                $data['proof'] = null;
            }

            return $this->bookingTransactionRepository->create($data);
        });
    }

    public function uploadPaymentProof(int $id, int $userId, UploadedFile $proof): BookingTransaction
    {
        $transactionId = DB::transaction(function () use ($id, $userId, $proof) {
            $transaction = $this->bookingTransactionRepository->findForUserForUpdate($id, $userId);

            if ($transaction->status !== 'Pending') {
                throw ValidationException::withMessages([
                    'proof' => ['Transaksi ini tidak lagi menunggu bukti pembayaran.']
                ]);
            }

            if ($transaction->isExpiredPending()) {
                throw ValidationException::withMessages([
                    'time_at' => ['Waktu reservasi 15 menit telah habis. Silakan pilih jadwal kembali.']
                ]);
            }

            $proofPath = $this->uploadProof($proof);
            $transaction->update([
                'proof' => $proofPath,
                'status' => 'Waiting',
                'expires_at' => null,
            ]);

            return $transaction->id;
        });

        return $this->bookingTransactionRepository->getById($transactionId, $userId);
    }

    private function uploadProof(UploadedFile $file)
    {
        return $file->store('proofs', 'local');
    }

    public function updateStatus(int $id, string $status)
    {
        if (!in_array($status, ['Approved', 'Rejected'])) {
            throw ValidationException::withMessages([
                'status' => ['Invalid status value.']
            ]);
        }

        $transaction = $this->bookingTransactionRepository->getByIdForManager($id);
        if ($transaction->status !== 'Waiting') {
            throw ValidationException::withMessages([
                'status' => ['Hanya transaksi berstatus Waiting yang dapat diperbarui.']
            ]);
        }

        return $this->bookingTransactionRepository->updateStatus($id, $status);
    }

}