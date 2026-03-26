<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Inertia\Inertia;

class AdminController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {

    $userList = User::where('role', 'Staff')
    ->where('status','Approved')
    ->get();
        return inertia('Admin', ['userList' => $userList]);
    }

    public function getRole()
    {

    $userId = auth()->id();
        $user = User::where('id', $userId)->firstOrFail();
        return response()->json(['role' => $user->role]);
    }

    public function getRequets()
    {
        $requests = User::where('status', 'Pending')
        ->where('id','>',27)
        ->get();
        return response()->json(['requests' => $requests]);
    }

 public function setStatus($userId, $status)
{
    $user = User::findOrFail($userId);

    if (strtolower($status) == "revoked") {
        $user->delete(); // uses soft delete if trait enabled
        return response()->json(['message' => 'User revoked and deleted successfully']);
    } else {
        $user->status = $status;
        $user->save();  
    }

    return response()->json(['message' => 'User status updated successfully']);
}

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
