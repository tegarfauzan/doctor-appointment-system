<?php

namespace App\Services;

use App\Repositories\AuthRepository;
use App\Models\User;
use App\Support\ImageOptimizer;
use Illuminate\Http\UploadedFile;

class AuthService
{

    private AuthRepository $authRepository;

    public function __construct(AuthRepository $authRepository)
    {
        $this->authRepository = $authRepository;
    }

    public function register(array $data)
    {
        if (isset($data['photo']) && $data['photo'] instanceof UploadedFile) {
            $data['photo'] = $this->uploadPhoto($data['photo']);
        }

        return $this->authRepository->register($data);
    }

    private function uploadPhoto(UploadedFile $photo)
    {
        return ImageOptimizer::storeAsWebp($photo, 'users', 400);
    }

    public function login(array $data)
    {
        return $this->authRepository->login($data);
    }

    public function tokenLogin(array $data)
    {
        return $this->authRepository->tokenLogin($data);
    }

}