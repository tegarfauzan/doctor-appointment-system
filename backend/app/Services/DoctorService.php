<?php

namespace App\Services;

use App\Repositories\DoctorRepository;
use App\Repositories\HospitalSpecialistRepository;
use App\Support\ImageOptimizer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DoctorService
{

    private DoctorRepository $doctorRepository;
    private HospitalSpecialistRepository $hospitalSpecialistRepository;

    public function __construct(
        DoctorRepository $doctorRepository,
        HospitalSpecialistRepository $hospitalSpecialistRepository
    )
    {
        $this->doctorRepository = $doctorRepository;
        $this->hospitalSpecialistRepository = $hospitalSpecialistRepository;
    }

    public function getAll(array $fields)
    {
        return $this->doctorRepository->getAll($fields);
    }

    public function getById(int $id, array $fields, bool $withRecentTransactions = false)
    {
        return $this->doctorRepository->getById($id, $fields, $withRecentTransactions);
    }

    private function uploadPhoto(UploadedFile $photo)
    {
        return ImageOptimizer::storeAsWebp($photo, 'doctors', 800);
    }

    private function deletePhoto(string $photoPath)
    {
        $relativePath = 'doctors/' . basename($photoPath);
        if (Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }

    public function delete(int $id)
    {
        $doctor = $this->doctorRepository->getById($id, ['*']);

        if ($doctor->photo) {
            $this->deletePhoto($doctor->photo);
        }

        $this->doctorRepository->delete($id);
    }

    public function create(array $data)
    {
        if (!$this->hospitalSpecialistRepository->existsForHospitalAndSpecialist(
            $data['hospital_id'],
            $data['specialist_id']
        )) {
            throw ValidationException::withMessages([
                'specialist_id' => ['Selected specialist is not available in the selected hospital.']
            ]);
        }

        if (isset($data['photo']) && $data['photo'] instanceof UploadedFile) {
            $data['photo'] = $this->uploadPhoto($data['photo']);
        }

        return $this->doctorRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        if (!$this->hospitalSpecialistRepository->existsForHospitalAndSpecialist(
            $data['hospital_id'],
            $data['specialist_id']
        )) {
            throw ValidationException::withMessages([
                'specialist_id' => ['Selected specialist is not available in the selected hospital.']
            ]);
        }

        $doctor = $this->doctorRepository->getById($id, ['*']);

        if (isset($data['photo']) && $data['photo'] instanceof UploadedFile) {
            if (!empty($doctor->photo)) {
                $this->deletePhoto($doctor->photo);
            }
            $data['photo'] = $this->uploadPhoto($data['photo']);
        }

        return $this->doctorRepository->update($id, $data);
    }

    public function filterBySpecialistAndHospital(int $hospitalId, int $specialistId)
    {
        return $this->doctorRepository->filterBySpecialistAndHospital($hospitalId, $specialistId);
    }

    public function getAvailableSlots(int $doctorId)
    {
        $doctor = $this->doctorRepository->findIdOrFail($doctorId);

        $today = now()->startOfDay();
        $dates = [
            $today->copy()->addDays(1)->toDateString(),
            $today->copy()->addDays(2)->toDateString(),
            $today->copy()->addDays(3)->toDateString(),
        ];
        $endExclusive = $today->copy()->addDays(4)->toDateString();

        $timeSlots = ['10:30', '11:30', '13:30', '14:30', '15:30', '16:30'];

        $bookedSlots = [];
        $bookings = $doctor->bookingTransactions()
            ->blockingSlot()
            ->where('started_at', '>=', $dates[0])
            ->where('started_at', '<', $endExclusive)
            ->get(['started_at', 'time_at']);

        foreach ($bookings as $booking) {
            $bookedSlots[$booking->started_at->toDateString()][$booking->time_at->format('H:i')] = true;
        }

        $availability = [];
        foreach ($dates as $dateStr) {
            $availability[$dateStr] = [];

            foreach ($timeSlots as $time) {
                if (!isset($bookedSlots[$dateStr][$time])) {
                    $availability[$dateStr][] = $time;
                }
            }
        }

        return $availability;
    }

}