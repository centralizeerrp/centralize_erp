<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class Admin
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        // Allow access to admin setup page for admin with is_approved = 0
        if (
            $user &&
            $user->position === 'admin' &&
            $user->is_approved == 0 &&
            $request->routeIs('admin.setup')
        ) {
            return $next($request);
        }

        if ($user && in_array($user->is_approved, [2, 3], true)) {
            return $next($request);
        }

        abort(403, 'Unauthorized access - Admin privileges required');
    }
}
