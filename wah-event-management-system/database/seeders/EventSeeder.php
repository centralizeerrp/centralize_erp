<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Event;

class EventSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define the number of events you want to generate
        $numberOfEvents = 50;

        // Generate and insert events using the EventFactory
        Event::factory($numberOfEvents)->create();
    }
}
