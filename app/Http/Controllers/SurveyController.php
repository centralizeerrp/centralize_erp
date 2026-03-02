<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class SurveyController extends Controller
{
    public function index()
    {
        return Inertia::render("Survey");
    }
    public function show()
    {
        return Inertia::render("CreateSurvey");
    }
}
