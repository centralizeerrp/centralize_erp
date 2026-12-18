<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class RolesTableSeeder extends Seeder
{
    public function run()
    {
        $roles = [
            'Network and Systems Partner',
            'Supervisory Health Program Partner',
            'Supervisor Network and Systems Partner',
            'Supervisor Operations and Mangement',
            'Supervisory Partner for Finance and Operations',
            'Health Program Partner',
            'Platform Innovation Partner',
            'Operations and Management',
            'admin',
            'staff'
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }
    }
}
