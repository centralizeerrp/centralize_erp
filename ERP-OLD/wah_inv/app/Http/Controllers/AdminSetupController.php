<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class AdminSetupController extends Controller
{
    public function show()
    {
        return view('admin.setup');
    }

    public function getRoles()
    {
        $roles = Role::all(['id', 'name'])->toArray();
        return response()->json(['roles' => $roles]);
    }

    public function getPositions()
    {
        $positions = \App\Models\User::whereNotNull('position')
            ->distinct('position')
            ->pluck('position')
            ->filter(fn($p) => !empty(trim($p)) && $p !== 'staff' && $p !== 'admin')
            ->values();
        return response()->json(['positions' => $positions]);
    }

    public function updateAdminPosition(Request $request)
    {
        $request->validate([
            'position' => 'required|string|max:255',
        ]);

        $user = $request->user();
        if (!$user) {
            abort(403, 'Unauthorized.');
        }

        // Check before changing position, so the user is still found by the 'admin' position query
        $superAdminCount = User::where('is_approved', 3)->count();
        $needsMoreSuperAdmins = $superAdminCount < 2;
        $oldestAdminIds = User::where('position', 'admin')
            ->orderBy('created_at', 'asc')
            ->limit(2)
            ->pluck('id')
            ->toArray();
        $isOldestAdmin = in_array($user->id, $oldestAdminIds);
        $newIsApproved = ($needsMoreSuperAdmins && $isOldestAdmin) ? 3 : 2;

        $user->position = $request->position;
        $user->is_approved = $newIsApproved;
        $user->save();

        // Keep admin setup behavior consistent with role management.
        $role = Role::firstOrCreate(['name' => $request->position]);

        try {
            $user->syncRoles([$role->name]);
        } catch (\Throwable $e) {
            Log::warning('Failed to sync role during admin setup', [
                'user_id' => $user->id,
                'role' => $role->name,
                'error' => $e->getMessage(),
            ]);
        }

        session()->forget('show_admin_setup_modal');

        $message = $newIsApproved === 3
            ? 'Admin setup completed successfully! You have been promoted to Super Admin.'
            : 'Admin setup completed successfully!';

        if ($request->expectsJson() || $request->ajax()) {
            return response()->json(['success' => true, 'message' => $message]);
        }

        return redirect()->route('dashboard')->with('success', $message);
    }
}