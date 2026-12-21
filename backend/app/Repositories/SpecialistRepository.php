<?php

namespace App\Repositories;

use App\Models\Specialist;

class SpecialistRepository
{

    public function getAll(array $fields)
    {
        // shortcut: returns full catalog without pagination; add pagination/search if specialists exceed ~200 rows.
        return Specialist::select($fields)->withCount('doctors')->latest()->get();

        // select id, name, photo ...

        // 1,000 -> 10 ..

        // eager loading

        // query optimization
    }

    public function getById(int $id, array $fields)
    {
        return Specialist::select($fields)
            ->with([
                'hospitals' => function($q) use ($id) {
                    $q->withCount(['doctors as doctors_count' => function($query) use ($id) {
                        $query->where('specialist_id', $id);
                    }]);
                },
                'doctors' => function($q) use ($id) {
                    $q->where('specialist_id', $id)
                    // sekalian load data hospital-nya (hanya field: id, name, city, post_code)
                        ->with('hospital:id,name,city,post_code');
                }
            ])
            ->findOrFail($id); // cari by ID, kalau tidak ada → 404
    }

    public function create(array $data)
    {
        return Specialist::create($data);
    }

    public function update(int $id, array $data)
    {
        $specialist = Specialist::findOrFail($id); // cari by ID, kalau tidak ada → 404
        $specialist->update($data);
        
        return $specialist;
    }

    public function delete(int $id)
    {
        $specialist = Specialist::findOrFail($id);
        $specialist->delete();
    }
    
}