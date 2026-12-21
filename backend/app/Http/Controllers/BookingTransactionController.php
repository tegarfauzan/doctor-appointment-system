<?php

namespace App\Http\Controllers;

use App\Http\Resources\TransactionResource;
use App\Services\BookingTransactionService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BookingTransactionController extends Controller
{
    
    private BookingTransactionService $bookingTransactionService;

    public function __construct(BookingTransactionService $bookingTransactionService)
    {
        $this->bookingTransactionService = $bookingTransactionService;
    }

    public function index(Request $request)
    {
        $transactions = $this->bookingTransactionService->getAll();

        if ($request->has('page') || $request->boolean('paginated')) {
            return response()->json([
                'data' => TransactionResource::collection($transactions->items()),
                'meta' => [
                    'current_page' => $transactions->currentPage(),
                    'last_page' => $transactions->lastPage(),
                    'per_page' => $transactions->perPage(),
                    'total' => $transactions->total(),
                    'approved_revenue' => $this->bookingTransactionService->getApprovedRevenue(),
                ],
            ]);
        }

        return response()->json(TransactionResource::collection($transactions));
    }

    public function show(int $id)
    {
        // terpisahnya karena getByIdForManager($id)
        try {
            $transaction = $this->bookingTransactionService->getByIdForManager($id);
            return response()->json(new TransactionResource($transaction));
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }
    }

    public function updateStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:Approved,Rejected',
        ]);

        try {
            $transaction = $this->bookingTransactionService->updateStatus($id, $validated['status']);
            return response()->json([
                'message' => 'Transaction status updated successfully.',
                'data' => new TransactionResource($transaction),
            ]);
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }
    }

    public function showProof(Request $request, int $id)
    {
        try {
            $user = $request->user();
            $transaction = $this->bookingTransactionService->getForProof(
                $id,
                $user->hasRole('manager') ? null : $user->id
            );
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Transaction not found'], 404);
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

}
