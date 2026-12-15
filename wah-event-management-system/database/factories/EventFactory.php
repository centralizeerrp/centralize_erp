<?php

namespace Database\Factories;


use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class EventFactory extends Factory
{
    protected $model = Event::class;

    public function definition()
    {
        return [
            'name' => $this->faker->sentence,
            'start_at' => $this->faker->dateTimeBetween('-2 week', 'now'),
            'end_at' => $this->faker->dateTimeBetween('-1 week', '+1 week'),
            'user_id' => 1,
            'type' => $this->faker->word,
            'facility' => $this->faker->word,
            'code' => Str::random(10), // Or use any other method to generate the code
        ];
    }
}

