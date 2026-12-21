<?php

namespace App\Repositories;

use App\Models\Hospital;

class HospitalRepository
{

    public function getAll(array $fields)
    {
        // shortcut: returns full catalog without pagination; add pagination/search if hospitals exceed ~200 rows.
        return Hospital::select($fields)->withCount(['doctors', 'specialists'])->latest()->get();
    }

    public function getById(int $id, array $fields)
    {
        return Hospital::select($fields)->with(['doctors.specialist', 'specialists'])->findOrFail($id);
    }

    public function create(array $data)
    {
        return Hospital::create($data);
    }

    public function update(int $id, array $data)
    {
        $hospital = Hospital::findOrFail($id);
        $hospital->update($data);
        return $hospital;
    }

    public function delete(int $id)
    {
        $hospital = Hospital::findOrFail($id);
        $hospital->delete();
    }


}