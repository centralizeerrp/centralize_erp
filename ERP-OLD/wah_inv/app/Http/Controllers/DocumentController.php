<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\User;

class DocumentController extends Controller
{
    public function index()
    {
        $disposalCount = (int) Item::where('status', 'For Disposal')->sum('quantity');
        $donationCount = (int) Item::where('status', 'For Donation')->sum('quantity');
        $returnCount = (int) Item::where('status', 'For Return')->sum('quantity');

        return view('items.Documents', compact('disposalCount', 'donationCount', 'returnCount'));
    }

    public function disposal()
    {
        $disposalItems = Item::query()
            ->where('status', 'For Disposal')
            ->orderByDesc('updated_at')
            ->get();

        if ($disposalItems->isEmpty()) {
            return redirect()
                ->route('items.documents')
                ->with('warning', 'There is nothing to be generated at the moment.');
        }

        $signatoryUsers = User::query()
            ->where('is_approved', '>', 1)
            ->whereNotNull('position')
            ->orderBy('fname')
            ->orderBy('lname')
            ->get(['id', 'fname', 'lname', 'position', 'is_approved']);

        $disposalItems = $disposalItems
            ->flatMap(function (Item $item) {
                $qty = max(1, (int) ($item->quantity ?? 1));
                return collect(range(1, $qty))->map(function () use ($item) {
                    return $item;
                });
            })
            ->values();

        return view('items.item_for_disposal_docu', compact('disposalItems', 'signatoryUsers'));
    }

    public function donation()
    {
        $donationItems = Item::query()
            ->where('status', 'For Donation')
            ->orderByDesc('updated_at')
            ->get();

        if ($donationItems->isEmpty()) {
            return redirect()
                ->route('items.documents')
                ->with('warning', 'There is nothing to be generated at the moment.');
        }

        $signatoryUsers = User::query()
            ->where('is_approved', '>', 1)
            ->whereNotNull('position')
            ->orderBy('fname')
            ->orderBy('lname')
            ->get(['id', 'fname', 'lname', 'position', 'is_approved']);

        $donationItems = $donationItems
            ->flatMap(function (Item $item) {
                $qty = max(1, (int) ($item->quantity ?? 1));
                return collect(range(1, $qty))->map(function () use ($item) {
                    return $item;
                });
            })
            ->values();

        return view('items.items_for_donation', compact('donationItems', 'signatoryUsers'));
    }

    public function returned()
    {
        $returnItems = Item::query()
            ->where('status', 'For Return')
            ->orderByDesc('updated_at')
            ->get();

        if ($returnItems->isEmpty()) {
            return redirect()
                ->route('items.documents')
                ->with('warning', 'There is nothing to be generated at the moment.');
        }

        $signatoryUsers = User::query()
            ->where('is_approved', '>', 1)
            ->whereNotNull('position')
            ->orderBy('fname')
            ->orderBy('lname')
            ->get(['id', 'fname', 'lname', 'position', 'is_approved']);

        $returnItems = $returnItems
            ->flatMap(function (Item $item) {
                $qty = max(1, (int) ($item->quantity ?? 1));
                return collect(range(1, $qty))->map(function () use ($item) {
                    return $item;
                });
            })
            ->values();

        return view('items.return_equipment', compact('returnItems', 'signatoryUsers'));
    }
}
