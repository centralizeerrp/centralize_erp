<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Item;
use App\Models\ItemRequest;
use App\Models\AssignedItem;
use App\Models\BorrowedItem;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Ods;

class ReportsController extends Controller
{
    public function stocks()
    {
        $currentYear = Carbon::now()->year;
        $lastYear = $currentYear - 1;

        // Fetch all items
        $allItems = Item::orderBy('category')->get();

        // 1. Approved Requests This Year
        $approvedRequestsThisYear = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 2. Assigned Items This Year
        $assignedThisYear = AssignedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');


        // 3. Borrowed Items This Year (all borrowed)
        $borrowedThisYear = BorrowedItem::whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 3. Returned Borrowed Items This Year (where return_date is not null)
        $returnedBorrowedThisYear = BorrowedItem::whereYear('created_at', $currentYear)
            ->whereNotNull('return_date')
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 1b. Approved Requests Last Year
        $approvedRequestsLastYear = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 2b. Assigned Items Last Year
        $assignedLastYear = AssignedItem::whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 3b. Borrowed Items Last Year (all borrowed)
        $borrowedLastYear = BorrowedItem::whereYear('created_at', $lastYear)
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // 3b. Returned Borrowed Items Last Year (where return_date is not null)
        $returnedBorrowedLastYear = BorrowedItem::whereYear('created_at', $lastYear)
            ->whereNotNull('return_date')
            ->select('item_id', DB::raw('SUM(quantity) as total'))
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        // Calculate consumption for previous and current year
        // and group by category for the chart
        $stockByCategory = [];
        foreach ($allItems as $item) {
            if ($item->consumable) {
                // Consumable: use previous logic
                $borrowedCurrent = $borrowedThisYear[$item->id] ?? 0;
                $borrowedLast = $borrowedLastYear[$item->id] ?? 0;
                $totalReturned = $item->total_returned ?? 0;
                $consumedCurrent = ($approvedRequestsThisYear[$item->id] ?? 0) + ($assignedThisYear[$item->id] ?? 0) + $borrowedCurrent - $totalReturned;
                $consumedCurrent = max($consumedCurrent, 0);
                $consumedLast = ($approvedRequestsLastYear[$item->id] ?? 0) + ($assignedLastYear[$item->id] ?? 0) + $borrowedLast;
                $consumedLast = max($consumedLast, 0);
            } else {
                // Non-consumable/non-requestable: only count as consumed if status is Disposed, Returned, or Donated
                $statusesConsumed = ['Disposed', 'Returned', 'Donated', 'For Disposal', 'For Donation'];
                $consumedCurrent = 0;
                $consumedLast = 0;
                if (in_array($item->status, $statusesConsumed, true)) {
                    $consumedCurrent = 1; // or use another logic if you want to count quantity, adjust as needed
                }
                // Optionally, if you want to check for last year, you need to store status history or have a way to know previous status
            }

            $item->consumption_current_year = $consumedCurrent;
            $item->consumption_last_year = $consumedLast;

            $category = $item->category ?? 'Uncategorized';
            if (!isset($stockByCategory[$category])) {
                $stockByCategory[$category] = ['category' => $category, 'current_year_total' => 0, 'previous_year_total' => 0];
            }
            $stockByCategory[$category]['current_year_total'] += $consumedCurrent;
            $stockByCategory[$category]['previous_year_total'] += $consumedLast;
        }
        $stockByCategory = array_values($stockByCategory);

        // Most Requested Items (All, not just top 10)
        $topRequestedItems = ItemRequest::select('item_id', DB::raw('SUM(quantity) as total_quantity'))
            ->with('item')
            ->groupBy('item_id')
            ->orderByDesc('total_quantity')
            ->get();

        // Most requested approved items (only for current year)
        $mostRequestedApproved = ItemRequest::where('status', 'approved')
            ->whereYear('created_at', $currentYear)
            ->select('item_id', DB::raw('SUM(quantity) as total_quantity'))
            ->with('item')
            ->groupBy('item_id')
            ->orderByDesc('total_quantity')
            ->get();

        // Employee requests this year
        $employeeRequests = User::select('id', 'fname', 'lname')
            ->with(['itemRequests' => function ($query) use ($currentYear) {
                $query->whereYear('created_at', $currentYear)
                    ->with('item');
            }])
            ->selectSub(function ($query) use ($currentYear) {
                $query->selectRaw('count(*)')
                    ->from('item_requests')
                    ->whereColumn('item_requests.user_id', 'users.id')
                    ->whereYear('created_at', $currentYear);
            }, 'item_requests_count')
            ->selectSub(function ($query) use ($currentYear) {
                $query->selectRaw('count(*)')
                    ->from('item_requests')
                    ->whereColumn('item_requests.user_id', 'users.id')
                    ->where('status', 'approved')
                    ->whereYear('created_at', $currentYear);
            }, 'approved_requests_count')
            ->selectSub(function ($query) use ($currentYear) {
                $query->selectRaw('count(*)')
                    ->from('item_requests')
                    ->whereColumn('item_requests.user_id', 'users.id')
                    ->where('status', 'rejected')
                    ->whereYear('created_at', $currentYear);
            }, 'rejected_requests_count')
            ->having('item_requests_count', '>', 0)
            ->orderByDesc('item_requests_count')
            ->get();
        
        // Convert itemRequests to snake_case for JavaScript compatibility
        foreach ($employeeRequests as $employee) {
            $employee->item_requests = $employee->itemRequests;
        }

        return view('items.reports', compact(
            'allItems',
            'stockByCategory',
            'topRequestedItems',
            'mostRequestedApproved',
            'employeeRequests',
            'lastYear',
            'currentYear'
        ));
    }

    public function exportMostRequested()
    {
        $requestedItems = ItemRequest::select('item_id', DB::raw('SUM(quantity) as total_quantity'))
            ->with('item')
            ->groupBy('item_id')
            ->orderByDesc('total_quantity')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Headers
        $sheet->setCellValue('A1', 'Item Name');
        $sheet->setCellValue('B1', 'Category');
        $sheet->setCellValue('C1', 'Total Requested Quantity');
        $sheet->getStyle('A1:C1')->getFont()->setBold(true);

        // Data
        $row = 2;
        foreach ($requestedItems as $req) {
            $sheet->setCellValue('A' . $row, $req->item->name ?? 'Unknown');
            $sheet->setCellValue('B' . $row, $req->item->category ?? '-');
            $sheet->setCellValue('C' . $row, $req->total_quantity);
            $row++;
        }

        foreach (range('A', 'C') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        $writer = new Ods($spreadsheet);
        $fileName = 'YearToDateComparison.ods';
        $temp_file = tempnam(sys_get_temp_dir(), $fileName);
        $writer->save($temp_file);

        return response()->download($temp_file, $fileName)->deleteFileAfterSend(true);
    }
}
