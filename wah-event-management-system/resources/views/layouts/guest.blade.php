<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ config('app.name', 'Laravel') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />
        <link href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/1.7.0/flowbite.min.css" rel="stylesheet" />
        <link rel="icon"  href="{{ asset('favicon.ico') }}">

        <!-- Scripts -->
        {{-- @vite(['public/css/app.css', 'public/js/app.js']) --}}
        @vite(['resources/js/app.js'])

    </head>

    <style>
       .bg{
            background-image:  url('{{ URL::asset('/image/bg.png')}}');
            background-repeat: no-repeat;
            background-attachment: fixed;
            background-size: cover;
        }
    </style>


    <body class="font-sans text-gray-900 antialiased">
        <div class="bg min-h-screen flex flex-row sm:justify-center items-center pt-6 sm:pt-0 bg-gray-100 dark:bg-gray-900">

            <div class="m:w-0 md:w-full sm:max-w-md mt-6   overflow-hidden sm:rounded-lg">
                <!-- Empty C -->
            </div>

            <div class="sm:w-0 md:w-full sm:max-w-md mt-6  overflow-hidden sm:rounded-lg">

            </div>

            <div class="w-full sm:max-w-md mt-6 px-6 py-4 bg-white dark:bg-gray-800 shadow-md overflow-hidden sm:rounded-lg">
                {{ $slot }}
            </div>
        </div>
    </body>
    <!-- Other Scripts -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/flowbite/1.7.0/flowbite.min.js"></script>
</html>
