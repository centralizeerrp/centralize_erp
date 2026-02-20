<?php

namespace App\Http\Controllers;

use App\Models\Region;
use Illuminate\Http\Request;

class RegionsController extends Controller
{
    public function getRegions(Request $request)
    {
        $regions = Region::get();
        return response()->json([
            'regions' => $regions
        ]);
    }
}
