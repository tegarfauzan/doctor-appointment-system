<?php

namespace App\Repositories;

use App\Models\Doctor;

class DoctorRepository
{
    public function getAll(array $fields)
    {
        // shortcut: returns full catalog without pagination; add pagination/search if doctors exceed ~200 rows.
        return Doctor::select($fields)->with(['specialist', 'hospital'])->latest()->get();
    }

    public function getById(int $id, array $fields, bool $withRecentTransactions = false)
    {
        $relations = ['specialist', 'hospital'];

        if ($withRecentTransactions) {
            $relations['bookingTransactions'] = fn ($query) => $query
                ->where('status', '!=', 'Pending')
                ->with('user')
                ->latest()
                ->limit(20);
        }

        return Doctor::select($fields)
            ->with($relations)
            ->when($withRecentTransactions, fn ($query) => $query->withCount([
                'bookingTransactions' => fn ($q) => $q->where('status', '!=', 'Pending'),
            ]))
            ->findOrFail($id);
    }

    public function findIdOrFail(int $id)
    {
        return Doctor::select('id')->findOrFail($id);
    }

    public function create(array $data)
    {
        return Doctor::create($data);
    }

    public function update(int $id, array $data)
    {
        $doctor = Doctor::findOrFail($id);
        $doctor->update($data);
        return $doctor;
    }

    public function delete(int $id)
    {
        $doctor = Doctor::findOrFail($id);
        $doctor->delete();
    }

    public function filterBySpecialistAndHospital(int $hospitalId, int $specialistId)
    {
        return Doctor::with(['specialist', 'hospital'])
            ->where('hospital_id', $hospitalId)
            ->where('specialist_id', $specialistId)
            ->get();
    }

}