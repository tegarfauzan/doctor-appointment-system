<?php

namespace Tests\Feature;

use App\Models\BookingTransaction;
use App\Models\Doctor;
use App\Models\Hospital;
use App\Models\Specialist;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TransactionProofTest extends TestCase
{
    use RefreshDatabase;

    private function createUserWithRole(string $roleName, string $photo = 'users/avatar.png'): User
    {
        Role::firstOrCreate(['name' => $roleName]);

        $user = User::factory()->create([
            'photo' => $photo,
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

    public function test_proof_upload_is_stored_privately_and_served_only_to_authorized_users(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $owner = $this->createUserWithRole('customer');
        $otherCustomer = $this->createUserWithRole('customer');
        $manager = $this->createUserWithRole('manager');
        $doctorRoleUser = $this->createUserWithRole('doctor');
        $doctor = $this->createDoctor();

        Sanctum::actingAs($owner);

        $orderResponse = $this->postJson('/api/my-orders', [
            'doctor_id' => $doctor->id,
            'started_at' => now()->addDay()->toDateString(),
            'time_at' => '10:30',
            'proof' => UploadedFile::fake()->image('proof.png'),
        ]);

        $orderResponse->assertCreated();
        $transactionId = $orderResponse->json('id');
        $transaction = BookingTransaction::findOrFail($transactionId);
        $rawProofPath = $transaction->getRawOriginal('proof');

        Storage::disk('local')->assertExists($rawProofPath);
        Storage::disk('public')->assertMissing($rawProofPath);
        $this->assertSame(
            url("/api/transactions/{$transactionId}/proof"),
            $orderResponse->json('proof')
        );

        // Owner can download/view own proof without loading relation tables.
        DB::flushQueryLog();
        DB::enableQueryLog();
        $ownerResponse = $this->get("/api/transactions/{$transactionId}/proof");
        $queries = collect(DB::getQueryLog())->pluck('query')->implode(' ');
        DB::disableQueryLog();

        $ownerResponse->assertOk();
        $ownerResponse->assertHeader('X-Content-Type-Options', 'nosniff');
        $cacheControl = (string) $ownerResponse->headers->get('Cache-Control');
        $this->assertStringContainsString('private', $cacheControl);
        $this->assertStringContainsString('max-age=60', $cacheControl);
        $this->assertStringNotContainsString('doctors', $queries);
        $this->assertStringNotContainsString('hospitals', $queries);
        $this->assertStringNotContainsString('specialists', $queries);
        $this->assertStringNotContainsString('users', $queries);

        // Manager can download/view any customer's proof.
        Sanctum::actingAs($manager);
        $this->get("/api/transactions/{$transactionId}/proof")->assertOk();

        // Another customer cannot access someone else's proof (IDOR protection).
        Sanctum::actingAs($otherCustomer);
        $this->getJson("/api/transactions/{$transactionId}/proof")->assertNotFound();

        // Non-numeric transaction ID returns 404 instead of 500 TypeError.
        $this->getJson('/api/transactions/abc/proof')->assertNotFound();

        // Non-customer/non-manager role is forbidden.
        Sanctum::actingAs($doctorRoleUser);
        $this->getJson("/api/transactions/{$transactionId}/proof")->assertForbidden();

        // Missing proof file on disk returns 404.
        Storage::disk('local')->delete($rawProofPath);
        Sanctum::actingAs($owner);
        $this->getJson("/api/transactions/{$transactionId}/proof")
            ->assertNotFound()
            ->assertJson(['message' => 'Proof file not found']);
    }

    public function test_unauthenticated_request_to_proof_route_is_rejected(): void
    {
        $this->getJson('/api/transactions/1/proof')->assertUnauthorized();
    }

    public function test_user_photo_accessor_supports_both_local_and_external_urls(): void
    {
        $seederUser = $this->createUserWithRole('customer', 'https://example.com/avatar.png');
        $localUser = $this->createUserWithRole('customer', 'users/local-avatar.png');

        $this->assertSame('https://example.com/avatar.png', $seederUser->photo);
        $this->assertSame(url('/storage/users/local-avatar.png'), $localUser->photo);
    }
}
