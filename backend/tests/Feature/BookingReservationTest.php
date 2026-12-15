<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BookingReservationTest extends TestCase
{
    use RefreshDatabase;

    private function createUserWithRole(string $roleName): User
    {
        Role::firstOrCreate(['name' => $roleName]);

        $user = User::factory()->create([
            'photo' => 'users/avatar.png',
            'phone' => '08123456789',
            'gender' => 'Male',
        ]);
        $user->assignRole($roleName);

        return $user;
    }

    private function createDoctor(): Doctor
    {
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
            'name' => 'Ophthalmology',
            'photo' => 'specialists/demo.png',
            'about' => 'Eye specialist',
            'price' => 100000,
        ]);

        return Doctor::create([
            'name' => 'Dr. Hafsyah',
            'photo' => 'doctors/demo.png',
            'about' => 'Specialist doctor',
            'yoe' => 5,
            'specialist_id' => $specialist->id,
            'hospital_id' => $hospital->id,
            'gender' => 'Female',
        ]);
    }

    public function test_pending_reservation_sets_15_minute_expiry(): void
    {
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        $reserveResponse = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ]);

        $reserveResponse->assertCreated()
            ->assertJsonPath('status', 'Pending')
            ->assertJsonPath('proof', null);

        $order = BookingTransaction::findOrFail($reserveResponse->json('id'));
        $this->assertNotNull($order->expires_at);
        $this->assertTrue($order->expires_at->gt(now()->addMinutes(14)));
        $this->assertTrue($order->expires_at->lte(now()->addMinutes(16)));
    }

    public function test_manager_index_excludes_pending_and_cannot_approve_or_reject_pending(): void
    {
        $manager = $this->createUserWithRole('manager');
        $doctor = $this->createDoctor();

        $pendingId = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => now()->addDay()->toDateString(),
            'time_at' => '15:30',
        ])->assertCreated()->json('id');

        Sanctum::actingAs($manager);
        $this->getJson('/api/transactions')
            ->assertOk()
            ->assertJsonCount(0);

        $this->patchJson("/api/transactions/{$pendingId}/status", [
            'status' => 'Approved',
        ])->assertStatus(422)->assertJsonValidationErrors(['status']);

        $this->patchJson("/api/transactions/{$pendingId}/status", [
            'status' => 'Rejected',
        ])->assertStatus(422)->assertJsonValidationErrors(['status']);
    }

    public function test_rejected_booking_does_not_block_slot(): void
    {
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        BookingTransaction::create([
            'booking_code' => BookingTransaction::generateBookingCode(),
            'user_id' => null,
            'patient_name' => 'Pasien Ditolak',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'doctor_id' => $doctor->id,
            'status' => 'Rejected',
            'started_at' => $date,
            'time_at' => '16:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/rejected.png',
        ]);

        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertContains('16:30', $slots);

        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '16:30',
        ])->assertCreated()->assertJsonPath('status', 'Pending');
    }

    public function test_removed_register_and_my_orders_endpoints_return_404(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ])->assertNotFound();

        Sanctum::actingAs($this->createUserWithRole('customer'));

        $this->getJson('/api/my-orders')->assertNotFound();
        $this->postJson('/api/my-orders', [])->assertNotFound();
        $this->postJson('/api/my-orders/1/proof', [])->assertNotFound();
        $this->getJson('/api/my-orders/1')->assertNotFound();
    }
}
