<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function store(Request $request)
    {
        $user = auth()->user();
        if (!$user || ($user->is_approved != 2 && $user->is_approved != 3)) {
            return response()->json(['success' => false, 'error' => 'Unauthorized.'], 403);
        }

        $request->validate(['name' => 'required|string|max:255|unique:roles,name']);

        $role = Role::create(['name' => $request->name]);

        return response()->json(['success' => true, 'role' => ['id' => $role->id, 'name' => $role->name]]);
    }

    public function update(Request $request, $role)
    {
        $user = auth()->user();
        if (!$user || ($user->is_approved != 2 && $user->is_approved != 3)) {
            return response()->json(['success' => false, 'error' => 'Unauthorized.'], 403);
        }

        $roleModel = Role::findOrFail($role);

        $request->validate(['name' => 'required|string|max:255|unique:roles,name,' . $roleModel->id]);

        $roleModel->name = $request->name;
        $roleModel->save();

        return response()->json(['success' => true, 'role' => ['id' => $roleModel->id, 'name' => $roleModel->name]]);
    }

    public function destroy(Request $request, $role)
    {
        $user = auth()->user();
        if (!$user || ($user->is_approved != 2 && $user->is_approved != 3)) {
            return response()->json(['success' => false, 'error' => 'Unauthorized.'], 403);
        }

        $roleModel = Role::findOrFail($role);

        try {
            $roleModel->delete();
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'error' => 'Unable to delete role.'], 500);
        }

        return response()->json(['success' => true]);
    }
}
