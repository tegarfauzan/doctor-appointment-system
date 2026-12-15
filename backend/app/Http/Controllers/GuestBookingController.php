<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookingTransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Models\BookingTransaction;
use App\Services\BookingTransactionService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;

class GuestBookingController extends Controller
{
    private BookingTransactionService $bookingTransactionService;

    public function __construct(BookingTransactionService $bookingTransactionService)
    {
        $this->bookingTransactionService = $bookingTransactionService;
    }

    public function store(BookingTransactionRequest $request)
    {
        $transaction = $this->bookingTransactionService->create(
            Arr::only($request->validated(), ['doctor_id', 'started_at', 'time_at', 'replace_booking_code']),
            null
        );
        $booking = $this->bookingTransactionService->getByCode($transaction->booking_code);

        return response()->json(new TransactionResource($booking), 201);
    }

    public function show(string $bookingCode)
    {
        try {
            $booking = $this->bookingTransactionService->getByCode($bookingCode);
            return response()->json(new TransactionResource($booking));
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Booking not found'], 404);
        }
    }

    public function submitProof(Request $request, string $bookingCode)
    {
        $validated = $request->validate([
            'patient_name' => 'required|string|max:255',
            'patient_phone' => $this->patientPhoneRules(),
            'patient_gender' => 'required|in:Male,Female',
            'proof' => 'required|image|max:2048',
        ]);

        try {
            $transaction = $this->bookingTransactionService->submitGuestPaymentProof(
                $bookingCode,
                [
                    'patient_name' => $validated['patient_name'],
                    'patient_phone' => $validated['patient_phone'],
                    'patient_gender' => $validated['patient_gender'],
                ],
                $validated['proof']
            );

            return response()->json(new TransactionResource($transaction));
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Booking not found'], 404);
        }
    }

    public function showProof(string $bookingCode)
    {
        try {
            $transaction = $this->bookingTransactionService->getForProofByCode($bookingCode);
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Booking not found'], 404);
        }

        $proofPath = $transaction->getRawOriginal('proof');
        if (!$proofPath || str_contains($proofPath, '..') || !Storage::disk('local')->exists($proofPath)) {
            return response()->json(['message' => 'Proof file not found'], 404);
        }

        return Storage::disk('local')->response(
            $proofPath,
            basename($proofPath),
            [
                'Cache-Control' => 'private, max-age=60',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }

    public function lookup(Request $request)
    {
        $validated = $request->validate([
            'booking_code' => 'required|string|max:20',
            'patient_phone' => $this->patientPhoneRules(),
        ]);

        try {
            $transaction = $this->bookingTransactionService->lookupByCodeAndPhone(
                $validated['booking_code'],
                $validated['patient_phone']
            );

            return response()->json(new TransactionResource($transaction));
        } catch (ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Booking tidak ditemukan atau nomor WhatsApp tidak cocok.',
            ], 404);
        }
    }

    public function byCodes(Request $request)
    {
        $validated = $request->validate([
            'codes' => 'required|array|max:20',
            'codes.*' => 'string|max:20',
        ]);

        $bookings = $this->bookingTransactionService->getByCodes($validated['codes']);

        return response()->json(TransactionResource::collection($bookings));
    }

    private function patientPhoneRules(): array
    {
        return [
            'required',
            'string',
            'max:25',
            function (string $attribute, mixed $value, \Closure $fail): void {
                if (strlen(BookingTransaction::normalizePhone((string) $value)) < 8) {
                    $fail('Nomor WhatsApp minimal harus memuat 8 digit angka.');
                }
            },
        ];
    }
}
