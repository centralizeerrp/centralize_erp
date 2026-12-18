<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\User;

class CheckAdminSetup
{
    public function handle(Request $request, Closure $next)
    {
        if (auth()->check()) {
            $user = auth()->user();
            $position = $user->position;
            $isApproved = $user->is_approved;
            $superAdminCount = User::where('is_approved', 3)->count();
            $needsMoreSuperAdmins = $superAdminCount < 2;
            
            Log::info('CheckAdminSetup Middleware', [
                'position' => $position,
                'is_approved' => $isApproved,
                'is_approved_type' => gettype($isApproved),
                'super_admin_count' => $superAdminCount,
                'needs_more_super_admins' => $needsMoreSuperAdmins,
            ]);
            
            // Get the 2 oldest admin account IDs
            $oldestAdminIds = User::where('position', 'admin')
                ->orderBy('created_at', 'asc')
                ->limit(2)
                ->pluck('id')
                ->toArray();
            $isOldestAdmin = in_array($user->id, $oldestAdminIds);

            // Show modal if user is admin and:
            // 1. hasn't completed setup yet (is_approved != 2 and != 3), OR
            // 2. there are fewer than 2 super admins and user is one of the 2 oldest admins
            $needsSetup = $position === 'admin' && $isApproved != 2 && $isApproved != 3;
            $needsSuperAdmin = $position === 'admin' && $needsMoreSuperAdmins && $isApproved != 3 && $isOldestAdmin;

            if ($needsSetup || $needsSuperAdmin) {
                session()->put('show_admin_setup_modal', true);
                Log::info('Admin modal flag SET', ['needs_setup' => $needsSetup, 'needs_super_admin' => $needsSuperAdmin]);
            } else {
                session()->forget('show_admin_setup_modal');
                Log::info('Admin modal flag CLEARED', ['condition_failed' => true]);
            }
        }

        return $next($request);
    }
}
