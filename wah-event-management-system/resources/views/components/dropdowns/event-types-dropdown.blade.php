@props(['selected'])
@php
    $options = [
        'Training' => 'Training',
        'Meeting' => 'Meeting',
        'Cluster Assembly' => 'Cluster Assembly',
        'Workshop' => 'Workshop',
    ];
@endphp



<x-dropdowns.multi-dropdown :options="$options" :selected="$selected" {{$attributes}}>
</x-dropdowns.multi-dropdown>