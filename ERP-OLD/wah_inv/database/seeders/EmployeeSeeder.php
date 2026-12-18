<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Employee;

class EmployeeSeeder extends Seeder
{
    public function run()
    {
        $employees = [
            ['name' => 'John Doe', 'email' => 'john@example.com', 'position' => 'Manager'],
            ['name' => 'Jane Smith', 'email' => 'jane@example.com', 'position' => 'Developer'],
            ['name' => 'Bob Johnson', 'email' => 'bob@example.com', 'position' => 'Designer'],
        ];

        foreach ($employees as $employee) {
            Employee::create($employee);
        }
    }
}