<?php

uses(Tests\TestCase::class);

use App\Exports\EventExamRecordsExport;
use App\Exports\EventExport;
use App\Exports\SurveyResultExport;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Facades\Excel;

it('requires php 8.3 or newer for excel 4', function () {
    expect(PHP_VERSION_ID)->toBeGreaterThanOrEqual(80300);
});

it('loads critical runtime classes after dependency updates', function () {
    expect(class_exists(\PhpOffice\PhpSpreadsheet\Spreadsheet::class))->toBeTrue();
    expect(class_exists(\League\Flysystem\AwsS3V3\AwsS3V3Adapter::class))->toBeTrue();
    expect(class_exists(\Dompdf\Dompdf::class))->toBeTrue();
    expect(class_exists(\Maatwebsite\Excel\Excel::class))->toBeTrue();
});

it('keeps wahems_storage soft-fail friendly', function () {
    $disk = config('filesystems.disks.wahems_storage');

    expect($disk)->toBeArray()
        ->and($disk['driver'])->toBe('s3')
        ->and($disk['throw'] ?? true)->toBeFalse();
});

it('can generate a minimal xlsx via maatwebsite excel 4', function () {
    $raw = Excel::raw(new class implements FromArray, WithHeadings
    {
        public function array(): array
        {
            return [['ok', 1]];
        }

        public function headings(): array
        {
            return ['status', 'n'];
        }
    }, \Maatwebsite\Excel\Excel::XLSX);

    expect($raw)->toBeString()->and(strlen($raw))->toBeGreaterThan(100);
});

it('can render a minimal pdf via dompdf', function () {
    $output = Pdf::loadHTML('<html><body><p>ok</p></body></html>')->output();

    expect($output)->toBeString()->and(strlen($output))->toBeGreaterThan(100);
});

it('keeps export contracts typed for excel 4', function () {
    expect((new \ReflectionMethod(EventExport::class, 'collection'))->hasReturnType())->toBeTrue();
    expect((new \ReflectionMethod(EventExport::class, 'map'))->hasReturnType())->toBeTrue();
    expect((string) (new \ReflectionMethod(EventExport::class, 'map'))->getParameters()[0]->getType())->toBe('mixed');
    expect((new \ReflectionMethod(SurveyResultExport::class, 'collection'))->hasReturnType())->toBeTrue();
    expect((new \ReflectionMethod(EventExamRecordsExport::class, 'array'))->hasReturnType())->toBeTrue();
});
