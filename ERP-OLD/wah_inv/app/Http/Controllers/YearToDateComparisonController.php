<?php

namespace App\Http\Controllers;

use App\Models\AssignedItem;
use App\Models\BorrowedItem;
use App\Models\Item;
use App\Models\ItemRequest;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\Chart\Axis;
use PhpOffice\PhpSpreadsheet\Chart\Chart;
use PhpOffice\PhpSpreadsheet\Chart\DataSeries;
use PhpOffice\PhpSpreadsheet\Chart\DataSeriesValues;
use PhpOffice\PhpSpreadsheet\Chart\Legend;
use PhpOffice\PhpSpreadsheet\Chart\PlotArea;
use PhpOffice\PhpSpreadsheet\Chart\Title;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class YearToDateComparisonController extends Controller
{
    public function export()
    {
        set_time_limit(180);

        $now = Carbon::now();
        $currentYear = $now->year;
        $lastYear = $currentYear - 1;

        $reportsDir = storage_path('app/reports');
        if (!is_dir($reportsDir)) {
            mkdir($reportsDir, 0755, true);
        }

        $snapshotPath = $reportsDir . DIRECTORY_SEPARATOR . 'year_end_stock_snapshots.json';
        $snapshots = $this->loadYearEndSnapshots($snapshotPath);

        $allItems = Item::orderBy('category')->orderBy('name')->get();

        // Capture year-end tally only on Dec 31.
        if ($now->month === 12 && $now->day === 31) {
            $itemStocks = $allItems->mapWithKeys(function ($item) {
                return [(string) $item->id => max((int) $item->quantity, 0)];
            })->toArray();

            $snapshots[(string) $currentYear] = [
                'total_in_stock' => array_sum($itemStocks),
                'items' => $itemStocks,
            ];
            $this->saveYearEndSnapshots($snapshotPath, $snapshots);
        }

        // Initial stocks for report year come from end-of-year snapshots.
        $previousYearInitialKey = (string) ($lastYear - 1);
        $currentYearInitialKey = (string) $lastYear;
        $previousYearInitialByItem = $this->snapshotItemsForYear($snapshots, $previousYearInitialKey);
        $currentYearInitialByItem = $this->snapshotItemsForYear($snapshots, $currentYearInitialKey);

        $approvedRequestsThisYear = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $assignedThisYear = AssignedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $borrowedThisYear = BorrowedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $approvedRequestsLastYear = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $assignedLastYear = AssignedItem::whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $borrowedLastYear = BorrowedItem::whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $returnedThisYear = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->where('items.consumable', 1)
            ->whereNotNull('borrowed_items.return_date')
            ->whereYear('borrowed_items.return_date', $currentYear)
            ->select('borrowed_items.item_id', DB::raw('SUM(borrowed_items.quantity) as total'))
            ->groupBy('borrowed_items.item_id')
            ->pluck('total', 'borrowed_items.item_id');

        $returnedLastYear = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->where('items.consumable', 1)
            ->whereNotNull('borrowed_items.return_date')
            ->whereYear('borrowed_items.return_date', $lastYear)
            ->select('borrowed_items.item_id', DB::raw('SUM(borrowed_items.quantity) as total'))
            ->groupBy('borrowed_items.item_id')
            ->pluck('total', 'borrowed_items.item_id');

        $approvedByItemQuarterCurrent = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('QUARTER(created_at) as quarter'), DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id', 'quarter')
            ->get();

        $assignedByItemQuarterCurrent = AssignedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('QUARTER(created_at) as quarter'), DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id', 'quarter')
            ->get();

        $borrowedByItemQuarterCurrent = BorrowedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('QUARTER(created_at) as quarter'), DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id', 'quarter')
            ->get();

        $returnedByItemQuarterCurrent = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->where('items.consumable', 1)
            ->whereNotNull('borrowed_items.return_date')
            ->whereYear('borrowed_items.return_date', $currentYear)
            ->select('borrowed_items.item_id', DB::raw('QUARTER(borrowed_items.return_date) as quarter'), DB::raw('SUM(borrowed_items.quantity) as total'))
            ->groupBy('borrowed_items.item_id', 'quarter')
            ->get();

        $toItemQuarterMap = static function ($rows): array {
            $map = [];
            foreach ($rows as $row) {
                $itemId = (int) ($row->item_id ?? 0);
                $quarter = (int) ($row->quarter ?? 0);
                if ($itemId <= 0 || $quarter < 1 || $quarter > 4) {
                    continue;
                }

                if (!isset($map[$itemId])) {
                    $map[$itemId] = [1 => 0, 2 => 0, 3 => 0, 4 => 0];
                }
                $map[$itemId][$quarter] += (int) ($row->total ?? 0);
            }

            return $map;
        };

        $approvedItemQuarterMap = $toItemQuarterMap($approvedByItemQuarterCurrent);
        $assignedItemQuarterMap = $toItemQuarterMap($assignedByItemQuarterCurrent);
        $borrowedItemQuarterMap = $toItemQuarterMap($borrowedByItemQuarterCurrent);
        $returnedItemQuarterMap = $toItemQuarterMap($returnedByItemQuarterCurrent);

        $quarterlyCurrent = [];
        $quarterlyPrevious = [];

        $addQuarterlyValue = static function (array &$target, string $category, int $quarter, int $value): void {
            if ($quarter < 1 || $quarter > 4) {
                return;
            }

            if (!isset($target[$category])) {
                $target[$category] = [1 => 0, 2 => 0, 3 => 0, 4 => 0];
            }

            $target[$category][$quarter] += $value;
        };

        $aggregateToQuarterly = static function ($rows, array &$target, bool $negate = false) use ($addQuarterlyValue): void {
            foreach ($rows as $row) {
                $category = (string) ($row->category ?? '-');
                $quarter = (int) ($row->quarter ?? 0);
                $value = (int) ($row->total ?? 0);
                $addQuarterlyValue($target, $category, $quarter, $negate ? (-1 * $value) : $value);
            }
        };

        $approvedQuarterlyCurrent = ItemRequest::join('items', 'items.id', '=', 'item_requests.item_id')
            ->where('item_requests.status', 'approved')
            ->whereYear('item_requests.created_at', $currentYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(item_requests.created_at) as quarter, SUM(item_requests.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();
        $approvedQuarterlyPrevious = ItemRequest::join('items', 'items.id', '=', 'item_requests.item_id')
            ->where('item_requests.status', 'approved')
            ->whereYear('item_requests.created_at', $lastYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(item_requests.created_at) as quarter, SUM(item_requests.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();

        $assignedQuarterlyCurrent = AssignedItem::join('items', 'items.id', '=', 'assigned_items.item_id')
            ->whereYear('assigned_items.created_at', $currentYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(assigned_items.created_at) as quarter, SUM(assigned_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();
        $assignedQuarterlyPrevious = AssignedItem::join('items', 'items.id', '=', 'assigned_items.item_id')
            ->whereYear('assigned_items.created_at', $lastYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(assigned_items.created_at) as quarter, SUM(assigned_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();

        $borrowedQuarterlyCurrent = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->whereYear('borrowed_items.created_at', $currentYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(borrowed_items.created_at) as quarter, SUM(borrowed_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();
        $borrowedQuarterlyPrevious = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->whereYear('borrowed_items.created_at', $lastYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(borrowed_items.created_at) as quarter, SUM(borrowed_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();

        $returnedQuarterlyCurrent = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->where('items.consumable', 1)
            ->whereNotNull('borrowed_items.return_date')
            ->whereYear('borrowed_items.return_date', $currentYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(borrowed_items.return_date) as quarter, SUM(borrowed_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();
        $returnedQuarterlyPrevious = BorrowedItem::join('items', 'items.id', '=', 'borrowed_items.item_id')
            ->where('items.consumable', 1)
            ->whereNotNull('borrowed_items.return_date')
            ->whereYear('borrowed_items.return_date', $lastYear)
            ->selectRaw('COALESCE(items.category, "-") as category, QUARTER(borrowed_items.return_date) as quarter, SUM(borrowed_items.quantity) as total')
            ->groupBy('category', 'quarter')
            ->get();

        $nonConsumableQuarterlyCurrent = Item::query()
            ->where('consumable', '!=', 1)
            ->whereIn('status', ['Disposed', 'Returned', 'Donated', 'For Disposal', 'For Donation'])
            ->whereYear('updated_at', $currentYear)
            ->selectRaw('COALESCE(category, "-") as category, QUARTER(updated_at) as quarter, COUNT(*) as total')
            ->groupBy('category', 'quarter')
            ->get();
        $nonConsumableQuarterlyPrevious = Item::query()
            ->where('consumable', '!=', 1)
            ->whereIn('status', ['Disposed', 'Returned', 'Donated', 'For Disposal', 'For Donation'])
            ->whereYear('updated_at', $lastYear)
            ->selectRaw('COALESCE(category, "-") as category, QUARTER(updated_at) as quarter, COUNT(*) as total')
            ->groupBy('category', 'quarter')
            ->get();

        $aggregateToQuarterly($approvedQuarterlyCurrent, $quarterlyCurrent);
        $aggregateToQuarterly($assignedQuarterlyCurrent, $quarterlyCurrent);
        $aggregateToQuarterly($borrowedQuarterlyCurrent, $quarterlyCurrent);
        $aggregateToQuarterly($returnedQuarterlyCurrent, $quarterlyCurrent, true);
        $aggregateToQuarterly($nonConsumableQuarterlyCurrent, $quarterlyCurrent);

        $aggregateToQuarterly($approvedQuarterlyPrevious, $quarterlyPrevious);
        $aggregateToQuarterly($assignedQuarterlyPrevious, $quarterlyPrevious);
        $aggregateToQuarterly($borrowedQuarterlyPrevious, $quarterlyPrevious);
        $aggregateToQuarterly($returnedQuarterlyPrevious, $quarterlyPrevious, true);
        $aggregateToQuarterly($nonConsumableQuarterlyPrevious, $quarterlyPrevious);

        $summary = [
            'previous_year' => [
                'total_different_items_consumed' => 0,
                'initial_stock' => 0,
                'total_approved_item_request' => 0,
                'total_item_consumed' => 0,
                'remaining_stocks' => 0,
            ],
            'current_year' => [
                'total_different_items_consumed' => 0,
                'initial_stock' => 0,
                'total_approved_item_request' => 0,
                'total_item_consumed' => 0,
                'remaining_stocks' => 0,
            ],
        ];

        $dashboardRows = [];
        $dispositionRows = [];
        $itemConsumptionSeed = [];
        $statusesConsumed = ['Disposed', 'Returned', 'Donated', 'For Disposal', 'For Donation'];
        $excludedDashboardStatuses = ['Disposed', 'Returned', 'Donated'];

        foreach ($allItems as $item) {
            if ((int) $item->consumable === 1) {
                $borrowedCurrent = $borrowedThisYear[$item->id] ?? 0;
                $borrowedLast = $borrowedLastYear[$item->id] ?? 0;
                $restockCurrent = (int) ($returnedThisYear[$item->id] ?? 0);
                $restockLast = (int) ($returnedLastYear[$item->id] ?? 0);

                $consumedCurrent = ($approvedRequestsThisYear[$item->id] ?? 0)
                    + ($assignedThisYear[$item->id] ?? 0)
                    + $borrowedCurrent
                    - $restockCurrent;
                $consumedCurrent = max($consumedCurrent, 0);

                $consumedLast = ($approvedRequestsLastYear[$item->id] ?? 0)
                    + ($assignedLastYear[$item->id] ?? 0)
                    + $borrowedLast
                    - $restockLast;
                $consumedLast = max($consumedLast, 0);

                $unitRestockCurrent = $restockCurrent;
            } else {
                $consumedCurrent = in_array($item->status, $statusesConsumed, true) ? 1 : 0;
                $consumedLast = 0;
                $unitRestockCurrent = 0;
            }

            $remainingStock = (int) $item->quantity;
            $initialStockCurrent = $remainingStock + (int) $consumedCurrent;

            $itemSnapshotKey = (string) $item->id;
            if (array_key_exists($itemSnapshotKey, $currentYearInitialByItem)) {
                $initialStockCurrent = (int) $currentYearInitialByItem[$itemSnapshotKey];
            }

            // Keep previous-year values scoped to previous-year data only.
            // Fallback order:
            // 1) End of year (lastYear - 1) snapshot = previous-year initial stock.
            // 2) End of lastYear snapshot = previous-year remaining stock.
            // 3) If snapshots are unavailable, use 0 to avoid coupling to live stock.
            $initialStockPrevious = 0;
            if (array_key_exists($itemSnapshotKey, $previousYearInitialByItem)) {
                $initialStockPrevious = (int) $previousYearInitialByItem[$itemSnapshotKey];
            }

            $remainingStockPrevious = max($initialStockPrevious - (int) $consumedLast, 0);
            if (array_key_exists($itemSnapshotKey, $currentYearInitialByItem)) {
                $remainingStockPrevious = (int) $currentYearInitialByItem[$itemSnapshotKey];
            }

            if ($consumedLast > 0) {
                $summary['previous_year']['total_different_items_consumed']++;
            }
            if ($consumedCurrent > 0) {
                $summary['current_year']['total_different_items_consumed']++;
            }

            $summary['previous_year']['initial_stock'] += $initialStockPrevious;
            $summary['previous_year']['total_approved_item_request'] += (int) ($approvedRequestsLastYear[$item->id] ?? 0);
            $summary['previous_year']['total_item_consumed'] += (int) $consumedLast;
            $summary['previous_year']['remaining_stocks'] += $remainingStockPrevious;

            $summary['current_year']['initial_stock'] += $initialStockCurrent;
            $summary['current_year']['total_approved_item_request'] += (int) ($approvedRequestsThisYear[$item->id] ?? 0);
            $summary['current_year']['total_item_consumed'] += (int) $consumedCurrent;
            $summary['current_year']['remaining_stocks'] += $remainingStock;

            $itemType = match ((int) $item->consumable) {
                1 => 'Consumable',
                0 => 'Non-Consumable',
                default => 'Non-Requestable',
            };

            $itemConsumptionSeed[(int) $item->id] = [
                'item_id' => $item->item_code,
                'item_name' => $item->name,
                'category' => $item->category ?? '-',
                'unit' => $item->unit ?? '-',
                'item_type' => $itemType,
                'is_consumable' => ((int) $item->consumable === 1),
                'status' => (string) ($item->status ?? '-'),
                'status_updated_at' => $item->updated_at,
                'initial_stock' => (int) $initialStockCurrent,
            ];

            if (in_array((string) $item->status, $excludedDashboardStatuses, true)) {
                $dispositionRows[] = [
                    'item_id' => $item->item_code,
                    'item_name' => $item->name,
                    'category' => $item->category ?? '-',
                    'unit' => $item->unit ?? '-',
                    'item_type' => $itemType,
                    'initial_stock' => $initialStockCurrent,
                    'unit_restock' => (int) $unitRestockCurrent,
                    'unit_consumption' => (int) $consumedCurrent,
                    'remaining_stock' => $remainingStock,
                    'status' => $item->status ?? '-',
                    'disposition_date' => $item->updated_at ? $item->updated_at->format('Y-m-d H:i') : '-',
                ];
                continue;
            }

            $dashboardRows[] = [
                'item_id' => $item->item_code,
                'item_name' => $item->name,
                'category' => $item->category ?? '-',
                'unit' => $item->unit ?? '-',
                'item_type' => $itemType,
                'initial_stock' => $initialStockCurrent,
                'unit_restock' => (int) $unitRestockCurrent,
                'unit_consumption' => (int) $consumedCurrent,
                'remaining_stock' => $remainingStock,
                'status' => $item->status ?? '-',
            ];
        }

        usort($dashboardRows, function (array $a, array $b) {
            $categoryCompare = strcasecmp((string) ($a['category'] ?? ''), (string) ($b['category'] ?? ''));
            if ($categoryCompare !== 0) {
                return $categoryCompare;
            }

            $aOutOfStock = (strcasecmp((string) ($a['status'] ?? ''), 'Out of Stock') === 0) ? 0 : 1;
            $bOutOfStock = (strcasecmp((string) ($b['status'] ?? ''), 'Out of Stock') === 0) ? 0 : 1;
            if ($aOutOfStock !== $bOutOfStock) {
                return $aOutOfStock <=> $bOutOfStock;
            }

            return strcasecmp((string) ($a['item_name'] ?? ''), (string) ($b['item_name'] ?? ''));
        });

        usort($dispositionRows, function (array $a, array $b) {
            $nameCompare = strcasecmp((string) ($a['item_name'] ?? ''), (string) ($b['item_name'] ?? ''));
            if ($nameCompare !== 0) {
                return $nameCompare;
            }

            return strcasecmp((string) ($a['category'] ?? ''), (string) ($b['category'] ?? ''));
        });

        $itemConsumptionByQuarter = [1 => [], 2 => [], 3 => [], 4 => []];
        foreach ($itemConsumptionSeed as $itemId => $seed) {
            $runningRemaining = (int) $seed['initial_stock'];

            for ($quarter = 1; $quarter <= 4; $quarter++) {
                if ($seed['is_consumable']) {
                    $approvedQ = (int) ($approvedItemQuarterMap[$itemId][$quarter] ?? 0);
                    $assignedQ = (int) ($assignedItemQuarterMap[$itemId][$quarter] ?? 0);
                    $borrowedQ = (int) ($borrowedItemQuarterMap[$itemId][$quarter] ?? 0);
                    $restockQ = (int) ($returnedItemQuarterMap[$itemId][$quarter] ?? 0);
                    $consumedQ = max($approvedQ + $assignedQ + $borrowedQ - $restockQ, 0);
                } else {
                    $restockQ = 0;
                    $updatedAt = $seed['status_updated_at'];
                    $consumedQ = 0;
                    if (
                        in_array($seed['status'], $statusesConsumed, true)
                        && $updatedAt instanceof Carbon
                        && (int) $updatedAt->year === $currentYear
                        && (int) $updatedAt->quarter === $quarter
                    ) {
                        $consumedQ = 1;
                    }
                }

                $runningRemaining = max($runningRemaining + $restockQ - $consumedQ, 0);

                if ($consumedQ <= 0) {
                    continue;
                }

                $itemConsumptionByQuarter[$quarter][] = [
                    'item_id' => $seed['item_id'],
                    'item_name' => $seed['item_name'],
                    'category' => $seed['category'],
                    'unit' => $seed['unit'],
                    'item_type' => $seed['item_type'],
                    'initial_stock' => (int) $seed['initial_stock'],
                    'unit_restock' => (int) $restockQ,
                    'unit_consumption' => (int) $consumedQ,
                    'remaining_stock' => (int) $runningRemaining,
                ];
            }
        }

        for ($quarter = 1; $quarter <= 4; $quarter++) {
            usort($itemConsumptionByQuarter[$quarter], function (array $a, array $b) {
                $categoryCompare = strcasecmp((string) ($a['category'] ?? ''), (string) ($b['category'] ?? ''));
                if ($categoryCompare !== 0) {
                    return $categoryCompare;
                }

                $consumptionCompare = ((int) ($b['unit_consumption'] ?? 0)) <=> ((int) ($a['unit_consumption'] ?? 0));
                if ($consumptionCompare !== 0) {
                    return $consumptionCompare;
                }

                return strcasecmp((string) ($a['item_name'] ?? ''), (string) ($b['item_name'] ?? ''));
            });
        }

        // Apply stored year-end snapshots when available.
        $previousYearSnapshotTotal = $this->snapshotTotalForYear($snapshots, $previousYearInitialKey);
        $currentYearSnapshotTotal = $this->snapshotTotalForYear($snapshots, $currentYearInitialKey);
        if ($previousYearSnapshotTotal !== null) {
            $summary['previous_year']['initial_stock'] = $previousYearSnapshotTotal;
        }
        if ($currentYearSnapshotTotal !== null) {
            $summary['current_year']['initial_stock'] = $currentYearSnapshotTotal;
        }

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $summaryTitle =  $lastYear . ' - ' . $currentYear . ' Inventory Summary';

        $quarterlyCurrentTotals = [1 => 0, 2 => 0, 3 => 0, 4 => 0];
        $quarterlyPreviousTotals = [1 => 0, 2 => 0, 3 => 0, 4 => 0];

        foreach ($quarterlyCurrent as $categoryTotals) {
            for ($quarter = 1; $quarter <= 4; $quarter++) {
                $quarterlyCurrentTotals[$quarter] += max((int) ($categoryTotals[$quarter] ?? 0), 0);
            }
        }

        foreach ($quarterlyPrevious as $categoryTotals) {
            for ($quarter = 1; $quarter <= 4; $quarter++) {
                $quarterlyPreviousTotals[$quarter] += max((int) ($categoryTotals[$quarter] ?? 0), 0);
            }
        }

        $maxQuarterlyConsumption = max(
            max($quarterlyCurrentTotals),
            max($quarterlyPreviousTotals)
        );

        $yAxisMajorUnit = 100;
        $yAxisMaximum = (int) (ceil(max($maxQuarterlyConsumption, $yAxisMajorUnit) / $yAxisMajorUnit) * $yAxisMajorUnit);

        $chartDataStartRow = 2;
        $chartDataRow = $chartDataStartRow;
        $sheetTitleEscaped = str_replace("'", "''", $sheet->getTitle());

        $sheet->setCellValue('AF1', 'Quarter');
        $sheet->setCellValue('AG1', (string) $lastYear);
        $sheet->setCellValue('AH1', (string) $currentYear);

        for ($quarter = 1; $quarter <= 4; $quarter++) {
            $sheet->setCellValue('AF' . $chartDataRow, 'Q' . $quarter);
            $sheet->setCellValue('AG' . $chartDataRow, (int) $quarterlyPreviousTotals[$quarter]);
            $sheet->setCellValue('AH' . $chartDataRow, (int) $quarterlyCurrentTotals[$quarter]);
            $chartDataRow++;
        }

        $chartDataEndRow = max($chartDataStartRow, $chartDataRow - 1);

        if ($chartDataEndRow >= $chartDataStartRow) {
            $seriesLabels = [
                new DataSeriesValues('String', "'{$sheetTitleEscaped}'!\$AG\$1", null, 1),
                new DataSeriesValues('String', "'{$sheetTitleEscaped}'!\$AH\$1", null, 1),
            ];

            $xAxisTickValues = [
                new DataSeriesValues('String', "'{$sheetTitleEscaped}'!\$AF\${$chartDataStartRow}:\$AF\${$chartDataEndRow}", null, $chartDataEndRow - $chartDataStartRow + 1),
            ];

            $dataSeriesValues = [
                new DataSeriesValues('Number', "'{$sheetTitleEscaped}'!\$AG\${$chartDataStartRow}:\$AG\${$chartDataEndRow}", null, $chartDataEndRow - $chartDataStartRow + 1),
                new DataSeriesValues('Number', "'{$sheetTitleEscaped}'!\$AH\${$chartDataStartRow}:\$AH\${$chartDataEndRow}", null, $chartDataEndRow - $chartDataStartRow + 1),
            ];

            $series = new DataSeries(
                DataSeries::TYPE_BARCHART,
                DataSeries::GROUPING_CLUSTERED,
                range(0, count($dataSeriesValues) - 1),
                $seriesLabels,
                $xAxisTickValues,
                $dataSeriesValues
            );
            $series->setPlotDirection(DataSeries::DIRECTION_COL);

            $xAxis = new Axis();
            $xAxis->setAxisOptionsProperties(
                Axis::AXIS_LABELS_NEXT_TO,
                null,
                null,
                null,
                Axis::TICK_MARK_NONE,
                Axis::TICK_MARK_NONE
            );

            $yAxis = new Axis();
            $yAxis->setAxisOptionsProperties(
                Axis::AXIS_LABELS_NEXT_TO,
                null,
                null,
                null,
                Axis::TICK_MARK_OUTSIDE,
                Axis::TICK_MARK_NONE,
                '0',
                (string) $yAxisMaximum,
                (string) $yAxisMajorUnit
            );

            $plotArea = new PlotArea(null, [$series]);
            $legend = new Legend(Legend::POSITION_BOTTOM, null, false);
            $chart = new Chart(
                'quarterly_category_consumption',
                new Title('Quarterly Category Consumption'),
                $legend,
                $plotArea,
                false,
                DataSeries::EMPTY_AS_GAP,
                new Title('Quarter Timeline'),
                new Title('Quantity'),
                $xAxis,
                $yAxis
            );

            // Place chart directly below the Current Year row in the summary.
            $chart->setTopLeftPosition('E8');
            $chart->setBottomRightPosition('Q27');
            $sheet->addChart($chart);

            // Keep helper data out of the visible report area.
            $sheet->getColumnDimension('AF')->setVisible(false);
            $sheet->getColumnDimension('AG')->setVisible(false);
            $sheet->getColumnDimension('AH')->setVisible(false);
        }

        $sheet->mergeCells('F2:J2');
        $sheet->setCellValue('F2', $summaryTitle);
        $sheet->getStyle('F2')->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('F2:J2')->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);
        $sheet->getStyle('F2:J2')->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);

        $sheet->setCellValue('F5', 'Total Different Items Consumed');
        $sheet->setCellValue('G5', 'Initial Stock');
        $sheet->setCellValue('H5', 'Total Approved Item Request');
        $sheet->setCellValue('I5', 'Total Item Consumed');
        $sheet->setCellValue('J5', 'Remaining Stocks');
        $sheet->getStyle('F5:J5')->getFont()->setBold(true);

        $sheet->setCellValue('E6', (string) ($currentYear - 1));
        $sheet->setCellValue('E7', (string) $currentYear);

        $sheet->setCellValue('F6', $summary['previous_year']['total_different_items_consumed']);
        $sheet->setCellValue('G6', $summary['previous_year']['initial_stock']);
        $sheet->setCellValue('H6', $summary['previous_year']['total_approved_item_request']);
        $sheet->setCellValue('I6', $summary['previous_year']['total_item_consumed']);
        $sheet->setCellValue('J6', $summary['previous_year']['remaining_stocks']);

        $sheet->setCellValue('F7', $summary['current_year']['total_different_items_consumed']);
        $sheet->setCellValue('G7', $summary['current_year']['initial_stock']);
        $sheet->setCellValue('H7', $summary['current_year']['total_approved_item_request']);
        $sheet->setCellValue('I7', $summary['current_year']['total_item_consumed']);
        $sheet->setCellValue('J7', $summary['current_year']['remaining_stocks']);

        $itemConsumptionRow = 29;
        $sheet->mergeCells('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow);
        $sheet->setCellValue('E' . $itemConsumptionRow, 'Item Consumption (' . $currentYear . ')');
        $sheet->getStyle('E' . $itemConsumptionRow)->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getAlignment()->setHorizontal(
            \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER
        );
        $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getAlignment()->setVertical(
            \PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER
        );

        for ($quarter = 1; $quarter <= 4; $quarter++) {
            $itemConsumptionRow += 2;

            $sheet->mergeCells('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow);
            $sheet->setCellValue('E' . $itemConsumptionRow, 'Q' . $quarter);
            $sheet->getStyle('E' . $itemConsumptionRow)->getFont()->setBold(true);
            $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getFill()->setFillType(
                \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID
            );
            $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getFill()->getStartColor()->setRGB('EDEDED');

            $itemConsumptionRow++;
            $sheet->setCellValue('E' . $itemConsumptionRow, 'Item ID');
            $sheet->setCellValue('F' . $itemConsumptionRow, 'Item Name');
            $sheet->setCellValue('G' . $itemConsumptionRow, 'Category');
            $sheet->setCellValue('H' . $itemConsumptionRow, 'Unit');
            $sheet->setCellValue('I' . $itemConsumptionRow, 'Item Type');
            $sheet->setCellValue('J' . $itemConsumptionRow, 'Unit Consumption');
            $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getFont()->setBold(true);

            $itemConsumptionRow++;
            if (empty($itemConsumptionByQuarter[$quarter])) {
                $sheet->mergeCells('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow);
                $sheet->setCellValue('E' . $itemConsumptionRow, 'No consumed items for Q' . $quarter . '.');
                continue;
            }

            $quarterRowsByCategory = [];
            foreach ($itemConsumptionByQuarter[$quarter] as $consumptionRow) {
                $categoryKey = (string) ($consumptionRow['category'] ?? '-');
                if (!isset($quarterRowsByCategory[$categoryKey])) {
                    $quarterRowsByCategory[$categoryKey] = [];
                }
                $quarterRowsByCategory[$categoryKey][] = $consumptionRow;
            }

            ksort($quarterRowsByCategory, SORT_NATURAL | SORT_FLAG_CASE);

            foreach ($quarterRowsByCategory as $category => $rows) {
                usort($rows, function (array $a, array $b) {
                    $consumptionCompare = ((int) ($b['unit_consumption'] ?? 0)) <=> ((int) ($a['unit_consumption'] ?? 0));
                    if ($consumptionCompare !== 0) {
                        return $consumptionCompare;
                    }

                    return strcasecmp((string) ($a['item_name'] ?? ''), (string) ($b['item_name'] ?? ''));
                });

                $sheet->mergeCells('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow);
                $sheet->setCellValue('E' . $itemConsumptionRow, (string) $category);
                $sheet->getStyle('E' . $itemConsumptionRow)->getFont()->setBold(true);
                $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getFill()->setFillType(
                    \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID
                );
                $sheet->getStyle('E' . $itemConsumptionRow . ':J' . $itemConsumptionRow)->getFill()->getStartColor()->setRGB('EDEDED');
                $itemConsumptionRow++;

                foreach ($rows as $consumptionRow) {
                    $sheet->setCellValue('E' . $itemConsumptionRow, $consumptionRow['item_id']);
                    $sheet->setCellValue('F' . $itemConsumptionRow, $consumptionRow['item_name']);
                    $sheet->setCellValue('G' . $itemConsumptionRow, $consumptionRow['category']);
                    $sheet->setCellValue('H' . $itemConsumptionRow, $consumptionRow['unit']);
                    $sheet->setCellValue('I' . $itemConsumptionRow, $consumptionRow['item_type']);
                    $sheet->setCellValue('J' . $itemConsumptionRow, $consumptionRow['unit_consumption']);
                    $itemConsumptionRow++;
                }
            }
        }

        $sheet->mergeCells('T2:AC2');
        $sheet->setCellValue('T2', 'Inventory Dashboard');
        $sheet->getStyle('T2')->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('T2:AC2')->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);
        $sheet->getStyle('T2:AC2')->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);

        $sheet->setCellValue('T5', 'Item ID');
        $sheet->setCellValue('U5', 'Item Name');
        $sheet->setCellValue('V5', 'Category');
        $sheet->setCellValue('W5', 'Unit');
        $sheet->setCellValue('X5', 'Item Type');
        $sheet->setCellValue('Y5', 'Initial Stock');
        $sheet->setCellValue('Z5', 'Unit Restock');
        $sheet->setCellValue('AA5', 'Unit Consumption');
        $sheet->setCellValue('AB5', 'Remaining Stock');
        $sheet->setCellValue('AC5', 'Status');
        $sheet->getStyle('T5:AC5')->getFont()->setBold(true);

        $row = 6;
        $currentCategory = null;
        foreach ($dashboardRows as $inventoryRow) {
            if ($currentCategory !== $inventoryRow['category']) {
                $currentCategory = $inventoryRow['category'];
                $sheet->mergeCells('T' . $row . ':AC' . $row);
                $sheet->setCellValue('T' . $row, (string) $currentCategory);
                $sheet->getStyle('T' . $row)->getFont()->setBold(true);
                $sheet->getStyle('T' . $row . ':AC' . $row)->getFill()->setFillType(
                    \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID
                );
                $sheet->getStyle('T' . $row . ':AC' . $row)->getFill()->getStartColor()->setRGB('EDEDED');
                $row++;
            }

            $sheet->setCellValue('T' . $row, $inventoryRow['item_id']);
            $sheet->setCellValue('U' . $row, $inventoryRow['item_name']);
            $sheet->setCellValue('V' . $row, $inventoryRow['category']);
            $sheet->setCellValue('W' . $row, $inventoryRow['unit']);
            $sheet->setCellValue('X' . $row, $inventoryRow['item_type']);
            $sheet->setCellValue('Y' . $row, $inventoryRow['initial_stock']);
            $sheet->setCellValue('Z' . $row, $inventoryRow['unit_restock']);
            $sheet->setCellValue('AA' . $row, $inventoryRow['unit_consumption']);
            $sheet->setCellValue('AB' . $row, $inventoryRow['remaining_stock']);
            $sheet->setCellValue('AC' . $row, $inventoryRow['status']);
            $row++;
        }

        $row += 2;
        $sheet->mergeCells('T' . $row . ':AD' . $row);
        $sheet->setCellValue('T' . $row, 'Items Dispositions');
        $sheet->getStyle('T' . $row)->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('T' . $row . ':AD' . $row)->getAlignment()->setHorizontal(
            \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER
        );
        $sheet->getStyle('T' . $row . ':AD' . $row)->getAlignment()->setVertical(
            \PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER
        );

        $row++;
        $sheet->setCellValue('T' . $row, 'Item ID');
        $sheet->setCellValue('U' . $row, 'Item Name');
        $sheet->setCellValue('V' . $row, 'Category');
        $sheet->setCellValue('W' . $row, 'Unit');
        $sheet->setCellValue('X' . $row, 'Item Type');
        $sheet->setCellValue('Y' . $row, 'Initial Stock');
        $sheet->setCellValue('Z' . $row, 'Unit Restock');
        $sheet->setCellValue('AA' . $row, 'Unit Consumption');
        $sheet->setCellValue('AB' . $row, 'Remaining Stock');
        $sheet->setCellValue('AC' . $row, 'Status');
        $sheet->setCellValue('AD' . $row, 'Disposition Date');
        $sheet->getStyle('T' . $row . ':AD' . $row)->getFont()->setBold(true);

        $row++;
        foreach ($dispositionRows as $dispositionRow) {
            $sheet->setCellValue('T' . $row, $dispositionRow['item_id']);
            $sheet->setCellValue('U' . $row, $dispositionRow['item_name']);
            $sheet->setCellValue('V' . $row, $dispositionRow['category']);
            $sheet->setCellValue('W' . $row, $dispositionRow['unit']);
            $sheet->setCellValue('X' . $row, $dispositionRow['item_type']);
            $sheet->setCellValue('Y' . $row, $dispositionRow['initial_stock']);
            $sheet->setCellValue('Z' . $row, $dispositionRow['unit_restock']);
            $sheet->setCellValue('AA' . $row, $dispositionRow['unit_consumption']);
            $sheet->setCellValue('AB' . $row, $dispositionRow['remaining_stock']);
            $sheet->setCellValue('AC' . $row, $dispositionRow['status']);
            $sheet->setCellValue('AD' . $row, $dispositionRow['disposition_date']);
            $row++;
        }

        // Fixed widths are significantly faster than autosize for large exports.
        $sheet->getColumnDimension('E')->setWidth(16);
        $sheet->getColumnDimension('F')->setWidth(30);
        $sheet->getColumnDimension('G')->setWidth(14);
        $sheet->getColumnDimension('H')->setWidth(26);
        $sheet->getColumnDimension('I')->setWidth(18);
        $sheet->getColumnDimension('J')->setWidth(18);
        $sheet->getColumnDimension('K')->setWidth(14);
        $sheet->getColumnDimension('L')->setWidth(18);
        $sheet->getColumnDimension('M')->setWidth(16);
        $sheet->getColumnDimension('T')->setWidth(14);
        $sheet->getColumnDimension('U')->setWidth(28);
        $sheet->getColumnDimension('V')->setWidth(18);
        $sheet->getColumnDimension('W')->setWidth(12);
        $sheet->getColumnDimension('X')->setWidth(18);
        $sheet->getColumnDimension('Y')->setWidth(14);
        $sheet->getColumnDimension('Z')->setWidth(14);
        $sheet->getColumnDimension('AA')->setWidth(18);
        $sheet->getColumnDimension('AB')->setWidth(16);
        $sheet->getColumnDimension('AC')->setWidth(16);
        $sheet->getColumnDimension('AD')->setWidth(20);

        $fileName = 'YearToDate.xlsx';
        $localFilePath = $reportsDir . DIRECTORY_SEPARATOR . $fileName;
        $writer = new Xlsx($spreadsheet);
        $writer->setIncludeCharts(true);
        $writer->save($localFilePath);

        return response()->download($localFilePath, $fileName);
    }

    private function loadYearEndSnapshots(string $snapshotPath): array
    {
        if (!file_exists($snapshotPath)) {
            return [];
        }

        $content = file_get_contents($snapshotPath);
        $decoded = json_decode((string) $content, true);

        return is_array($decoded) ? $decoded : [];
    }

    private function saveYearEndSnapshots(string $snapshotPath, array $snapshots): void
    {
        ksort($snapshots, SORT_NUMERIC);
        file_put_contents(
            $snapshotPath,
            json_encode($snapshots, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
        );
    }

    private function snapshotItemsForYear(array $snapshots, string $year): array
    {
        if (!isset($snapshots[$year]) || !is_array($snapshots[$year])) {
            return [];
        }

        $entry = $snapshots[$year];
        if (!isset($entry['items']) || !is_array($entry['items'])) {
            return [];
        }

        $result = [];
        foreach ($entry['items'] as $itemId => $qty) {
            $result[(string) $itemId] = max((int) $qty, 0);
        }

        return $result;
    }

    private function snapshotTotalForYear(array $snapshots, string $year): ?int
    {
        if (!isset($snapshots[$year])) {
            return null;
        }

        $entry = $snapshots[$year];
        if (is_numeric($entry)) {
            return max((int) $entry, 0);
        }

        if (is_array($entry)) {
            if (isset($entry['total_in_stock']) && is_numeric($entry['total_in_stock'])) {
                return max((int) $entry['total_in_stock'], 0);
            }

            if (isset($entry['items']) && is_array($entry['items'])) {
                $total = 0;
                foreach ($entry['items'] as $qty) {
                    $total += max((int) $qty, 0);
                }
                return $total;
            }
        }

        return null;
    }
}
