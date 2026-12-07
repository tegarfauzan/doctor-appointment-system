<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use App\Repositories\DoctorRepository;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DoctorShowTest extends TestCase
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

    public function test_customer_doctor_show_omits_booking_transactions_and_internal_default_skips_them(): void
    {
        $customer = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();

        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Waiting',
            'started_at' => now()->addDay()->toDateString(),
            'time_at' => '10:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/tx1.png',
        ]);
        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Approved',
            'started_at' => now()->addDays(2)->toDateString(),
            'time_at' => '11:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/tx2.png',
        ]);

        $fetched = app(DoctorRepository::class)->getById($doctor->id, ['*']);
        $this->assertTrue($fetched->relationLoaded('specialist'));
        $this->assertTrue($fetched->relationLoaded('hospital'));
        $this->assertFalse($fetched->relationLoaded('bookingTransactions'));

        $customer->load('roles');
        Sanctum::actingAs($customer);

        DB::flushQueryLog();
        DB::enableQueryLog();
        $response = $this->getJson("/api/doctors/{$doctor->id}");
        $sqlLog = collect(DB::getQueryLog())->pluck('query')->implode(' ');
        DB::disableQueryLog();

        $response->assertOk()
            ->assertJsonPath('specialist.id', $doctor->specialist_id)
            ->assertJsonPath('hospital.id', $doctor->hospital_id)
            ->assertJsonMissingPath('booking_transactions')
            ->assertJsonMissingPath('booking_transactions_count');

        $this->assertStringNotContainsString('booking_transactions', $sqlLog);
        $this->assertStringNotContainsString('users', $sqlLog);
    }

    public function test_manager_doctor_show_loads_at_most_20_latest_booking_transactions_with_user(): void
    {
        $manager = $this->createUserWithRole('manager');
        $customer = $this->createUserWithRole('customer');
        $doctor = $this->createDoctor();

        $createdIds = [];
        try {
            $base = Carbon::create(2026, 12, 1, 8, 0, 0);
            for ($i = 1; $i <= 25; $i++) {
                Carbon::setTestNow($base->copy()->addMinutes($i));
                $tx = BookingTransaction::create([
                    'user_id' => $customer->id,
                    'doctor_id' => $doctor->id,
                    'status' => 'Waiting',
                    'started_at' => '2026-12-05',
                    'time_at' => '10:30',
                    'sub_total' => 100000,
                    'tax_total' => 11000,
                    'grand_total' => 111000,
                    'proof' => "proofs/tx{$i}.png",
                ]);
                $createdIds[] = $tx->id;
            }
        } finally {
            Carbon::setTestNow();
        }

        Sanctum::actingAs($manager);
        $response = $this->getJson("/api/doctors/{$doctor->id}");

        $response->assertOk()
            ->assertJsonCount(20, 'booking_transactions')
            ->assertJsonPath('booking_transactions_count', 25)
            ->assertJsonPath('booking_transactions.0.id', $createdIds[24])
            ->assertJsonPath('booking_transactions.0.user.id', $customer->id);

        $returnedIds = collect($response->json('booking_transactions'))->pluck('id')->all();
        $this->assertNotContains($createdIds[0], $returnedIds);
    }

    public function test_guest_can_view_public_catalog_without_booking_transactions_and_cannot_write(): void
    {
        $doctor = $this->createDoctor();

        $this->getJson('/api/specialists')->assertOk();
        $this->getJson('/api/doctors')->assertOk();
        $this->getJson("/api/doctors/{$doctor->id}")
            ->assertOk()
            ->assertJsonPath('id', $doctor->id)
            ->assertJsonMissingPath('booking_transactions')
            ->assertJsonMissingPath('booking_transactions_count');

        $this->postJson('/api/specialists', ['name' => 'Unauthorized'])->assertUnauthorized();
    }
}
