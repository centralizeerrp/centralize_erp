<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class EmployeeController extends Controller
{
    public function index()
    {
        // Get first 2 admin IDs (by ID ascending)
        $firstTwoAdmins = User::where('is_approved', 2)
            ->orderBy('id', 'asc')
            ->limit(2)
            ->pluck('id')
            ->toArray();
        
        // Count inactive employees
        $inactiveCount = User::where('is_approved', -1)->count();
        
        // Filter employees based on active/inactive status
        // If no inactive employees exist, always show active employees
        if ($inactiveCount > 0 && request('position') == 'inactive') {
            $employees = User::where('is_approved', -1)->get();
        } else {
            $employees = User::where('is_approved', '!=', -1)->get();
        }
        
        $positions = Role::pluck('name')->toArray();
        if (empty($positions)) {
            $positions = ['staff', 'admin'];
        }
        return view('items.employee', compact('employees', 'positions', 'inactiveCount', 'firstTwoAdmins'));
    }

    /**
     * Display pending staff accounts awaiting admin approval.
     */
    public function pending()
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            if (request()->ajax()) {
                return response()->json(['error' => 'Unauthorized action.'], 403);
            }
            return back()->with('error', "Unauthorized action.");
        }

        $pending = User::where('position', 'staff')
            ->where('is_approved', false)
            ->orderBy('created_at', 'desc')
            ->get();

        return view('items.pending_accounts', ['pendingRequests' => $pending]);
    }

    /**
     * Show approval form where admin assigns a position to the pending account.
     */
    public function approveForm($id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

        $user = User::findOrFail($id);

        // Gather available positions from the roles table
        $positions = Role::pluck('name')->toArray();
        // Fallback if roles table is empty
        if (empty($positions)) {
            $positions = ['admin'];
        }

        return view('items.approve_account', compact('user', 'positions'));
    }

    /**
     * Approve the pending user and assign the selected position.
     */
    public function approve(Request $request, $id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

        $user = User::findOrFail($id);

        $positions = Role::pluck('name')->toArray();
        if (empty($positions)) {
            $positions = ['admin'];
        }

        $request->validate([
            'position' => ['required', 'string'],
        ]);

        if (!in_array($request->position, $positions)) {
            if ($request->expectsJson() || $request->header('X-Requested-With') === 'XMLHttpRequest') {
                return response()->json(['success' => false, 'error' => 'Invalid position selected.']);
            }
            return back()->with('error', 'Invalid position selected.');
        }

        $user->position = $request->position;
        // Only set is_approved = 2 for admin position; others get is_approved = 1
        $user->is_approved = ($request->position === 'admin') ? 2 : 1;
        $user->save();

        // Assign the role (if Spatie roles package is used)
        try {
            $user->syncRoles([$request->position]);
        } catch (\Throwable $e) {
            // ignore if role assignment fails
        }

        // Return JSON for AJAX requests
        if ($request->expectsJson() || $request->header('X-Requested-With') === 'XMLHttpRequest') {
            return response()->json([
                'success' => true,
                'message' => $user->fname . ' ' . $user->lname . " approved as " . $user->position . "."
            ]);
        }

        return redirect()->route('employees.pending')->with('success', $user->fname . ' ' . $user->lname . " approved as " . $user->position . ".");
    }

    /**
     * Decline (remove) a pending user account.
     */
    public function decline($id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

        $user = User::findOrFail($id);

        // Prevent deleting self or admins
        if ($user->id === $currUser->id) {
            return back()->with('error', 'You cannot decline your own account.');
        }

        if ($user->position === 'admin') {
            return back()->with('error', 'You cannot decline an admin account.');
        }

        // Prevent non-super-admins from managing super admins
        if ($user->is_approved == 3 && $currUser->is_approved != 3) {
            return back()->with('error', 'You cannot manage super admin accounts.');
        }

        // Prevent super admins from managing each other
        if ($user->is_approved == 3 && $currUser->is_approved == 3) {
            return back()->with('error', 'Super admins cannot manage each other.');
        }

        // Detach roles to clean up pivot entries, then delete the user.
        try {
            $user->roles()->detach();
        } catch (\Throwable $e) {
            // ignore failures detaching roles
        }

        $user->delete();

        if (request()->expectsJson() || request()->header('X-Requested-With') === 'XMLHttpRequest') {
            return response()->json(['success' => true, 'message' => 'Pending account declined and removed.']);
        }

        return redirect()->route('employees.pending')->with('success', 'Pending account declined and removed.');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:employees',
            'position' => 'nullable|string|max:255',
        ]);

        User::create($request->all());

        return redirect()->route('employees.index')->with('success', 'Employee added successfully.');
    }

    public function togglePosition(Request $request, $id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

        $user = User::findOrFail($id);

        if ($user->id === $currUser->id) {
            return back()->with('error', 'You cannot change your own position.');
        }

        // Prevent non-super-admins from managing super admins
        if ($user->is_approved == 3 && $currUser->is_approved != 3) {
            return back()->with('error', 'You cannot manage super admin accounts.');
        }

        // Prevent super admins from managing each other
        if ($user->is_approved == 3 && $currUser->is_approved == 3) {
            return back()->with('error', 'Super admins cannot manage each other.');
        }

        // Prevent admins from editing roles of users with equal or greater access
        if ($currUser->is_approved == 2 && $user->is_approved >= 2) {
            return back()->with('error', 'You cannot edit the role of another admin or higher.');
        }

        // Get available positions from roles table
        $positions = Role::pluck('name')->toArray();
        if (empty($positions)) {
            $positions = ['staff', 'admin'];
        }

        // Validate the new position
        $newPosition = $request->input('position');
        if (!in_array($newPosition, $positions)) {
            return back()->with('error', 'Invalid position selected.');
        }

        // Admin Access checkbox can only be set by super admins
        $isApproved = 1;
        if ($request->has('super_admin') && $currUser->is_approved == 3) {
            // Check if trying to promote to super admin when 2 already exist
            $currentSuperAdminCount = User::where('is_approved', 3)->count();
            if ($currentSuperAdminCount >= 4 && $user->is_approved != 3) {
                // Demote current super admin to make room
                $currUser->is_approved = 2;
                $currUser->save();
            }
            $isApproved = 3;
        } elseif ($request->has('admin_access') && $currUser->is_approved == 3) {
            $isApproved = 2;
        }

        $oldPosition = $user->position;
        $user->position = $newPosition;
        $user->is_approved = $isApproved;
        $user->save();

        // Assign the role
        try {
            $user->syncRoles([$newPosition]);
        } catch (\Throwable $e) {
            // ignore if role assignment fails
        }

        $approvalStatus = $isApproved == 2 ? ' with Admin Access' : '';
        return back()->with('success', $user->fname . ' ' . $user->lname . "'s position has been successfully updated to " . ucfirst($newPosition) . $approvalStatus . ".");
    }

    /**
     * Archive an employee (set is_approved = -1 and position = 'inactive')
     */
    public function archive($id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

            $user = User::findOrFail($id);

            // Prevent archiving if user has assigned or borrowed items
            $assignedItems = $user->assignedItems()->whereNull('return_date')->with('item')->get();
            $borrowedItems = $user->currentBorrowedItems()->with('item')->get();
            if ($assignedItems->count() > 0 || $borrowedItems->count() > 0) {
                // If AJAX, return JSON for modal
                if (request()->ajax()) {
                    return response()->json([
                        'error' => 'Cannot archive user with assigned or borrowed items.',
                        'assignedItems' => $assignedItems->map(function($ai) {
                            return [
                                'item_name' => $ai->item->name ?? '',
                                'item_code' => $ai->item->item_code ?? '',
                                'description' => $ai->item->description ?? '',
                                'status' => $ai->item->status ?? '',
                            ];
                        }),
                        'borrowedItems' => $borrowedItems->map(function($bi) {
                            return [
                                'item_name' => $bi->item->name ?? '',
                                'item_code' => $bi->item->item_code ?? '',
                                'description' => $bi->item->description ?? '',
                                'status' => $bi->item->status ?? '',
                            ];
                        })
                    ], 422);
                }
                // Otherwise, fallback to notification
                return back()->with('error', 'Cannot archive user with assigned or borrowed items.');
            }

        if ($user->id === $currUser->id) {
            if (request()->ajax()) {
                return response()->json(['error' => 'You cannot archive your own account.'], 403);
            }
            return back()->with('error', 'You cannot archive your own account.');
        }

        // Prevent non-super-admins from managing super admins
        if ($user->is_approved == 3 && $currUser->is_approved != 3) {
            if (request()->ajax()) {
                return response()->json(['error' => 'You cannot manage super admin accounts.'], 403);
            }
            return back()->with('error', 'You cannot manage super admin accounts.');
        }

        // Prevent super admins from managing each other
        if ($user->is_approved == 3 && $currUser->is_approved == 3) {
            if (request()->ajax()) {
                return response()->json(['error' => 'Super admins cannot archive each other.'], 403);
            }
            return back()->with('error', 'Super admins cannot archive each other.');
        }

        // Prevent regular admins from being archived by non-super-admins
        if ($user->is_approved == 2 && $currUser->is_approved != 3) {
            if (request()->ajax()) {
                return response()->json(['error' => 'You cannot archive admin accounts.'], 403);
            }
            return back()->with('error', 'You cannot archive admin accounts.');
        }

        $user->is_approved = -1;
        $user->position = 'inactive';
        $user->save();

        if (request()->ajax()) {
            return response()->json(['success' => true, 'message' => $user->fname . ' ' . $user->lname . ' has been archived successfully.']);
        }

        return back()->with('success', $user->fname . ' ' . $user->lname . ' has been archived successfully.');
    }

    /**
     * Delete an employee permanently.
     */
    public function destroy($id)
    {
        $currUser = auth()->user();

        if ($currUser->is_approved != 3 && $currUser->is_approved != 2) {
            return back()->with('error', "Unauthorized action.");
        }

        $user = User::findOrFail($id);

        if ($user->id === $currUser->id) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $userName = $user->fname . ' ' . $user->lname;
        
        // Detach roles to clean up pivot entries, then delete the user
        try {
            $user->roles()->detach();
        } catch (\Throwable $e) {
            // ignore failures detaching roles
        }

        $user->delete();

        return back()->with('success', $userName . ' has been deleted successfully.');
    }

    /**
     * Verify password and promote user to super admin, demoting current super admin to admin
     */
    public function verifySuperAdminPromotion(Request $request, $id)
    {
        $currUser = auth()->user();

        // Only super admins can do this
        if ($currUser->is_approved != 3) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action.'
            ], 403);
        }

        $user = User::findOrFail($id);

        // Prevent promoting self
        if ($user->id === $currUser->id) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot promote yourself.'
            ]);
        }

        // Verify the password
        $password = $request->input('current_user_password');
        if (!Hash::check($password, $currUser->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Password is incorrect.'
            ]);
        }

        // Make sure user has admin access
        if ($user->is_approved != 2) {
            return response()->json([
                'success' => false,
                'message' => 'Only admin users can be promoted to super admin.'
            ]);
        }

        // Perform the swap: demote current super admin, promote target user
        $currUserName = $currUser->fname . ' ' . $currUser->lname;
        $targetUserName = $user->fname . ' ' . $user->lname;

        try {
            // Demote current super admin to admin
            $currUser->is_approved = 2;
            $currUser->save();

            // Promote target user to super admin
            $user->is_approved = 3;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => $currUserName . ' has been demoted to Admin.\n' . $targetUserName . ' is now a Super Admin.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred during the promotion: ' . $e->getMessage()
            ]);
        }
    }
}
