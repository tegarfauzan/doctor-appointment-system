<?php

namespace App\Http\Controllers;

use App\Http\Requests\BookingTransactionRequest;
use App\Http\Resources\TransactionResource;
use App\Services\BookingTransactionService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MyOrderController extends Controller
{
    
    private BookingTransactionService $bookingTransactionService;

    public function __construct(BookingTransactionService $bookingTransactionService)
    {
        $this->bookingTransactionService = $bookingTransactionService;
    }

    public function index()
    {
        $user = Auth::user();
        $userId = $user->id;
        $orders = $this->bookingTransactionService->getAllForUser($userId);
        return response()->json(TransactionResource::collection($orders));
    }

    public function show(int $id)
    {
        $user = Auth::user();
        $userId = $user->id;
        try {
            $order = $this->bookingTransactionService->getById($id, $userId);
            return response()->json(new TransactionResource($order));
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Order not found'], 404);
        }
    }
    
    public function store(BookingTransactionRequest $request)
    {
        $transaction = $this->bookingTransactionService->create($request->validated(), Auth::id());

        $transaction = $this->bookingTransactionService->getById($transaction->id, auth()->id());

        return response()->json(new TransactionResource($transaction), 201);
    }

    public function uploadProof(Request $request, int $id)
    {
        $validated = $request->validate([
            'proof' => 'required|image|max:2048',
        ]);

        try {
            $transaction = $this->bookingTransactionService->uploadPaymentProof(
                $id,
                Auth::id(),
                $validated['proof']
            );
            return response()->json(new TransactionResource($transaction));
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'Order not found'], 404);
        }
    }

}
