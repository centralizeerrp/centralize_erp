<?php

namespace App\Console\Commands;

use App\Exports\EventExamRecordsExport;
use App\Exports\EventExport;
use App\Exports\SurveyResultExport;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Facades\Excel;
use ReflectionClass;
use ReflectionMethod;
use Throwable;

class CompatCheckCommand extends Command
{
    protected $signature = 'app:compat-check
                            {--strict : Fail on production Spaces config gaps (not only hard errors)}';

    protected $description = 'Verify PHP/runtime deps for Excel, Dompdf, and Spaces before deploy';

    public function handle(): int
    {
        $failed = false;
        $warnings = 0;

        $this->info('PHP '.PHP_VERSION);

        if (PHP_VERSION_ID < 80300) {
            $this->error('PHP 8.3+ is required (maatwebsite/excel 4).');
            $failed = true;
        } else {
            $this->line('  ✓ PHP version OK');
        }

        foreach ([
            'Maatwebsite\\Excel\\Facades\\Excel' => 'Excel facade',
            'PhpOffice\\PhpSpreadsheet\\Spreadsheet' => 'PhpSpreadsheet',
            'League\\Flysystem\\AwsS3V3\\AwsS3V3Adapter' => 'Flysystem S3 adapter',
            'Dompdf\\Dompdf' => 'Dompdf',
            'Barryvdh\\DomPDF\\Facade\\Pdf' => 'Laravel Dompdf facade',
        ] as $class => $label) {
            if (! class_exists($class) && ! interface_exists($class)) {
                $this->error("Missing {$label} ({$class}). Run composer install.");
                $failed = true;
            } else {
                $this->line("  ✓ {$label}");
            }
        }

        $disk = config('filesystems.disks.wahems_storage');
        if (! is_array($disk) || ($disk['driver'] ?? null) !== 's3') {
            $this->error('filesystems.disks.wahems_storage must use the s3 driver.');
            $failed = true;
        } else {
            $this->line('  ✓ wahems_storage disk configured as s3');
            if (($disk['throw'] ?? true) !== false) {
                $this->warn('  ! wahems_storage.throw should be false so missing Spaces creds do not 500 pages.');
                $warnings++;
            }
        }

        $spacesKeys = ['DO_SPACES_KEY', 'DO_SPACES_SECRET', 'DO_SPACES_REGION', 'DO_SPACES_BUCKET', 'DO_SPACES_ENDPOINT'];
        $missingSpaces = array_values(array_filter($spacesKeys, fn (string $key) => blank(env($key))));

        if ($missingSpaces !== []) {
            $msg = 'Spaces env incomplete ('.implode(', ', $missingSpaces).'). Logos/PDFs that need storage may be empty locally.';
            if ($this->option('strict') || app()->environment('production')) {
                $this->error($msg);
                $failed = true;
            } else {
                $this->warn('  ! '.$msg);
                $warnings++;
            }
        } else {
            $this->line('  ✓ Spaces env present');
            try {
                Storage::disk('wahems_storage');
                $this->line('  ✓ wahems_storage disk resolves');
            } catch (Throwable $e) {
                $this->error('wahems_storage disk failed to resolve: '.$e->getMessage());
                $failed = true;
            }
        }

        try {
            $raw = Excel::raw(new class implements FromArray, WithHeadings
            {
                public function array(): array
                {
                    return [['compat', 1]];
                }

                public function headings(): array
                {
                    return ['label', 'value'];
                }
            }, \Maatwebsite\Excel\Excel::XLSX);

            if (! is_string($raw) || strlen($raw) < 100) {
                $this->error('Excel smoke export produced an unexpectedly small payload.');
                $failed = true;
            } else {
                $this->line('  ✓ Excel XLSX smoke export OK ('.strlen($raw).' bytes)');
            }
        } catch (Throwable $e) {
            $this->error('Excel smoke export failed: '.$e->getMessage());
            $failed = true;
        }

        try {
            $pdf = Pdf::loadHTML('<html><body><p>compat-check</p></body></html>');
            $output = $pdf->output();
            if (! is_string($output) || strlen($output) < 100) {
                $this->error('Dompdf smoke render produced an unexpectedly small payload.');
                $failed = true;
            } else {
                $this->line('  ✓ Dompdf smoke render OK ('.strlen($output).' bytes)');
            }
        } catch (Throwable $e) {
            $this->error('Dompdf smoke render failed: '.$e->getMessage());
            $failed = true;
        }

        foreach ([
            EventExport::class => 'map',
            SurveyResultExport::class => 'collection',
            EventExamRecordsExport::class => 'array',
        ] as $exportClass => $methodName) {
            $method = new ReflectionMethod($exportClass, $methodName);
            if (! $method->hasReturnType()) {
                $this->error("{$exportClass}::{$methodName}() must declare a return type for Excel 4.");
                $failed = true;
            } else {
                $this->line("  ✓ {$exportClass}::{$methodName}() typed");
            }
        }

        // Ensure WithMapping signature stays Excel-4 compatible
        $map = (new ReflectionClass(EventExport::class))->getMethod('map');
        $params = $map->getParameters();
        $type = $params[0]->getType();
        if ($type === null || (string) $type !== 'mixed') {
            $this->error('EventExport::map() must use map(mixed $row): array for Excel 4.');
            $failed = true;
        }

        if ($failed) {
            $this->newLine();
            $this->error('Compat check failed. Fix the errors above before deploying.');

            return self::FAILURE;
        }

        $this->newLine();
        $this->info($warnings > 0
            ? "Compat check passed with {$warnings} warning(s)."
            : 'Compat check passed.');

        return self::SUCCESS;
    }
}
