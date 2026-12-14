<?php

use App\Models\BookingTransaction;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('booking_transactions', function (Blueprint $table) {
            $table->unsignedBigInteger('user_id')->nullable()->change();
            $table->string('booking_code', 16)->nullable()->unique()->after('id');
            $table->string('patient_name')->nullable()->after('user_id');
            $table->string('patient_phone', 25)->nullable()->after('patient_name');
            $table->string('patient_gender', 20)->nullable()->after('patient_phone');
        });

        DB::table('booking_transactions')
            ->whereNull('booking_code')
            ->orderBy('id')
            ->get(['id'])
            ->each(function ($row) {
                DB::table('booking_transactions')
                    ->where('id', $row->id)
                    ->update(['booking_code' => BookingTransaction::generateBookingCode()]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('booking_transactions', function (Blueprint $table) {
            $table->dropUnique(['booking_code']);
            $table->dropColumn([
                'booking_code',
                'patient_name',
                'patient_phone',
                'patient_gender',
            ]);
            $table->unsignedBigInteger('user_id')->nullable(false)->change();
        });
    }
};
