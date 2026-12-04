<?php

namespace Tests\Feature;

use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use App\Support\ImageOptimizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ImageUploadOptimizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_image_optimizer_resizes_large_image_to_webp_without_upscaling_small_images(): void
    {
        Storage::fake('public');

        $large = UploadedFile::fake()->image('large.png', 1600, 1200);
        $largePath = ImageOptimizer::storeAsWebp($large, 'doctors', 800);

        $this->assertStringEndsWith('.webp', $largePath);
        Storage::disk('public')->assertExists($largePath);
        $largeInfo = getimagesizefromstring(Storage::disk('public')->get($largePath));
        $this->assertSame(800, $largeInfo[0]);
        $this->assertSame(600, $largeInfo[1]);
        $this->assertSame(IMAGETYPE_WEBP, $largeInfo[2]);

        $small = UploadedFile::fake()->image('small.png', 200, 200);
        $smallPath = ImageOptimizer::storeAsWebp($small, 'specialists', 400);

        $this->assertStringEndsWith('.webp', $smallPath);
        Storage::disk('public')->assertExists($smallPath);
        $smallInfo = getimagesizefromstring(Storage::disk('public')->get($smallPath));
        $this->assertSame(200, $smallInfo[0]);
        $this->assertSame(200, $smallInfo[1]);
        $this->assertSame(IMAGETYPE_WEBP, $smallInfo[2]);
    }

    public function test_creating_doctor_stores_optimized_webp_photo(): void
    {
        Storage::fake('public');

        Role::firstOrCreate(['name' => 'manager']);
        $manager = User::factory()->create([
            'photo' => 'users/manager.png',
            'phone' => '08123456789',
            'gender' => 'Male',
        ]);
        $manager->assignRole('manager');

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

        Sanctum::actingAs($manager);

        $response = $this->post('/api/doctors', [
            'name' => 'Dr. WebP',
            'about' => 'Optimized photo test',
            'yoe' => 6,
            'specialist_id' => $specialist->id,
            'hospital_id' => $hospital->id,
            'gender' => 'Female',
            'photo' => UploadedFile::fake()->image('doctor.png', 1200, 1200),
        ], ['Accept' => 'application/json']);

        $response->assertCreated();

        $doctor = Doctor::findOrFail($response->json('id'));
        $rawPhoto = $doctor->getRawOriginal('photo');

        $this->assertStringEndsWith('.webp', $rawPhoto);
        Storage::disk('public')->assertExists($rawPhoto);
        $info = getimagesizefromstring(Storage::disk('public')->get($rawPhoto));
        $this->assertSame(800, $info[0]);
        $this->assertSame(800, $info[1]);
        $this->assertSame(IMAGETYPE_WEBP, $info[2]);
    }
}
