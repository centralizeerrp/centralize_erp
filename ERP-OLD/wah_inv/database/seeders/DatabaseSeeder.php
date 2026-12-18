<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // Create roles
        Role::create(['name' => 'admin']);
        Role::create(['name' => 'staff']);

        // Assign roles to the first users
        $users = User::orderBy('created_at')->take(1)->get();
        foreach ($users as $user) {
            $user->assignRole('admin');
        }

        // Assign role to other users as staff
        User::whereNotIn('id', $users->pluck('id'))->each(function ($user) {
            $user->assignRole('staff');
        });
    }
}


