<?php

namespace Tests\Feature;

use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SpecialistIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_specialists_index_returns_doctors_count_without_loading_hospitals_or_doctors_relations(): void
    {
        Role::firstOrCreate(['name' => 'customer']);
        $customer = User::factory()->create([
            'photo' => 'users/avatar.png',
            'phone' => '08123456789',
            'gender' => 'Male',
        ]);
        $customer->assignRole('customer');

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

        $hospital->specialists()->attach($specialist->id);

        for ($i = 1; $i <= 2; $i++) {
            Doctor::create([
                'name' => "Dr. Active {$i}",
                'photo' => 'doctors/demo.png',
                'about' => 'Active doctor',
                'yoe' => 5,
                'specialist_id' => $specialist->id,
                'hospital_id' => $hospital->id,
                'gender' => 'Female',
            ]);
        }

        $deletedDoctor = Doctor::create([
            'name' => 'Dr. Deleted',
            'photo' => 'doctors/demo.png',
            'about' => 'Soft deleted doctor',
            'yoe' => 3,
            'specialist_id' => $specialist->id,
            'hospital_id' => $hospital->id,
            'gender' => 'Male',
        ]);
        $deletedDoctor->delete();

        $customer->load('roles');
        Sanctum::actingAs($customer);

        DB::flushQueryLog();
        DB::enableQueryLog();
        $response = $this->getJson('/api/specialists');
        $sqlLog = collect(DB::getQueryLog())->pluck('query')->implode(' ');
        DB::disableQueryLog();

        $response->assertOk()
            ->assertJsonPath('0.id', $specialist->id)
            ->assertJsonPath('0.doctors_count', 2)
            ->assertJsonMissingPath('0.doctors')
            ->assertJsonMissingPath('0.hospitals');

        $this->assertStringNotContainsString('hospitals', $sqlLog);
        $this->assertStringNotContainsString('hospital_specialists', $sqlLog);
    }
}
