<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CatalogAndTransactionPaginationTest extends TestCase
{
    use RefreshDatabase;

    private function createManager(): User
    {
        Role::firstOrCreate(['name' => 'manager']);

        $user = User::factory()->create([
            'photo' => 'users/manager.png',
            'phone' => '08120000000',
            'gender' => 'Male',
        ]);
        $user->assignRole('manager');

        return $user;
    }

    public function test_master_catalogs_return_more_than_ten_records_with_hospital_counts(): void
    {
        $specialists = [];
        $hospitals = [];

        for ($i = 1; $i <= 12; $i++) {
            $specialists[] = Specialist::create([
                'name' => "Specialist {$i}",
                'photo' => "specialists/s{$i}.png",
                'about' => "About specialist {$i}",
                'price' => 100000 + ($i * 1000),
            ]);

            $hospitals[] = Hospital::create([
                'name' => "Hospital {$i}",
                'photo' => "hospitals/h{$i}.png",
                'about' => "About hospital {$i}",
                'address' => "Jl. Demo {$i}",
                'city' => 'Jakarta',
                'post_code' => '10110',
                'phone' => "02110000{$i}",
            ]);
        }

        for ($i = 0; $i < 12; $i++) {
            $hospitals[$i]->specialists()->attach($specialists[$i]->id);
            Doctor::create([
                'name' => "Dr. Test {$i}",
                'photo' => "doctors/d{$i}.png",
                'about' => "About doctor {$i}",
                'yoe' => 5,
                'specialist_id' => $specialists[$i]->id,
                'hospital_id' => $hospitals[$i]->id,
                'gender' => $i % 2 === 0 ? 'Male' : 'Female',
            ]);
        }

        $this->getJson('/api/specialists')
            ->assertOk()
            ->assertJsonCount(12);

        $hospitalsResponse = $this->getJson('/api/hospitals')
            ->assertOk()
            ->assertJsonCount(12);

        foreach ($hospitalsResponse->json() as $hospital) {
            $this->assertSame(1, $hospital['doctors_count']);
            $this->assertSame(1, $hospital['specialists_count']);
        }

        $this->getJson('/api/doctors')
            ->assertOk()
            ->assertJsonCount(12);
    }

    public function test_paginated_transactions_include_meta_and_approved_only_revenue(): void
    {
        $manager = $this->createManager();

        $hospital = Hospital::create([
            'name' => 'RS Demo',
            'photo' => 'hospitals/demo.png',
            'about' => 'Demo hospital',
            'address' => 'Jl. Demo 1',
            'city' => 'Malang',
            'post_code' => '65111',
            'phone' => '0341123456',
        ]);

        $specialist = Specialist::create([
            'name' => 'Cardiology',
            'photo' => 'specialists/demo.png',
            'about' => 'Heart specialist',
            'price' => 100000,
        ]);

        $doctor = Doctor::create([
            'name' => 'Dr. Hafsyah',
            'photo' => 'doctors/demo.png',
            'about' => 'Specialist doctor',
            'yoe' => 5,
            'specialist_id' => $specialist->id,
            'hospital_id' => $hospital->id,
            'gender' => 'Female',
        ]);

        $statuses = [
            // Older entries (land on page 2 when ordered latest first)
            'Approved', 'Approved',
            // Newer entries (land on page 1)
            'Approved', 'Approved', 'Approved', 'Approved', 'Approved',
            'Waiting', 'Waiting', 'Waiting',
            'Rejected', 'Rejected',
        ];

        $expectedApprovedRevenue = 0;

        try {
            $base = Carbon::create(2026, 12, 1, 8, 0, 0);
            foreach ($statuses as $index => $status) {
                Carbon::setTestNow($base->copy()->addMinutes($index));
                $grandTotal = 100000 + ($index * 10000);
                if ($status === 'Approved') {
                    $expectedApprovedRevenue += $grandTotal;
                }

                BookingTransaction::create([
                    'booking_code' => BookingTransaction::generateBookingCode(),
                    'user_id' => null,
                    'patient_name' => "Guest {$index}",
                    'patient_phone' => '081234567890',
                    'patient_gender' => 'Male',
                    'doctor_id' => $doctor->id,
                    'status' => $status,
                    'started_at' => '2026-12-10',
                    'time_at' => '10:30',
                    'sub_total' => $grandTotal,
                    'tax_total' => 0,
                    'grand_total' => $grandTotal,
                    'proof' => "proofs/tx{$index}.png",
                ]);
            }

            // Pending transactions must be excluded from list, total, and approved revenue.
            for ($i = 0; $i < 2; $i++) {
                BookingTransaction::create([
                    'booking_code' => BookingTransaction::generateBookingCode(),
                    'user_id' => null,
                    'doctor_id' => $doctor->id,
                    'status' => 'Pending',
                    'expires_at' => now()->addMinutes(15),
                    'started_at' => '2026-12-11',
                    'time_at' => '11:30',
                    'sub_total' => 500000,
                    'tax_total' => 0,
                    'grand_total' => 500000,
                    'proof' => null,
                ]);
            }
        } finally {
            Carbon::setTestNow();
        }

        Sanctum::actingAs($manager);

        $this->getJson('/api/transactions?page=1')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.approved_revenue', $expectedApprovedRevenue);

        $this->getJson('/api/transactions?page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.approved_revenue', $expectedApprovedRevenue);

        // Legacy callers without ?page= still receive a plain array.
        $this->getJson('/api/transactions')
            ->assertOk()
            ->assertJsonCount(10)
            ->assertJsonMissingPath('meta');
    }
}
