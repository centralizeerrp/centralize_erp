@props(['attendance'])

@php
    $color = '';
    $indicator = '';

    switch ($attendance->status) {
        case 'Complete':
            $color = 'bg-green-500 hover:bg-green-700';
            break;
        case 'Pending':
            $color = 'bg-gray-500 hover:bg-gray-700';
            break;
        case 'Not Attended':
            $color = 'bg-red-500 hover:bg-red-700';
            break;
        case 'Incomplete':
            $color = 'bg-yellow-500 hover:bg-yellow-700';
            break;        
    }
@endphp


<span class="inline-flex w-6 h-6 cursor-pointer font-medium mr-2 px-2.5 py-0.5 rounded-md {{$color}}" data-tooltip-target="tooltip-top-{{$attendance->id}}" data-tooltip-placement="top" {{ $attributes }}>
    <div id="tooltip-top-{{$attendance->id}}" role="tooltip" class="absolute z-10 invisible inline-block px-3 py-2 text-sm font-medium text-white bg-gray-500  rounded-lg shadow-sm opacity-0 tooltip">
            {{$attendance->date_on}}
        <div class="tooltip-arrow" data-popper-arrow></div>
    </div>
</span>
