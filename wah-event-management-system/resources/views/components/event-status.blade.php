@props(['status'])

@php
    $color = '';
    $indicator = '';

    switch ($status) {
        case 'Ongoing':
            $color = 'bg-green-500';
            $indicator = 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            break;
        case 'Upcoming':
            $color = 'bg-yellow-500';
            $indicator = 'bg-yellow-100 text-ellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            break;
        case 'Finished':
            $color = 'bg-red-500';
            $indicator = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            break;
    }
@endphp

<span class="inline-flex items-center text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full {{ $indicator }}">
    <span class="w-2 h-2 mr-1 {{ $color }} rounded-full"></span>
    {{ $status }}
</span>