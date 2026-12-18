<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaffApproved
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // If user is staff and NOT approved, redirect to account confirmation
        if ($request->user() && $request->user()->position === 'staff' && $request->user()->is_approved === false) {
            return redirect()->route('account_confirmation');
        }

        return $next($request);
    }
}
