<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageOptimizer
{
    public static function storeAsWebp(
        UploadedFile $file,
        string $directory,
        int $maxDimension = 800,
        int $quality = 80,
        string $disk = 'public'
    ): string {
        if (!function_exists('imagecreatefromstring') || !function_exists('imagewebp')) {
            return $file->store($directory, $disk);
        }

        $realPath = $file->getRealPath();
        $raw = $realPath ? @file_get_contents($realPath) : false;
        $source = $raw !== false ? @imagecreatefromstring($raw) : false;
        if (!$source) {
            return $file->store($directory, $disk);
        }

        $width = imagesx($source);
        $height = imagesy($source);
        $scale = min(1.0, $maxDimension / max($width, $height, 1));
        $targetWidth = max(1, (int) round($width * $scale));
        $targetHeight = max(1, (int) round($height * $scale));

        $target = imagecreatetruecolor($targetWidth, $targetHeight);
        imagealphablending($target, false);
        imagesavealpha($target, true);
        $transparent = imagecolorallocatealpha($target, 0, 0, 0, 127);
        imagefilledrectangle($target, 0, 0, $targetWidth, $targetHeight, $transparent);
        imagecopyresampled($target, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);
        imagedestroy($source);

        ob_start();
        $encoded = imagewebp($target, null, $quality);
        $webpBytes = ob_get_clean();
        imagedestroy($target);

        if (!$encoded || $webpBytes === false || $webpBytes === '') {
            return $file->store($directory, $disk);
        }

        $path = trim($directory, '/') . '/' . Str::random(40) . '.webp';
        Storage::disk($disk)->put($path, $webpBytes);

        return $path;
    }
}
