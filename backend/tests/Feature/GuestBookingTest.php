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

class GuestBookingTest extends TestCase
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

    public function test_guest_can_reserve_submit_proof_and_view_proof_without_login(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        $reserveResponse = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ]);

        $reserveResponse->assertCreated()
            ->assertJsonPath('status', 'Pending')
            ->assertJsonPath('user_id', null)
            ->assertJsonPath('proof', null);

        $bookingCode = $reserveResponse->json('booking_code');
        $this->assertMatchesRegularExpression('/^BK-[A-Z2-9]{8}$/', $bookingCode);

        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertNotContains('10:30', $slots);

        $submitResponse = $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Budi Santoso',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('transfer.png'),
        ]);

        $submitResponse->assertOk()
            ->assertJsonPath('status', 'Waiting')
            ->assertJsonPath('expires_at', null)
            ->assertJsonPath('patient_name', 'Budi Santoso')
            ->assertJsonPath('patient_phone', '081234567890')
            ->assertJsonPath('patient_gender', 'Male')
            ->assertJsonPath('proof', url("/api/bookings/{$bookingCode}/proof"));

        $transaction = BookingTransaction::where('booking_code', $bookingCode)->firstOrFail();
        Storage::disk('local')->assertExists($transaction->getRawOriginal('proof'));

        $proofResponse = $this->get("/api/bookings/{$bookingCode}/proof");
        $proofResponse->assertOk();
        $proofResponse->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_lookup_normalizes_phone_and_rejects_mismatched_phone_or_code(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        $bookingCode = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '11:30',
        ])->assertCreated()->json('booking_code');

        $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Siti Aminah',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Female',
            'proof' => UploadedFile::fake()->image('proof.png'),
        ])->assertOk();

        $this->postJson('/api/bookings/lookup', [
            'booking_code' => strtolower($bookingCode),
            'patient_phone' => '+62 812-3456-7890',
        ])->assertOk()->assertJsonPath('booking_code', $bookingCode);

        $this->postJson('/api/bookings/lookup', [
            'booking_code' => $bookingCode,
            'patient_phone' => '081299999999',
        ])->assertNotFound();

        $this->postJson('/api/bookings/lookup', [
            'booking_code' => 'BK-INVALID1',
            'patient_phone' => '081234567890',
        ])->assertNotFound();

        $this->postJson('/api/bookings/by-codes', [
            'codes' => [$bookingCode],
        ])->assertOk()->assertJsonCount(1)->assertJsonPath('0.booking_code', $bookingCode);
    }

    public function test_expired_guest_reservation_rejects_proof_and_releases_slot(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();

        try {
            Carbon::setTestNow(Carbon::create(2026, 12, 14, 10, 0, 0));
            $date = now()->addDay()->toDateString();

            $bookingCode = $this->postJson('/api/bookings', [
                'doctor_id' => $doctor->id,
                'started_at' => $date,
                'time_at' => '13:30',
            ])->assertCreated()->json('booking_code');

            Carbon::setTestNow(Carbon::create(2026, 12, 14, 10, 16, 0));

            $this->postJson("/api/bookings/{$bookingCode}/proof", [
                'patient_name' => 'Terlambat',
                'patient_phone' => '081234567890',
                'patient_gender' => 'Male',
                'proof' => UploadedFile::fake()->image('late.png'),
            ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);

            $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
                ->assertOk()
                ->json("data.{$date}");
            $this->assertContains('13:30', $slots);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_manager_can_list_view_doctor_and_approve_guest_booking_while_excluding_pending(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $manager = $this->createManager();
        $date = now()->addDay()->toDateString();

        // Abandoned pending booking should stay hidden from manager lists & doctor details.
        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '14:30',
        ])->assertCreated();

        $waitingCode = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '15:30',
        ])->assertCreated()->json('booking_code');

        $waitingTx = $this->postJson("/api/bookings/{$waitingCode}/proof", [
            'patient_name' => 'Pasien Tamu',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Female',
            'proof' => UploadedFile::fake()->image('waiting.png'),
        ])->assertOk()->json();

        Sanctum::actingAs($manager);

        $this->getJson('/api/transactions')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.booking_code', $waitingCode)
            ->assertJsonPath('0.patient_name', 'Pasien Tamu')
            ->assertJsonPath('0.user', null);

        $this->getJson("/api/doctors/{$doctor->id}")
            ->assertOk()
            ->assertJsonCount(1, 'booking_transactions')
            ->assertJsonPath('booking_transactions_count', 1)
            ->assertJsonPath('booking_transactions.0.patient_name', 'Pasien Tamu');

        $this->patchJson("/api/transactions/{$waitingTx['id']}/status", [
            'status' => 'Approved',
        ])->assertOk()->assertJsonPath('data.status', 'Approved');
    }

    public function test_guest_booking_ignores_active_manager_session_and_keeps_user_id_null(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $manager = $this->createManager();
        $date = now()->addDay()->toDateString();

        $this->actingAs($manager, 'web');

        $reserveResponse = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '16:30',
        ]);

        $reserveResponse->assertCreated()->assertJsonPath('user_id', null);
        $bookingCode = $reserveResponse->json('booking_code');

        $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Pasien Dibantu Manager',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('guest.png'),
        ])->assertOk()
            ->assertJsonPath('user_id', null)
            ->assertJsonPath('proof', url("/api/bookings/{$bookingCode}/proof"));

        $this->app['auth']->forgetGuards();
        $this->get("/api/bookings/{$bookingCode}/proof")->assertOk();
    }

    public function test_guest_reserve_ignores_proof_and_always_starts_as_expiring_pending(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        $response = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
            'proof' => UploadedFile::fake()->image('bypass.png'),
        ]);

        $response->assertCreated()
            ->assertJsonPath('status', 'Pending')
            ->assertJsonPath('proof', null);

        $transaction = BookingTransaction::where('booking_code', $response->json('booking_code'))->firstOrFail();
        $this->assertNotNull($transaction->expires_at);
        $this->assertNull($transaction->getRawOriginal('proof'));
        $this->assertEmpty(Storage::disk('local')->allFiles('proofs'));
    }

    public function test_guest_replacing_pending_slot_releases_previous_slot_and_preserves_it_on_conflict(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $date = now()->addDay()->toDateString();

        $code1 = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ])->assertCreated()->json('booking_code');

        // Re-submitting same slot with replace_booking_code returns existing reservation.
        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
            'replace_booking_code' => $code1,
        ])->assertCreated()->assertJsonPath('booking_code', $code1);

        // Switching to 11:30 releases 10:30 and locks 11:30.
        $code2 = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '11:30',
            'replace_booking_code' => $code1,
        ])->assertCreated()->json('booking_code');

        $this->assertNotSame($code1, $code2);
        $slots = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertContains('10:30', $slots);
        $this->assertNotContains('11:30', $slots);

        $this->postJson("/api/bookings/{$code1}/proof", [
            'patient_name' => 'Old Slot',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('old.png'),
        ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);

        // Conflict when switching to an already-taken slot preserves code2's hold on 11:30.
        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '13:30',
        ])->assertCreated();

        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '13:30',
            'replace_booking_code' => $code2,
        ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);

        $slotsAfterConflict = $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->json("data.{$date}");
        $this->assertNotContains('11:30', $slotsAfterConflict);
    }

    public function test_guest_booking_blocks_concurrent_pending_slot_rejects_non_digit_phone_and_double_submit(): void
    {
        Storage::fake('local');
        $doctor = $this->createDoctor();
        $date = Carbon::now()->addDay()->toDateString();

        $bookingCode = $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ])->assertCreated()->json('booking_code');

        // Second guest cannot reserve the same active Pending slot.
        $this->postJson('/api/bookings', [
            'doctor_id' => $doctor->id,
            'started_at' => $date,
            'time_at' => '10:30',
        ])->assertStatus(422)->assertJsonValidationErrors(['time_at']);

        // Non-digit phone values that normalize to empty are rejected.
        $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Pasien Uji',
            'patient_phone' => '--------',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('proof.png'),
        ])->assertStatus(422)->assertJsonValidationErrors(['patient_phone']);

        $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Pasien Uji',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('proof.png'),
        ])->assertOk()->assertJsonPath('status', 'Waiting');

        // Re-submitting proof after status moved to Waiting is rejected.
        $this->postJson("/api/bookings/{$bookingCode}/proof", [
            'patient_name' => 'Pasien Uji',
            'patient_phone' => '081234567890',
            'patient_gender' => 'Male',
            'proof' => UploadedFile::fake()->image('proof2.png'),
        ])->assertStatus(422)->assertJsonValidationErrors(['proof']);
    }
}
