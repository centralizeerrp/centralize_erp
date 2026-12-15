@props(['selected'])
@php
    $options = [
        '' => 'Not Applicable',
        'Sr.' => 'Sr.',
        'Jr.' => 'Jr.',
        'II' => 'II',
        'III' => 'III',
        'IV' => 'IV',
        'V' => 'V',
        'VI' => 'VI',
        'VII' => 'VII',
        'VIII' => 'VIII',
    ];
@endphp

<x-dropdowns.multi-dropdown :options="$options" :selected="$selected" {{$attributes}}>
</x-dropdowns.multi-dropdown>