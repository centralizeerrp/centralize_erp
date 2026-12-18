<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Item;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class ItemActionController extends Controller
{
    /**
     * Update the status of an item (disposed, donated, returned).
     */
    public function updateStatus(Request $request)
    {

        // Accept single or multiple item IDs
        $itemIds = $request->input('item_id');
        $status = $request->input('status');
        $ids = is_array($itemIds) ? $itemIds : [$itemIds];
        // Debug: log received item IDs
        Log::info('Received item IDs for status update:', $ids);

        $validator = Validator::make([
            'item_id' => $ids,
            'status' => $status,
        ], [
            'item_id' => 'required|array|min:1',
            'item_id.*' => 'required|exists:items,id',
            'status' => 'required|in:disposed,donated,returned',
        ]);

        if ($validator->fails()) {
            if ($request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => $validator->errors()->first(),
                ], 422);
            }
            return redirect()->back()->withErrors($validator);
        }

        // Update all items
        $count = 0;
        foreach ($ids as $id) {
            $item = Item::find($id);
            if ($item) {
                Log::info('BEFORE update', [
                    'id' => $item->id,
                    'status' => $item->status,
                    'quantity' => $item->quantity
                ]);
                $item->status = $status;
                if (in_array($status, ['disposed', 'donated', 'returned'])) {
                    $item->quantity = 0;
                }
                $saveResult = $item->save();
                Log::info('AFTER update', [
                    'id' => $item->id,
                    'status' => $item->status,
                    'quantity' => $item->quantity,
                    'saveResult' => $saveResult
                ]);
                $count++;
            } else {
                Log::warning('Item not found for status update', ['id' => $id]);
            }
        }

        // Store notification in session
        $message = $count . ' item' . ($count > 1 ? 's' : '') . ' have been ' . ($status === 'disposed' ? 'disposed' : ($status === 'donated' ? 'donated' : 'returned')) . '.';
        session()->flash('item_status_notification', $message);

        if ($request->ajax()) {
            return response()->json([
                'success' => true,
                'message' => $message,
                'redirect' => route('items.documents'),
            ]);
        }
        return redirect()->route('items.documents');
    }
}