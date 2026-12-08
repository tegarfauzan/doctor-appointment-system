<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DoctorAvailableSlotsTest extends TestCase
{
    use RefreshDatabase;

    private function createCustomer(): User
    {
        Role::firstOrCreate(['name' => 'customer']);

        $user = User::factory()->create([
            'photo' => 'users/avatar.png',
            'phone' => '08123456789',
            'gender' => 'Male',
        ]);
        $user->assignRole('customer');

        return $user;
    }

    private function createDoctor(string $name = 'Dr. Hafsyah'): Doctor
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
            'name' => $name,
            'photo' => 'doctors/demo.png',
            'about' => 'Specialist doctor',
            'yoe' => 5,
            'specialist_id' => $specialist->id,
            'hospital_id' => $hospital->id,
            'gender' => 'Female',
        ]);
    }

    public function test_available_slots_filters_booked_times_in_two_queries(): void
    {
        $customer = $this->createCustomer();
        $doctor = $this->createDoctor('Dr. Hafsyah');
        $otherDoctor = $this->createDoctor('Dr. Other');

        $day1 = now()->addDays(1)->toDateString();
        $day2 = now()->addDays(2)->toDateString();
        $day3 = now()->addDays(3)->toDateString();

        // Taken slot on H+1 and H+3 for target doctor.
        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Waiting',
            'started_at' => $day1,
            'time_at' => '10:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/day1.png',
        ]);
        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Approved',
            'started_at' => $day3,
            'time_at' => '16:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/day3.png',
        ]);

        // Soft-deleted booking should remain available.
        $deleted = BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $doctor->id,
            'status' => 'Waiting',
            'started_at' => $day2,
            'time_at' => '13:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/deleted.png',
        ]);
        $deleted->delete();

        // Another doctor's booking should not block target doctor.
        BookingTransaction::create([
            'user_id' => $customer->id,
            'doctor_id' => $otherDoctor->id,
            'status' => 'Waiting',
            'started_at' => $day1,
            'time_at' => '11:30',
            'sub_total' => 100000,
            'tax_total' => 11000,
            'grand_total' => 111000,
            'proof' => 'proofs/other.png',
        ]);

        $customer->load('roles');
        Sanctum::actingAs($customer);

        DB::flushQueryLog();
        DB::enableQueryLog();
        $response = $this->getJson("/api/doctors/{$doctor->id}/available-slots");
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        $response->assertOk()->assertExactJson([
            'data' => [
                $day1 => ['11:30', '13:30', '14:30', '15:30', '16:30'],
                $day2 => ['10:30', '11:30', '13:30', '14:30', '15:30', '16:30'],
                $day3 => ['10:30', '11:30', '13:30', '14:30', '15:30'],
            ],
        ]);

        $this->assertCount(2, $queries);
        $sqlLog = collect($queries)->pluck('query')->implode(' ');
        $this->assertStringNotContainsString('specialists', $sqlLog);
        $this->assertStringNotContainsString('hospitals', $sqlLog);
        $this->assertStringNotContainsString('users', $sqlLog);
    }

    public function test_available_slots_returns_404_when_doctor_not_found(): void
    {
        $customer = $this->createCustomer();
        Sanctum::actingAs($customer);

        $this->getJson('/api/doctors/999999/available-slots')
            ->assertNotFound()
            ->assertJson(['message' => 'Doctor not found']);
    }

    public function test_guest_can_view_available_slots(): void
    {
        $doctor = $this->createDoctor('Dr. Public');
        $day1 = now()->addDays(1)->toDateString();
        $day2 = now()->addDays(2)->toDateString();
        $day3 = now()->addDays(3)->toDateString();

        $this->getJson("/api/doctors/{$doctor->id}/available-slots")
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    $day1 => ['10:30', '11:30', '13:30', '14:30', '15:30', '16:30'],
                    $day2 => ['10:30', '11:30', '13:30', '14:30', '15:30', '16:30'],
                    $day3 => ['10:30', '11:30', '13:30', '14:30', '15:30', '16:30'],
                ],
            ]);
    }
}
