<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\User;
use App\Models\BorrowedItem;
use App\Models\AssignedItem;
use Haruncpi\LaravelIdGenerator\IdGenerator;
use App\Models\ItemRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Http\Request;
use function PHPUnit\Framework\isEmpty;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Milon\Barcode\DNS1D;
use App\Models\ScannerSession;
use Illuminate\Support\Str;

class ItemController extends Controller
{
    // Show items assigned to the logged-in user
    public function myAssignedItems()
    {
        $userId = auth()->id();
        
        // Fetch assigned items (non-requestable items, consumable=2)
        $assignedItems = AssignedItem::with('item')
            ->where('user_id', $userId)
            ->whereNull('return_date')
            ->get();
        
        // Fetch borrowed items - get ALL borrowed items for this user (consumable=0)
        $borrowedItems = BorrowedItem::with('item')
            ->where('user_id', $userId)
            ->whereNull('return_date')
            ->get();
        
        // Transform assigned items
        $assignedData = $assignedItems->map(function ($assignment) {
            return [
                'item_code' => $assignment->item->item_code ?? 'N/A',
                'item_name' => $assignment->item->name ?? 'N/A',
                'brand' => $assignment->item->brand ?? '-',
                'description' => $assignment->item->description ?? '-',
                'quantity' => $assignment->quantity,
                'date' => $assignment->assign_date,
                'type' => 'Assigned',
                'key' => 'assigned_' . ($assignment->item->name ?? 'N/A') . '|' . ($assignment->item->brand ?? '-') . '|' . ($assignment->item->description ?? '-')
            ];
        });
        
        // Transform borrowed items
        $borrowedData = $borrowedItems->map(function ($borrowed) {
            return [
                'item_code' => $borrowed->item->item_code ?? 'N/A',
                'item_name' => $borrowed->item->name ?? 'N/A',
                'brand' => $borrowed->item->brand ?? '-',
                'description' => $borrowed->item->description ?? '-',
                'quantity' => $borrowed->quantity,
                'date' => $borrowed->borrow_date,
                'type' => 'Borrowed',
                'key' => 'borrowed_' . ($borrowed->item->name ?? 'N/A') . '|' . ($borrowed->item->brand ?? '-') . '|' . ($borrowed->item->description ?? '-')
            ];
        });
        
        // Assigned items are 1-to-1, no grouping needed
        $assignedList = $assignedData->values();
        
        // Group borrowed items by name, brand, description
        $borrowedList = $borrowedData->groupBy('key')->map(function ($group) {
            $first = $group->first();
            return [
                'item_name' => $first['item_name'],
                'brand' => $first['brand'],
                'description' => $first['description'],
                'type' => $first['type'],
                'date' => $first['date'],
                'item_codes' => $group->pluck('item_code')->toArray(),
                'quantities' => $group->pluck('quantity')->toArray(),
                'total_quantity' => $group->sum('quantity')
            ];
        })->values();
        
        return view('items.my_assigned_items', compact('assignedList', 'borrowedList'));
    }
    // ...existing code...

    public function exportLowStockToExcel(Request $request)
    {
        $selectedIds = $request->input('selected_ids', []);
        if (is_string($selectedIds)) {
            $selectedIds = array_filter(explode(',', $selectedIds));
        }

        $lowStockItemsQuery = Item::where('quantity', '<=', 5)
            ->where('consumable', 1)
            ->where('category', '!=', 'WAH Products')
            ->orderBy('name', 'ASC');

        if (!empty($selectedIds)) {
            $lowStockItemsQuery->whereIn('id', $selectedIds);
        }

        $lowStockItems = $lowStockItemsQuery
            ->orderBy('quantity', 'asc')
            ->orderBy('name', 'asc')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Add H1 and H2
        $sheet->setCellValue('A1', 'Wireless Access Health');
        $sheet->mergeCells('A1:E1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(18);
        $sheet->getRowDimension(1)->setRowHeight(28);

        $sheet->setCellValue('A2', 'Low on Stock Items');
        $sheet->mergeCells('A2:E2');
        $sheet->getStyle('A2')->getFont()->setBold(true)->setSize(14);
        $sheet->getRowDimension(2)->setRowHeight(22);

        // Table headers
        $sheet->setCellValue('A4', 'ITEM ID');
        $sheet->setCellValue('B4', 'ITEM NAME');
        $sheet->setCellValue('C4', 'BRAND');
        $sheet->setCellValue('D4', 'UNIT');
        $sheet->setCellValue('E4', 'QUANTITY');
        $sheet->getStyle('A4:E4')->getFont()->setBold(true);
        $sheet->getStyle('A4:E4')->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);

        // Data rows
        $row = 5;
        foreach ($lowStockItems as $item) {
            $sheet->setCellValue('A' . $row, $item->item_code);
            $sheet->setCellValue('B' . $row, $item->name);
            $sheet->setCellValue('C' . $row, $item->brand);
            $sheet->setCellValue('D' . $row, $item->unit);
            $sheet->setCellValue('E' . $row, $item->quantity);
            $row++;
        }

        // Auto-size columns
        foreach (range('A', 'E') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        // Set borders for the table
        $writer = new Xlsx($spreadsheet);
        $fileName = 'low_stock_items_' . date('Ymd_His') . '.xlsx';
        $temp_file = tempnam(sys_get_temp_dir(), $fileName);
        $writer->save($temp_file);

        return response()->download($temp_file, $fileName)->deleteFileAfterSend(true);
    }
    // Dashboard with search, filter, and summary statistics
    public function index(Request $request)
    {
        $query = Item::query();

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('category', 'like', '%' . $request->search . '%')
                    ->orWhere('brand', 'like', '%' . $request->search . '%')
                    ->orWhere('item_code', 'like', '%' . $request->search . '%')
                    ->orWhere('id', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->filled('category')) {
            if ($request->category == 'Out of Stocks') {
                $query->where('quantity', 0);
            } elseif (in_array($request->category, ['Office Equipment', 'Office Equipments'])) {
                $query->whereIn('category', ['Office Equipment', 'Office Equipments']);
            } else {
                $query->where('category', $request->category);
            }
        }

        // Advanced filtering
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('consumable')) {
            $query->where('consumable', $request->consumable);
        }

        if ($request->filled('stock_status')) {
            if ($request->stock_status == 'in_stock') {
                $query->where('quantity', '>', 0);
            } elseif ($request->stock_status == 'out_of_stock') {
                $query->where('quantity', 0);
            } elseif ($request->stock_status == 'low_stock') {
                $query->where('quantity', '<=', 5)->where('quantity', '>', 0);
            }
        }

        // order by feature
        $orderBy = $request->get('orderBy', 'id');
        $sort = $request->get('sort', 'desc');

        // Custom ordering: items with status Returned, Donated, Disposed at the end
        $statusOrder = [
            'Returned',
            'Donated',
            'Disposed'
        ];
        $items = $query
            ->orderByRaw('LOWER(COALESCE(category, "")) ASC')
            ->orderByRaw('CASE WHEN status = "Out of Stock" THEN 0 ELSE 1 END ASC')
            ->orderByRaw('CASE WHEN status IN ("Returned", "Donated", "Disposed") THEN 1 ELSE 0 END ASC')
            ->orderBy($orderBy, $sort)
            ->paginate(10)
            ->appends(request()->query());
        // end of order by feature

        // Summary statistics
        $totalItems = Item::count();
        $totalQuantity = Item::sum('quantity');
        $lowStockCount = Item::where('quantity', '<=', 5)->where('consumable', 1)->where('category', '!=', 'WAH Products')->count();
        $outOfStockCount = Item::where('quantity', 0)->count();
        $pendingRequestsCount = ItemRequest::where('status', 'pending')->count();

        // Pending account approvals (staff users not yet approved)
        $pendingAccountApprovalCount = User::where('position', 'staff')->where('is_approved', false)->count();

        // Category breakdown with in-stock and out-of-stock counts
        $categoryCounts = Item::selectRaw('category, SUM(quantity > 0) as in_stock, SUM(quantity = 0) as out_of_stock')
            ->groupBy('category')
            ->get();

        // Get out-of-stock and low-stock items for dashboard display 
        $outOfStockItems = Item::where('quantity', 0)->get();
        $lowStockItems = Item::where('quantity', '<=', 5)->where('consumable', 1)->where('category', '!=', 'WAH Products')->orderBy('quantity', 'asc')->orderBy('name', 'asc')->get();
        $requestHistory = collect();
        if (Auth::user()->is_approved != 2 && Auth::user()->is_approved != 3) {
            $requestHistory = ItemRequest::where('user_id', Auth::id())
                ->with('item')
                ->orderBy('created_at', 'desc')
                ->get();
        }

        // Get IDs of items currently assigned or borrowed
        $assignedItemIds = AssignedItem::whereNull('return_date')->pluck('item_id')->toArray();
        $borrowedItemIds = BorrowedItem::whereNull('return_date')->pluck('item_id')->toArray();
        $inUseItemIds = array_unique(array_merge($assignedItemIds, $borrowedItemIds));

        // Pass all data to the dashboard view
        return view('items.dashboard', compact('items', 'categoryCounts', 'outOfStockItems', 'totalItems', 'totalQuantity', 'lowStockCount', 'outOfStockCount', 'pendingRequestsCount', 'lowStockItems', 'pendingAccountApprovalCount', 'inUseItemIds'));
    }

