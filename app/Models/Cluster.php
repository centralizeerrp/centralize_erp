<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Cluster extends Model

{
    protected $fillable = [
        'event_id',
        'region',
        'province',
        'municipality',
        'barangay',
        'logo',
        'cluster_name',
        'signatory',
        'position',
        'require_signatory'
    ];
    public function Event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }


    public function getLogoAttribute($value): string | null
    {
        if (! $value) {
            return null;
        }

        // Already a full URL (e.g. previously resolved)
        if (is_string($value) && (str_starts_with($value, 'http://') || str_starts_with($value, 'https://'))) {
            return $value;
        }

        try {
            /** @var \Illuminate\Filesystem\AwsS3V3Adapter $disk */
            $disk = Storage::disk('wahems_storage');

            return $disk->temporaryUrl($value, now()->addMinutes(5));
        } catch (\Throwable $e) {
            // Local/dev without DO Spaces credentials should not 500 list pages
            return null;
        }
    }

    public function logo(): string | null
    {
        $path = $this->getRawOriginal('logo');

        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        try {
            /** @var \Illuminate\Filesystem\AwsS3V3Adapter $disk */
            $disk = Storage::disk('wahems_storage');

            return $disk->temporaryUrl($path, now()->addMinutes(5));
        } catch (\Throwable $e) {
            return null;
        }
    }
    public function getLogoBase64Attribute(): ?string
    {
        // Use the stored object key — never $this->logo (accessor returns a temporary URL).
        $path = $this->getRawOriginal('logo') ?? $this->attributes['logo'] ?? null;

        if (! $path || ! is_string($path)) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return null;
        }

        try {
            /** @var \Illuminate\Contracts\Filesystem\Filesystem|\Illuminate\Filesystem\FilesystemAdapter $disk */
            $disk = Storage::disk('wahems_storage');

            if (! $disk->exists($path)) {
                return null;
            }

            $file = $disk->get($path);
            $mimeType = $disk->mimeType($path) ?? 'image/png';

            return 'data:' . $mimeType . ';base64,' . base64_encode($file);
        } catch (\Throwable $e) {
            return null;
        }
    }


    public function facilities(): BelongsToMany
    {
        return $this->belongsToMany(Facility::class, "cluster_facility", "cluster_id", "facility_id");
    }

    public function eventParticipants(): HasMany
    {
        return $this->hasMany(EventParticipant::class);
    }
}
