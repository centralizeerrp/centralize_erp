<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\View\View;
use App\Providers\AppServiceProvider;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): View
    {
        return view('auth.register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'fname' => ['required', 'string', 'max:255'],
            'lname' => ['required', 'string', 'max:255'],
            'mname' => ['nullable', 'string', 'max:255'],
            'suffix' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        // Create the user
        $user = User::create([
            'fname' => $request->fname,
            'lname' => $request->lname,
            'mname' => $request->mname,
            'suffix' => $request->suffix,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'position' => 'staff', // Default position for new users
        ]);

        // first 2 registered account will be admin
        $userCount = User::count();
        if ($userCount <= 2) {
            $user->position = 'admin'; // Assign admin role to the first two users
            $user->save();
        }
        // $userCount = User::count();
        // if ($userCount <= 2) {
        //     $user->position = 'admin'; // Assign admin role to the first two users
        //     $user->save();
        // }

        event(new Registered($user));

        Auth::login($user);

        if ($user->is_approved == 2 || $user->is_approved == 3) {
            return redirect()->route('dashboard');
        }

        // Redirect staff to account confirmation for email verification
        return redirect()->route('account_confirmation');
    }

    /**
     * Display the account confirmation view.
     */
    public function confirmation(): View
    {
        return view('auth.confirmation');
    }
}