    public function getFilteredBarcodeSelection(Request $request)
    {

        $query = Item::query();
        // Exclude consumable items from barcode selection
        $query->where('consumable', '!=', 1);
        // Exclude items with status Returned, Donated, or Disposed
        $query->whereNotIn('status', ['Returned', 'Donated', 'Disposed']);

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('category', 'like', '%' . $request->search . '%')
                    ->orWhere('brand', 'like', '%' . $request->search . '%')
                    ->orWhere('item_code', 'like', '%' . $request->search . '%')
                    ->orWhere('id', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->filled('category')) {
            if ($request->category == 'Out of Stocks') {
                $query->where('quantity', 0);
            } elseif (in_array($request->category, ['Office Equipment', 'Office Equipments'])) {
                $query->whereIn('category', ['Office Equipment', 'Office Equipments']);
            } else {
                $query->where('category', $request->category);
            }
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('consumable')) {
            $query->where('consumable', $request->consumable);
        }

        if ($request->filled('stock_status')) {
            if ($request->stock_status == 'in_stock') {
                $query->where('quantity', '>', 0);
            } elseif ($request->stock_status == 'out_of_stock') {
                $query->where('quantity', 0);
            } elseif ($request->stock_status == 'low_stock') {
                $query->where('quantity', '<=', 5)->where('quantity', '>', 0);
            }
        }

        $orderBy = $request->get('orderBy', 'id');
        $sort = $request->get('sort', 'desc');

        $items = $query->orderBy($orderBy, $sort)->get(['item_code', 'name']);

        return response()->json([
            'count' => $items->count(),
            'items' => $items->map(function ($item) {
                return [
                    'item_code' => $item->item_code,
                    'item_name' => $item->name,
                ];
            })->values(),
        ]);
    }
    
