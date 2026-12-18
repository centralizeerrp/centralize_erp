<?php

use App\Models\Item;
use Carbon\Carbon;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

Artisan::command('report:capture-year-end-stock {year?}', function (?int $year = null) {
    $year = $year ?? Carbon::now()->year;

    $reportsDir = storage_path('app/reports');
    if (!is_dir($reportsDir)) {
        mkdir($reportsDir, 0755, true);
    }

    $snapshotPath = $reportsDir . DIRECTORY_SEPARATOR . 'year_end_stock_snapshots.json';

    $snapshots = [];
    if (file_exists($snapshotPath)) {
        $decoded = json_decode((string) file_get_contents($snapshotPath), true);
        $snapshots = is_array($decoded) ? $decoded : [];
    }

    $itemStocks = Item::query()
        ->select('id', 'quantity')
        ->get()
        ->mapWithKeys(function (Item $item) {
            return [(string) $item->id => max((int) $item->quantity, 0)];
        })
        ->toArray();

    $snapshots[(string) $year] = [
        'total_in_stock' => array_sum($itemStocks),
        'items' => $itemStocks,
    ];
    ksort($snapshots, SORT_NUMERIC);

    file_put_contents(
        $snapshotPath,
        json_encode($snapshots, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
    );

    $this->info(
        'Saved year-end stock snapshot for '
        . $year
        . ': total_in_stock='
        . $snapshots[(string) $year]['total_in_stock']
        . ', items='
        . count($snapshots[(string) $year]['items'])
    );
})->purpose('Capture total in-stock quantity as a year-end snapshot');
