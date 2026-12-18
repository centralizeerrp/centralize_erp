<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\BorrowedItem;

use App\Models\ItemRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ItemRequestController extends Controller
{
    public function create()
    {
        $items = Item::all();
        return view('items.request', compact('items'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.reason' => 'nullable|string|max:255',
            'items.*.is_borrow' => 'nullable|boolean',
        ]);

        foreach ($request->items as $itemData) {
            $item = Item::find($itemData['id']);

            if ($item->quantity < $itemData['quantity']) {
                return redirect()->back()->withErrors(['quantity' => 'Request for ' . $item->name . ' exceeds the available supplies.'])->withInput();
            }

            ItemRequest::create([
                'user_id' => auth()->id(),
                'item_id' => $itemData['id'],
                'quantity' => $itemData['quantity'],
                'reason' => $itemData['reason'] ?? null,
                'for_borrowing' => !empty($itemData['is_borrow']),
            ]);
        }

        return redirect()->route('requests.index')->with('success', 'Item requests submitted successfully.');
    }

    public function retrieve()
    {
        $results = Item::orderBy('name', 'asc')->get();
        return response()->json($results);
    }

    public function index(Request $request)
    {
        $query = ItemRequest::with('user', 'item');

        if (auth()->user()->is_approved != 2 && auth()->user()->is_approved != 3) {
            $query->where('user_id', auth()->id());
        }

        $orderBy = $request->get('orderBy', 'created_at');
        $sort = $request->get('sort', 'desc');

        $allowedOrderBys = ['created_at', 'status'];
        if (!in_array($orderBy, $allowedOrderBys)) {
            $orderBy = 'created_at';
        }

        if (!in_array($sort, ['asc', 'desc'])) {
            $sort = 'desc';
        }

        $requests = $query->orderBy($orderBy, $sort)
            ->paginate(10)
            ->appends($request->query());

        return view('items.requests', [
            'requests' => $requests,
            'orderById' => $orderBy,
            'sortOrder' => $sort === 'asc' ? 'desc' : 'asc',
        ]);
    }


    public function update(ItemRequest $request, $status)
    {
        $httpRequest = request();
        $item_request = $request;
        $item = Item::find($item_request->item_id);
        $userName = $item_request->user?->fname ?? 'Unknown User';
        $itemName = $item?->name ?? 'Unknown Item';

        if (!$item) {
            if ($httpRequest->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'error' => 'Requested item no longer exists.',
                ], 404);
            }

            return redirect()->back()->withErrors(['item' => 'Requested item no longer exists.']);
        }

        if ($item_request->status === $status) {
            if ($httpRequest->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Request status is already up to date.',
                ]);
            }

            return redirect()->back()->with('success', 'Request status is already up to date.');
        }
        
        if ($status === 'approved') {
            if ($item->quantity - $item_request->quantity >= 0) {
                DB::transaction(function () use ($item_request, $item) {
                    Item::where('id', $item_request->item_id)->decrement('quantity', $item_request->quantity);

                    if ($item_request->for_borrowing) {
                        BorrowedItem::create([
                            'user_id' => $item_request->user_id,
                            'item_id' => $item_request->item_id,
                            'quantity' => $item_request->quantity,
                            'borrow_date' => now(),
                        ]);
                    }
                });

                $notification = 'Item request from ' . $userName . ' for ' . $itemName . ' has been approved.';
            } else {
                if ($httpRequest->expectsJson()) {
                    return response()->json([
                        'success' => false,
                        'error' => 'Request exceeds available supplies.',
                    ], 422);
                }

                return redirect()->back()->withErrors(['quantity' => 'Request exceeds available supplies.']);
            }
        } else {
            $notification = 'Item request from ' . $userName . ' for ' . $itemName . ' has been rejected.';
        }
        
        $item_request->status = $status;
        $item_request->save();

        if ($httpRequest->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Request status updated successfully.',
                'notification' => $notification,
                'notification_type' => $status === 'approved' ? 'success' : 'warning',
            ]);
        }

        return redirect()->back()->with([
            'success' => 'Request status updated successfully',
            'notification' => $notification,
            'notification_type' => $status === 'approved' ? 'success' : 'warning'
        ]);
    }
}