    // Asset management page
    public function assetManagement(Request $request)
    {
        $employees = User::orderBy('fname')->orderBy('lname')->get();
        $assignableEmployees = User::where('is_approved', '>', 0)->orderBy('fname')->orderBy('lname')->get();

        // Include only working non-requestable items for assignment.
        $items = Item::where('quantity', '>', 0)
            ->where('consumable', 2)
            ->where('status', 'Working')
            ->where(function ($query) {
                $query->whereNull('description')
                    ->orWhereRaw('LOWER(description) NOT LIKE ?', ['%not working%']);
            })
            ->get();

        // Borrow items: all non-consumable items with stock > 0
        $borrowItemsRaw = DB::table('items')
            ->select('id', 'item_code', 'name', 'brand', 'quantity')
            ->where('consumable', 0)
            ->where('quantity', '>', 0)
            ->orderBy('name', 'asc')
            ->get();
        
        $borrowItems = $borrowItemsRaw->map(function ($item) {
            return [
                'id' => $item->id,
                'item_code' => $item->item_code,
                'name' => $item->name,
                'brand' => $item->brand,
                'total_quantity' => (string) $item->quantity
            ];
        });

        // Assigned items query
        $assignedItemsQuery = AssignedItem::with(['item', 'user'])
            ->whereHas('item', function ($query) {
                $query->where('consumable', 2);
            });
        
        if ($request->filled('assigned_status_filter')) {
            if ($request->assigned_status_filter == 'assigned') {
                $assignedItemsQuery->whereNull('return_date');
            } elseif ($request->assigned_status_filter == 'returned') {
                $assignedItemsQuery->whereNotNull('return_date');
            }
        } else {
            // Default: show only active (non-returned) items
            $assignedItemsQuery->whereNull('return_date');
        }
        
        if ($request->filled('assigned_employee_filter')) {
            $assignedItemsQuery->where('user_id', $request->assigned_employee_filter);
        }
        
        $assignedItems = $assignedItemsQuery->latest()->get();

        // Borrowed items query
        // Include all borrowed records so approved request-based borrowing is visible here.
        $borrowedItemsQuery = BorrowedItem::with(['item', 'user']);
        if ($request->filled('borrowed_employee_filter')) {
            $borrowedItemsQuery->where('user_id', $request->borrowed_employee_filter);
        }
        if ($request->filled('borrowed_status_filter')) {
            if ($request->borrowed_status_filter == 'borrowed') {
                $borrowedItemsQuery->whereNull('return_date');
            } elseif ($request->borrowed_status_filter == 'returned') {
                $borrowedItemsQuery->whereNotNull('return_date');
            }
        }
        $borrowedItems = $borrowedItemsQuery->orderBy('borrow_date', 'asc')->orderBy('item_id', 'asc')->get();

        // History filter logic
        $historyBorrowedQuery = BorrowedItem::with(['item', 'user']);
        if ($request->filled('history_employee')) {
            $historyBorrowedQuery->where('user_id', $request->history_employee);
        }
        if ($request->filled('history_month')) {
            $historyBorrowedQuery->whereMonth('borrow_date', $request->history_month);
        }
        if ($request->filled('history_year')) {
            $historyBorrowedQuery->whereYear('borrow_date', $request->history_year);
        }
        // Include items with a return_date (covers both returns and disposals)
        $historyBorrowedQuery->whereNotNull('return_date');
        $historyBorrowed = $historyBorrowedQuery->orderBy('borrow_date', 'asc')->orderBy('item_id', 'asc')->get();

        // Assigned history: only completed assignments (returned or transferred)
        $historyAssignedQuery = AssignedItem::with(['item', 'user'])
            ->whereNotNull('return_date');
        if ($request->filled('history_employee')) {
            $historyAssignedQuery->where('user_id', $request->history_employee);
        }
        if ($request->filled('history_month')) {
            $historyAssignedQuery->whereMonth('assign_date', $request->history_month);
        }
        if ($request->filled('history_year')) {
            $historyAssignedQuery->whereYear('assign_date', $request->history_year);
        }
        $historyAssigned = $historyAssignedQuery->orderByDesc('assign_date')->get();

        // Add next user info for transferred items
        $historyAssigned = $historyAssigned->map(function($assignment) {
            // Check if this item was transferred (next assignment exists after the return_date)
            $nextAssignment = AssignedItem::where('item_id', $assignment->item_id)
                ->where('assign_date', '>=', $assignment->return_date)
                ->where('id', '!=', $assignment->id)
                ->orderBy('assign_date')
                ->first();
            $assignment->nextUser = $nextAssignment ? $nextAssignment->user : null;
            return $assignment;
        });

        // Merge both for history tab, then filter by type
        $historyItems = $historyAssigned->concat($historyBorrowed);
        
        // Exclude disposed consumable items from history
        $historyItems = $historyItems->filter(function($item) {
            // If it's a consumable item (consumable == 1), exclude it
            if ($item->item && $item->item->consumable == 1) {
                return false;
            }
            return true;
        });
        
        // Apply history_type filter
        $historyType = $request->input('history_type', 'all');
        if ($historyType === 'assigned') {
            $historyItems = $historyItems->filter(function($item) {
                return isset($item->assign_date);
            });
        } elseif ($historyType === 'borrowed') {
            $historyItems = $historyItems->filter(function($item) {
                return isset($item->borrow_date);
            });
        }

        // Years for filter dropdown
        $historyYears = $historyBorrowed->pluck('borrow_date')->merge($historyAssigned->pluck('assign_date'))->filter()->map(function($date) {
            return date('Y', strtotime($date));
        })->unique()->sortDesc()->values();

        // Get all active assigned items for MR generation logic in frontend.
        // Derive the employee dropdown from this same dataset to keep both in sync.
        $mrAssignedItems = AssignedItem::with(['item', 'user'])
            ->whereNull('return_date')
            ->get();

        $activeAssignedUserIds = AssignedItem::query()
            ->whereNull('return_date')
            ->whereHas('item', function ($query) {
                $query->where('consumable', 2);
            })
            ->distinct()
            ->pluck('user_id');

        $employeesWithAssignedItems = User::query()
            ->whereIn('id', $activeAssignedUserIds)
            ->orderBy('fname')
            ->orderBy('lname')
            ->get();

        // All items for QR scanning
        $allScannableItems = Item::where('quantity', '>', 0)
            ->where('status', 'Working')
            ->select('id', 'item_code', 'name', 'brand', 'quantity', 'consumable', 'description', 'status')
            ->get();

        return view('items.asset_management', compact('employees', 'assignableEmployees', 'items', 'borrowItems', 'assignedItems', 'borrowedItems', 'historyItems', 'historyYears', 'mrAssignedItems', 'employeesWithAssignedItems', 'allScannableItems'));

    }

