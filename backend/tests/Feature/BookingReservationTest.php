<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    public function test_pending_reservation_locks_slot_for_other_customers_and_reuses_same_user_lock(): void
    {
        $customerA = $this->createUserWithRole('customer');
        $customerB = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        Sanctum::actingAs($customerA);
        $reserveResponse = $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ]);

        $reserveResponse->assertCreated()
            ->assertJsonPath('status', 'Pending')
            ->assertJsonPath('proof', null);

        $orderId = $reserveResponse->json('id');
        $order = BookingTransaction::findOrFail($orderId);
        $this->assertNotNull($order->expires_at);
        $this->assertTrue($order->expires_at->gt(now()->addMinutes(14)));
        $this->assertTrue($order->expires_at->lte(now()->addMinutes(16)));

        // Same user re-posting the same slot reuses their active Pending lock.
        $retryResponse = $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ]);
        $retryResponse->assertCreated()->assertJsonPath('id', $orderId);

        // Slot disappears from available-slots and blocks another customer.
        Sanctum::actingAs($customerB);
        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertNotContains('10:30', $slots);

        $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);
    }

    public function test_uploading_proof_before_expiry_transitions_pending_to_waiting(): void
    {
        Storage::fake('local');
        $customer = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        Sanctum::actingAs($customer);
        $orderId = $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '11:30',
        ])->assertCreated()->json('id');

        $uploadResponse = $this->postJson("/api/my-orders/{$orderId}/proof", [
            'proof' => UploadedFile::fake()->image('transfer.png'),
        ]);

        $uploadResponse->assertOk()
            ->assertJsonPath('status', 'Waiting')
            ->assertJsonPath('expires_at', null)
            ->assertJsonPath('proof', url("/api/transactions/{$orderId}/proof"));

        $transaction = BookingTransaction::findOrFail($orderId);
        Storage::disk('local')->assertExists($transaction->getRawOriginal('proof'));

        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertNotContains('11:30', $slots);
    }

    public function test_expired_pending_reservation_rejects_proof_and_releases_slot(): void
    {
        Storage::fake('local');
        $customerA = $this->createUserWithRole('customer');
        $customerB = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();

        try {
            Carbon::setTestNow(Carbon::create(2026, 12, 7, 10, 0, 0));
            $date = now()->addDay()->toDateString();

            Sanctum::actingAs($customerA);
            $orderId = $this->postJson('/api/my-orders', [
                'doctor_id' => $doctor->id,
                'started_at' => $date,
                'time_at' => '13:30',
            ])->assertCreated()->json('id');

            Carbon::setTestNow(Carbon::create(2026, 12, 7, 10, 16, 0));

            $this->postJson("/api/my-orders/{$orderId}/proof", [
                'proof' => UploadedFile::fake()->image('late.png'),
            ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);

            Sanctum::actingAs($customerB);
            $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
                ->assertOk()
                ->json("data.{$date}");
            $this->assertContains('13:30', $slots);

            $this->postJson('/api/my-orders', [
                'doctor_id' => $doctor->id,
                'started_at' => $date,
                'time_at' => '13:30',
            ])->assertCreated()->assertJsonPath('status', 'Pending');
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_other_customer_cannot_upload_proof_for_someone_elses_pending_order(): void
    {
        Storage::fake('local');
        $owner = $this->createUserWithRole('customer');
        $other = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();

        Sanctum::actingAs($owner);
        $orderId = $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => now()->addDay()->toDateString(),
            'time_at' => '14:30',
        ])->assertCreated()->json('id');

        Sanctum::actingAs($other);
        $this->postJson("/api/my-orders/{$orderId}/proof", [
            'proof' => UploadedFile::fake()->image('hijack.png'),
        ])->assertNotFound();
    }

    public function test_manager_index_excludes_pending_and_cannot_approve_or_reject_pending(): void
    {
        $customer = $this->createUserWithRole('customer');
        $manager = $this->createUserWithRole('manager');
        $doctor = $this->createDoctor();

        Sanctum::actingAs($customer);
        $pendingId = $this->postJson('/api/my-orders', [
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
    }

    public function test_rejected_booking_does_not_block_slot(): void
    {
        $customer = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Rejected',
            'started_at' => $date,
            'time_at' => '16:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/rejected.png',
        ]);

        Sanctum::actingAs($customer);
        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertContains('16:30', $slots);

        $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '16:30',
        ])->assertCreated()->assertJsonPath('status', 'Pending');
    }
}