    // Get history items with pagination for AJAX
    public function getHistoryPagination(Request $request)
    {
        $page = (int)$request->input('page', 1);
        $perPage = 8;
        
        // History filter logic - same as assetManagement
        $historyBorrowedQuery = BorrowedItem::with(['item', 'user']);
        if ($request->filled('history_employee')) {
            $historyBorrowedQuery->where('user_id', $request->history_employee);
        }
        if ($request->filled('history_month')) {
            $historyBorrowedQuery->whereMonth('borrow_date', $request->history_month);
        }
        if ($request->filled('history_year')) {
            $historyBorrowedQuery->whereYear('borrow_date', $request->history_year);
        }
        $historyBorrowedQuery->whereNotNull('return_date');
        $historyBorrowed = $historyBorrowedQuery->orderBy('borrow_date', 'asc')->orderBy('item_id', 'asc')->get();

        // Assigned history
        $historyAssignedQuery = AssignedItem::with(['item', 'user'])
            ->whereNotNull('return_date');
        if ($request->filled('history_employee')) {
            $historyAssignedQuery->where('user_id', $request->history_employee);
        }
        if ($request->filled('history_month')) {
            $historyAssignedQuery->whereMonth('assign_date', $request->history_month);
        }
        if ($request->filled('history_year')) {
            $historyAssignedQuery->whereYear('assign_date', $request->history_year);
        }
        $historyAssigned = $historyAssignedQuery->orderByDesc('assign_date')->get();

        // Add next user info for transferred items
        $historyAssigned = $historyAssigned->map(function($assignment) {
            $nextAssignment = AssignedItem::where('item_id', $assignment->item_id)
                ->where('assign_date', '>=', $assignment->return_date)
                ->where('id', '!=', $assignment->id)
                ->orderBy('assign_date')
                ->first();
            $assignment->nextUser = $nextAssignment ? $nextAssignment->user : null;
            return $assignment;
        });

        // Merge both for history
        $historyItems = $historyAssigned->concat($historyBorrowed);
        
        // Exclude disposed consumable items from history
        $historyItems = $historyItems->filter(function($item) {
            // If it's a consumable item (consumable == 1), exclude it
            if ($item->item && $item->item->consumable == 1) {
                return false;
            }
            return true;
        });
        
        // Apply history_type filter
        $historyType = $request->input('history_type', 'all');
        if ($historyType === 'assigned') {
            $historyItems = $historyItems->filter(function($item) {
                return isset($item->assign_date);
            });
        } elseif ($historyType === 'borrowed') {
            $historyItems = $historyItems->filter(function($item) {
                return isset($item->borrow_date);
            });
        }
        
        // Sort by date (newest first)
        $historyItems = $historyItems->sortByDesc(function ($h) {
            $date = null;
            if (isset($h->assign_date)) {
                $date = $h->assign_date;
            } elseif (isset($h->borrow_date)) {
                $date = $h->borrow_date;
            }
            return $date ? $date->timestamp : 0;
        });

        $total = $historyItems->count();
        $totalPages = ceil($total / $perPage);
        
        // Get items for current page
        $start = ($page - 1) * $perPage;
        $pageItems = $historyItems->slice($start, $perPage)->values();

        // Transform to array for JSON response
        $items = $pageItems->map(function($history) {
            $date = null;
            $dateType = null;
            if (isset($history->assign_date)) {
                $date = $history->assign_date->format('Y-m-d');
                $dateType = 'assigned';
            } elseif (isset($history->borrow_date)) {
                $date = $history->borrow_date->format('Y-m-d');
                $dateType = 'borrowed';
            }
            
            return [
                'item_code' => $history->item->item_code ?? '-',
                'item_name' => $history->item->name ?? '-',
                'brand' => $history->item->brand ?? '-',
                'employee_name' => ($history->user->fname ?? '') . ' ' . ($history->user->lname ?? ''),
                'quantity' => $history->quantity,
                'date' => $date,
                'date_type' => $dateType,
                'return_date' => $history->return_date ? $history->return_date->format('Y-m-d') : null,
                'next_user' => $history->nextUser ? ($history->nextUser->fname . ' ' . $history->nextUser->lname) : null,
            ];
        });

        return response()->json([
            'items' => $items,
            'page' => $page,
            'totalPages' => $totalPages,
            'total' => $total,
            'perPage' => $perPage,
        ]);
    }
    
    public function create()
    {
        return view('items.create');
    }

    // Regular user item listing
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'name' => 'required',
            'brand' => 'nullable',
            'description' => 'nullable',
            'quantity' => 'required|numeric',
            'unit' => 'required',
            'category' => 'required',
            'consumable' => 'nullable|integer',
        ]);

        // Check for duplicate items (same name, brand, and description)
        $existingItem = Item::where('name', $validatedData['name'])
            ->where('brand', $validatedData['brand'] ?? '')
            ->where('description', $validatedData['description'] ?? '')
            ->first();
        
        if ($existingItem) {
            if ($request->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'errors' => ['duplicate' => ['An item with the same name, brand, and description already exists.']]
                ], 422);
            }
            return back()->withErrors(['duplicate' => 'An item with the same name, brand, and description already exists.']);
        }

        $validatedData['item_code'] = IdGenerator::generate(['table' => 'items', 'field' => 'item_code', 'length' => 8, 'prefix' => 'ITM']);
        $validatedData['consumable'] = $request->input('consumable', 0);

        // Force quantity and status defaults based on item type.
        if ($validatedData['consumable'] == 0 || $validatedData['consumable'] == 2) {
            $validatedData['quantity'] = 1;
            $validatedData['status'] = 'Working';
        } else {
            $validatedData['status'] = ((int) $validatedData['quantity'] === 0) ? 'Out of Stock' : 'In Stock';
        }

        $item = Item::create($validatedData);

        if ($request->wantsJson()) {
            return response()->json(['success' => true, 'message' => 'Item created successfully.', 'item_code' => $item->item_code, 'item_name' => $item->name, 'consumable' => $item->consumable]);
        }

        return redirect()->route('items.index')->with('success', 'Item created successfully.');
    }

    // item details
    public function show(Item $item)
    {
        if (request()->wantsJson()) {
            return response()->json(['success' => true, 'item' => $item]);
        }
        return view('items.show', compact('item'));
    }

    //item editing
    public function edit(Item $item)
    {
        return view('items.edit', compact('item'));
    }

    //item updating
    public function update(Request $request, Item $item)
    {
        // Check if item is currently assigned or borrowed
        $isAssigned = AssignedItem::where('item_id', $item->id)->whereNull('return_date')->exists();
        $isBorrowed = BorrowedItem::where('item_id', $item->id)->whereNull('return_date')->exists();

        if ($isAssigned || $isBorrowed) {
            if ($request->wantsJson()) {
                return response()->json(['success' => false, 'errors' => ['update' => ['Cannot edit item while it is assigned or borrowed.']]], 422);
            }
            return back()->withErrors(['update' => 'Cannot edit item while it is assigned or borrowed.']);
        }

        $validatedData = $request->validate([
            'name' => 'required',
            'brand' => 'nullable',
            'description' => 'nullable',
            'quantity' => 'required|integer',
            'unit' => 'required',
            'category' => 'required',
            'consumable' => 'sometimes|integer',
            'status' => 'nullable|in:Working,Not Working,For Return,For Donation,For Disposal,In Stock,Out of Stock',
        ]);

        $validatedData['consumable'] = $request->input('consumable', 0);

        // Apply quantity/status rules by item type.
        if ($validatedData['consumable'] == 0 || $validatedData['consumable'] == 2) {
            $validatedData['quantity'] = 1;

            if (!$request->filled('status')) {
                return back()->withErrors(['status' => 'Status is required for non-consumable and non-requestable items.']);
            }

            if (!in_array($request->input('status'), ['Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal'], true)) {
                return back()->withErrors(['status' => 'Invalid status for non-consumable and non-requestable items.']);
            }

            $validatedData['status'] = $request->input('status');
        } else {
            // Consumable quantity is managed via restock/dispose flows, not edit update.
            $validatedData['quantity'] = (int) $item->quantity;

            // Consumable items: allow custom statuses like "For Disposal" if provided, otherwise default based on quantity
            if ($request->filled('status') && in_array($request->input('status'), ['For Disposal', 'For Donation'], true)) {
                $validatedData['status'] = $request->input('status');
            } else {
                $validatedData['status'] = ((int) $validatedData['quantity'] === 0) ? 'Out of Stock' : 'In Stock';
            }
        }

        $item->update($validatedData);

        if ($request->wantsJson()) {
            return response()->json(['success' => true, 'message' => 'Item updated successfully.', 'item' => $item]);
        }

        return redirect()->route('items.index')->with('success', 'Item updated successfully.');
    }

    //item deleting
    public function destroy(Request $request, Item $item)
    {
        if ((int) $item->consumable === 1) {
            if ((int) $item->quantity <= 0) {
                if ($request->ajax() || $request->wantsJson()) {
                    return response()->json([
                        'success' => false,
                        'error' => 'This consumable item is already out of stock.',
                    ], 422);
                }

                return redirect()->route('items.index')->with('error', 'This consumable item is already out of stock.');
            }

            $validatedData = $request->validate([
                'dispose_quantity' => 'required|integer|min:1|max:' . $item->quantity,
            ]);

            $disposeQuantity = (int) $validatedData['dispose_quantity'];
            $item->quantity = max(0, (int) $item->quantity - $disposeQuantity);
            $item->status = ((int) $item->quantity === 0) ? 'Out of Stock' : 'In Stock';
            $item->save();

            if ($request->ajax() || $request->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Consumable quantity disposed successfully.',
                    'item' => $item->fresh(),
                ]);
            }

            return redirect()->route('items.index')->with('success', 'Consumable quantity disposed successfully.');
        }

        $item->update(['status' => 'For Disposal']);

        if ($request->ajax() || $request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Item marked for disposal successfully.',
                'item' => $item->fresh(),
            ]);
        }

        return redirect()->route('items.index')->with('success', 'Item marked for disposal successfully.');
    }
    
    public function editStatus(Request $request, Item $item)
    {
        $request->validate(['status' => 'required|string']);

        $allowedStatuses = ((int) $item->consumable === 1)
            ? ['In Stock', 'Out of Stock']
            : ['Working', 'Not Working', 'For Return', 'For Donation', 'For Disposal'];

        if (!in_array($request->input('status'), $allowedStatuses, true)) {
            return redirect()->back()->withErrors(['status' => 'Invalid status for this item type.']);
        }

        $item->update(['status' => $request->input('status')]);

        return redirect()->back()->with('success', 'Status updated successfully.');
    }

    public function restock(Request $request, Item $item)
    {
        $validatedData = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $restockQuantity = (int) $validatedData['quantity'];

        // Unit Restock in YearToDate is defined as manual restock + returned units.
        $item->quantity += $restockQuantity;
        if (Schema::hasColumn('items', 'total_returned')) {
            $item->total_returned = (int) ($item->total_returned ?? 0) + $restockQuantity;
        }

        if ((int) $item->consumable === 1) {
            $item->status = ((int) $item->quantity === 0) ? 'Out of Stock' : 'In Stock';
        }

        $item->save();

        if ($request->ajax() || $request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Item restocked successfully.',
                'item' => $item->fresh(),
            ]);
        }

        return redirect()->back()->with('success', 'Item restocked successfully.');
    }

    public function borrowPage(Request $request)
    {
        $employees = User::all();
        $items = Item::all();

        $borrowedItemsQuery = BorrowedItem::with('user');

        if ($request->filled('employee_filter')) {
            $borrowedItemsQuery->where('user_id', $request->employee_filter);
        }

        if ($request->filled('status_filter')) {
            if ($request->status_filter == 'borrowed') {
                $borrowedItemsQuery->whereNull('return_date');
            } elseif ($request->status_filter == 'returned') {
                $borrowedItemsQuery->whereNotNull('return_date');
            }
        }

        $borrowedItems = $borrowedItemsQuery->get();

        return view('items.borrow', compact('employees', 'items', 'borrowedItems'));
    }

    public function borrow(Request $request)
    {
        $validatedData = $request->validate([
            'user_id' => 'required|exists:users,id',
            'item_ids' => 'nullable|array',
            'item_ids.*' => 'exists:items,id',
            'item_name' => 'nullable|string',
            'item_brand' => 'nullable|string',
        ]);

        $itemIds = [];
        if (!empty($validatedData['item_ids'])) {
            $itemIds = $validatedData['item_ids'];
        } elseif (!empty($validatedData['item_name'])) {
            $itemQuery = Item::where('name', $validatedData['item_name'])
                ->where('consumable', 0)
                ->where('quantity', '>', 0);

            if (!empty($validatedData['item_brand'])) {
                $itemQuery->where('brand', $validatedData['item_brand']);
            }

            $matchedItem = $itemQuery->orderBy('id')->first();
            if (!$matchedItem) {
                return back()->withErrors(['item_name' => 'Selected item is unavailable for borrowing.']);
            }

            $itemIds = [$matchedItem->id];
        } else {
            return back()->withErrors(['item_ids' => 'Please select at least one item to borrow.']);
        }

        $borrowedCount = 0;
        $errors = [];
        
        foreach ($itemIds as $itemId) {
            $item = Item::findOrFail($itemId);
            
            if ($item->quantity < 1) {
                $errors[] = "{$item->name} doesn't have enough quantity (available: {$item->quantity}).";
                continue;
            }

            // Create a borrow record for this item
            BorrowedItem::create([
                'user_id' => $validatedData['user_id'],
                'item_id' => $itemId,
                'quantity' => 1,
                'borrow_date' => now(),
            ]);

            $item->decrement('quantity', 1);
            $borrowedCount++;
        }

        if ($borrowedCount > 0) {
            $message = "{$borrowedCount} item(s) borrowed successfully.";
            if (!empty($errors)) {
                $message .= " Issues: " . implode(", ", $errors);
            }
            return redirect()->route('items.asset_management')->with('success', $message);
        } else {
            return back()->withErrors(['item_ids' => implode(", ", $errors)]);
        }
    }

    public function returnItem(Request $request, BorrowedItem $borrowedItem)
    {
        if ($borrowedItem->return_date) {
            $message = 'This item has already been returned.';
            if (request()->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 200);
            }
            return back()->with('error', $message);
        }

        // Handle status and description updates for non-consumables
        if ($request->filled('status')) {
            $request->validate([
                'status' => 'in:Working,Not Working,For Return,For Donation,For Disposal',
                'description' => 'nullable|string'
            ]);
            
            $borrowedItem->item->update([
                'status' => $request->status,
                'description' => $request->description
            ]);
        }


        // Only increment stock if item is consumable
        $qtyToReturn = $borrowedItem->quantity;
        if ($request->filled('return_quantity')) {
            $request->validate(['return_quantity' => 'integer|min:1|max:' . $borrowedItem->quantity]);
            $qtyToReturn = (int) $request->return_quantity;
        }


        $borrowedItem->update(['return_date' => now()]);
        if ($borrowedItem->item && $borrowedItem->item->consumable) {
            $borrowedItem->item->increment('quantity', $qtyToReturn);
            if (Schema::hasColumn('items', 'total_returned')) {
                $borrowedItem->item->increment('total_returned', $qtyToReturn);
            }
        }

        $message = 'Item returned successfully.';
        if (request()->expectsJson()) {
            return response()->json(['success' => true, 'message' => $message], 200);
        }
        return back()->with('success', $message);
    }

    public function disposeBorrowed(BorrowedItem $borrowedItem)
    {
        // Set return_date so it appears in borrow history
        $borrowedItem->update([
            'return_date' => now()
        ]);
        
        return redirect()->back()->with('success', 'Item disposed and recorded in borrowing history.');
    }

    public function disposeAssigned(AssignedItem $assignedItem)
    {
        $assignedItem->delete();
        return redirect()->back()->with('success', 'Assigned item disposed successfully.');
    }

    public function assignForm()
    {
        $employees = User::all();
        $items = Item::where('quantity', '>', 0)->where('consumable', 2)->get();
        $assignedItems = AssignedItem::with(['item', 'user'])->get();

        return view('items.assign', compact('employees', 'items', 'assignedItems'));
    }

    public function assignStore(Request $request)
    {
        $validatedData = $request->validate([
            'user_id' => 'required|exists:users,id',
            'item_id' => 'required',
        ]);

        $itemIds = is_array($validatedData['item_id'])
            ? array_values(array_filter($validatedData['item_id']))
            : [(int) $validatedData['item_id']];

        if (empty($itemIds)) {
            $message = 'Please select at least one item to assign.';
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 422);
            }
            return back()->withErrors(['item_id' => $message]);
        }

        foreach ($itemIds as $itemId) {
            if (!Item::whereKey($itemId)->exists()) {
                $message = 'One or more selected items are invalid.';
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'message' => $message], 422);
                }
                return back()->withErrors(['item_id' => $message]);
            }
        }

        $user = User::find($validatedData['user_id']);
        if (!$user || $user->is_approved <= 0) {
            $message = 'Selected employee is not approved for item assignment.';
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 422);
            }
            return back()->withErrors(['user_id' => $message]);
        }

        $assignedCount = 0;
        $errors = [];

        foreach ($itemIds as $itemId) {
            $item = Item::findOrFail($itemId);

            if ($item->quantity < 1) {
                $errors[] = "{$item->name} is out of stock.";
                continue;
            }

            if ((int) $item->consumable !== 2) {
                $errors[] = "{$item->name} is not assignable.";
                continue;
            }

            if ($item->status !== 'Working') {
                $errors[] = "{$item->name} status: {$item->status}";
                continue;
            }

            // Guard against legacy records where item condition was written into description.
            if (stripos((string) $item->description, 'not working') !== false) {
                $errors[] = "{$item->name} is marked as not working.";
                continue;
            }

            AssignedItem::create([
                'user_id' => $validatedData['user_id'],
                'item_id' => $itemId,
                'quantity' => 1,
                'assign_date' => now(),
            ]);

            $item->decrement('quantity', 1);
            $assignedCount++;
        }

        if ($assignedCount > 0) {
            $message = "{$assignedCount} item(s) assigned successfully.";
            if (!empty($errors)) {
                $message .= " Errors: " . implode(", ", $errors);
            }
            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => $message,
                    'assigned_count' => $assignedCount,
                ]);
            }
            return redirect()->route('items.asset_management')->with('success', $message);
        } else {
            $message = implode(", ", $errors);
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 422);
            }
            return back()->withErrors(['item_id' => $message]);
        }
    }

    public function returnAssignedItem(Request $request, AssignedItem $assignedItem)
    {
        if ($assignedItem->return_date) {
            $message = 'This item has already been returned.';
            if (request()->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 200);
            }
            return back()->with('error', $message);
        }

        // Handle status and description updates
        if ($request->filled('status')) {
            $request->validate([
                'status' => 'in:Working,Not Working,For Return,For Donation,For Disposal',
                'description' => 'nullable|string'
            ]);
            
            $assignedItem->item->update([
                'status' => $request->status,
                'description' => $request->description
            ]);
        }


        $assignedItem->update(['return_date' => now()]);
        // Only increment stock if item is consumable
        if ($assignedItem->item && $assignedItem->item->consumable) {
            $assignedItem->item->increment('quantity', $assignedItem->quantity ?? 1);
        }

        $message = 'Assigned item returned successfully.';
        if (request()->expectsJson()) {
            return response()->json(['success' => true, 'message' => $message], 200);
        }
        return back()->with('success', $message);
    }

    public function returnAssignedItemsBulk(Request $request)
    {
        $validatedData = $request->validate([
            'assigned_item_ids' => 'required|array|min:1',
            'assigned_item_ids.*' => 'exists:assigned_items,id',
        ]);

        $returnCount = 0;

        DB::transaction(function () use ($validatedData, &$returnCount) {
            $assignments = AssignedItem::query()
                ->whereIn('id', $validatedData['assigned_item_ids'])
                ->whereNull('return_date')
                ->lockForUpdate()
                ->get();

            foreach ($assignments as $assignment) {
                AssignedItem::whereKey($assignment->id)->update(['return_date' => now()]);
                Item::whereKey($assignment->item_id)->increment('quantity', 1);
                $returnCount++;
            }
        });

        if ($returnCount === 0) {
            return back()->with('error', 'No eligible assigned items were returned.');
        }

        return back()->with('success', $returnCount . ' item(s) returned successfully.');
    }

    public function returnBorrowedItemsBulk(Request $request)
    {
        $validatedData = $request->validate([
            'borrowed_item_ids' => 'required|array|min:1',
            'borrowed_item_ids.*' => 'exists:borrowed_items,id',
            'descriptions' => 'nullable|array',
            'statuses' => 'required|array',
            'descriptions.*' => 'nullable|string',
            'statuses.*' => 'required|in:Working,Not Working,For Return,For Donation,For Disposal',
        ]);

        $returnCount = 0;

        DB::transaction(function () use ($validatedData, &$returnCount) {
            $borrowedItems = BorrowedItem::query()
                ->whereIn('id', $validatedData['borrowed_item_ids'])
                ->whereNull('return_date')
                ->lockForUpdate()
                ->get();

            foreach ($borrowedItems as $borrowed) {
                $item = Item::whereKey($borrowed->item_id)->lockForUpdate()->first();
                $borrowedId = $borrowed->id;

                if (!$item || !array_key_exists($borrowedId, $validatedData['statuses'])) {
                    continue;
                }

                $item->update([
                    'description' => $validatedData['descriptions'][$borrowedId] ?? null,
                    'status' => $validatedData['statuses'][$borrowedId],
                ]);

                BorrowedItem::whereKey($borrowedId)->update(['return_date' => now()]);
                $item->increment('quantity', $borrowed->quantity);
                if ($item->consumable) {
                    if (Schema::hasColumn('items', 'total_returned')) {
                        $item->increment('total_returned', $borrowed->quantity);
                    }
                }
                $returnCount++;
            }
        });

        if ($returnCount === 0) {
            return back()->with('error', 'No eligible borrowed items were returned.');
        }

        return back()->with('success', $returnCount . ' item(s) returned successfully.');
    }

    public function transfer(Request $request, AssignedItem $assignedItem)
    {
        $validatedData = $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        $user = User::find($validatedData['user_id']);
        if (!$user || $user->is_approved <= 0) {
            $message = 'Selected employee is not approved for item assignment.';
            if (request()->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 422);
            }
            return back()->with('error', $message);
        }

        if ($assignedItem->return_date) {
            $message = 'Cannot transfer a returned item.';
            if (request()->expectsJson()) {
                return response()->json(['success' => false, 'message' => $message], 200);
            }
            return back()->with('error', $message);
        }

        // Mark the current assignment with return_date as transfer date
        $transferDate = now();
        $assignedItem->update(['return_date' => $transferDate]);

        // Create a new assignment for the new user
        AssignedItem::create([
            'user_id' => $validatedData['user_id'],
            'item_id' => $assignedItem->item_id,
            'quantity' => 1,
            'assign_date' => $transferDate,
        ]);

        $message = 'Item transferred successfully.';
        if (request()->expectsJson()) {
            return response()->json(['success' => true, 'message' => $message], 200);
        }
        return back()->with('success', $message);
    }

    public function requestItem(Request $request, Item $item)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1|max:' . $item->quantity,
        ]);

        ItemRequest::create([
            'user_id' => Auth::id(),
            'item_id' => $item->id,
            'quantity' => $request->quantity,
            'status' => 'Pending',
        ]);

        return redirect()->back()->with('success', 'Item requested successfully.');
    }

    public function cancelRequest(ItemRequest $request)
    {
        if ($request->user_id !== Auth::id()) {
            abort(403);
        }

        $request->delete();

        return redirect()->back()->with('success', 'Request cancelled successfully.');
    }

    public function retrieveRequestItems()
    {
        // Get consumable (1) and non-consumable (0) items with quantity > 0
        $items = Item::where('quantity', '>', 0)
            ->whereIn('consumable', [0, 1])  // 0 = non-consumable, 1 = consumable
            ->select('id', 'name', 'brand', 'quantity', 'unit', 'consumable')
            ->get();

        // Group items by name + brand combination and sum quantities
        $groupedItems = $items->groupBy(function($item) {
            return $item->name . '|' . ($item->brand ?? 'NO_BRAND');
        })->map(function($group) {
            $first = $group->first();
            return [
                'id' => $first->id, // Keep first item's ID for form submission
                'name' => $first->name,
                'brand' => $first->brand ?? null,
                'quantity' => $group->sum('quantity'), // Sum all matching quantities
                'unit' => $first->unit,
                'consumable' => $first->consumable
            ];
        })->values();

        return response()->json($groupedItems);
    }

    public function generateMr(Request $request)
    {

        $user = User::findOrFail($request->user_id);
        $assignedItems = collect();
        if ($request->filled('assign_date')) {
            $assignedItems = AssignedItem::with('item')
                ->where('user_id', $request->user_id)
                ->whereNull('return_date')
                ->whereDate('assign_date', $request->assign_date)
                ->get();
        }

        $signatoryUsers = User::query()
            ->whereIn('is_approved', [2, 3])
            ->whereNotNull('position')
            ->orderBy('fname')
            ->orderBy('lname')
            ->get(['id', 'fname', 'lname', 'position']);

        $approvedByUser = User::where('position', 'like', '%Staff Management%')->first()
            ?? User::where('fname', 'Jhuvy')->where('lname', 'Dizon')->first();

        $checkedByUser = User::where('position', 'like', '%Asset Management%')->first()
            ?? User::where('fname', 'like', 'Mark%')->where('lname', 'like', 'Villamin%')->first();

        $approvedByName = $approvedByUser
            ? trim($approvedByUser->fname . ' ' . $approvedByUser->lname)
            : 'N/A';
        $checkedByName = $checkedByUser
            ? trim($checkedByUser->fname . ' ' . $checkedByUser->lname)
            : 'N/A';

        $approvedByDesignation = $approvedByUser?->position ?: 'N/A';
        $checkedByDesignation = $checkedByUser?->position ?: 'N/A';
        $assignedToDesignation = $user->position ?: 'Health Program Partner';

        // Here you would generate the PDF. For now, let's just return a view with the data.
        return view('items.MR', compact(
            'user',
            'assignedItems',
            'approvedByName',
            'checkedByName',
            'approvedByDesignation',
            'checkedByDesignation',
            'assignedToDesignation',
            'signatoryUsers'
        ));
    }

    public function generateBarcode(Request $request)
    {
        $itemCode = $request->query('item_code');
        $item = Item::where('item_code', $itemCode)->first();

        if (!$item) {
            return response()->json(['error' => 'Item not found'], 404);
        }

        $generator = new DNS1D();
        $barcodeHtml = '<img src="data:image/png;base64,' . $generator->getBarcodePNG($item->item_code, 'C128', 2, 60) . '" alt="barcode">';
        $barcodeSvg = $generator->getBarcodeSVG($item->item_code, 'C128', 2, 60);

        return response()->json([
            'item_name' => $item->name,
            'item_code' => $item->item_code,
            'barcode_html' => $barcodeHtml,
            'barcode_svg' => $barcodeSvg,
        ]);
    }

    public function generateBarcodesBulk(Request $request)
    {
        $validated = $request->validate([
            'item_codes' => 'required|array|min:1|max:5000',
            'item_codes.*' => 'required|string|max:255',
        ]);

        $codes = collect($validated['item_codes'])
            ->map(function ($code) {
                return trim((string) $code);
            })
            ->filter()
            ->unique()
            ->values();

        $itemsByCode = Item::whereIn('item_code', $codes)
            ->get(['item_code', 'name'])
            ->keyBy('item_code');

        $generator = new DNS1D();
        $results = [];
        $missing = [];

        foreach ($codes as $code) {
            $item = $itemsByCode->get($code);
            if (!$item) {
                $missing[] = $code;
                continue;
            }

            $barcodeHtml = '<img src="data:image/png;base64,' . $generator->getBarcodePNG($item->item_code, 'C128', 2, 60) . '" alt="barcode">';
            $barcodeSvg = $generator->getBarcodeSVG($item->item_code, 'C128', 2, 60);

            $results[] = [
                'item_name' => $item->name,
                'item_code' => $item->item_code,
                'barcode_html' => $barcodeHtml,
                'barcode_svg' => $barcodeSvg,
            ];
        }

        return response()->json([
            'count' => count($results),
            'items' => $results,
            'missing' => $missing,
        ]);
    }

    public function createMobileScannerSession(Request $request)
    {
        $context = $request->query('context', 'assign');
        if (!in_array($context, ['assign', 'borrow'])) {
            $context = 'assign';
        }

        $token = Str::random(48);

        ScannerSession::create([
            'token' => $token,
            'user_id' => Auth::id(),
            'context' => $context,
            'expires_at' => now()->addMinutes(30),
        ]);

        $url = route('mobile.scanner.page', ['token' => $token]);

        return response()->json(['url' => $url]);
    }

    public function mobileScannerPage($token)
    {
        $session = ScannerSession::where('token', $token)->first();

        if (!$session || $session->isExpired()) {
            return response('This scanner link has expired or is invalid.', 403);
        }

        $context = $session->context;
        $employees = User::query()
            ->when($context === 'assign', function ($query) {
                $query->where('is_approved', '>', 0);
            })
            ->orderBy('fname')
            ->orderBy('lname')
            ->get();
        $allScannableItems = Item::where('quantity', '>', 0)
            ->select('id', 'item_code', 'name', 'brand', 'description', 'quantity', 'consumable', 'status')
            ->get();
        $assignedItems = AssignedItem::with(['item', 'user'])->whereNull('return_date')->get();

        $assignUrl = route('mobile.scanner.assign', ['token' => $token]);
        $borrowUrl = route('mobile.scanner.borrow', ['token' => $token]);

        return view('items.mobile_scanner', compact(
            'context', 'token', 'employees', 'allScannableItems', 'assignedItems', 'assignUrl', 'borrowUrl'
        ));
    }

    public function mobileScannerAssign(Request $request, $token)
    {
        $session = ScannerSession::where('token', $token)->first();
        if (!$session || $session->isExpired()) {
            return response()->json(['error' => 'Session expired'], 403);
        }

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'item_id' => 'required|exists:items,id',
        ]);

        $user = User::find($request->user_id);
        if (!$user || $user->is_approved <= 0) {
            return response()->json(['success' => false, 'error' => 'Selected employee is not approved for item assignment.'], 422);
        }

        $item = Item::findOrFail($request->item_id);
        if ((int) $item->consumable !== 2) {
            return response()->json(['success' => false, 'error' => 'This item is not assignable.'], 422);
        }

        if ($item->quantity < 1) {
            return response()->json(['success' => false, 'error' => 'Item is out of stock.'], 422);
        }

        if ($item->status !== 'Working') {
            return response()->json(['success' => false, 'error' => "{$item->name} status: {$item->status}"], 422);
        }

        AssignedItem::create([
            'user_id' => $request->user_id,
            'item_id' => $request->item_id,
            'quantity' => 1,
            'assign_date' => now(),
        ]);

        $item->decrement('quantity', 1);

        return response()->json(['success' => true, 'message' => 'Item assigned successfully.']);
    }

    public function mobileScannerBorrow(Request $request, $token)
    {
        $session = ScannerSession::where('token', $token)->first();
        if (!$session || $session->isExpired()) {
            return response()->json(['error' => 'Session expired'], 403);
        }

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'item_name' => 'required',
            'quantity' => 'required|integer|min:1',
        ]);

        $itemQuery = Item::query()->where('name', $request->item_name);
        if ($request->filled('item_brand')) {
            $itemQuery->where('brand', $request->item_brand);
        }

        $item = $itemQuery->orderBy('id')->first();
        if (!$item) {
            return response()->json(['success' => false, 'error' => 'Selected item could not be found.'], 422);
        }

        $borrowQty = (int) $request->quantity;
        if ((int) $item->consumable === 1 && (int) $item->quantity < $borrowQty) {
            return response()->json([
                'success' => false,
                'error' => "{$item->name} doesn't have enough quantity (available: {$item->quantity}).",
            ], 422);
        }

        BorrowedItem::create([
            'user_id' => $request->user_id,
            'item_id' => $item->id,
            'item_name' => $request->item_name,
            'item_brand' => $request->item_brand,
            'quantity' => $request->quantity,
            'borrow_date' => now(),
        ]);

        if ((int) $item->consumable === 1) {
            $item->decrement('quantity', $borrowQty);
            $item->status = ((int) $item->fresh()->quantity === 0) ? 'Out of Stock' : 'In Stock';
            $item->save();
        }

        return response()->json(['success' => true]);
    }
}
